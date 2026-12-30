import { db } from "../../config/db.js";
import { ALL_ROLES, ROLES } from "../../constants/roles.js";
import { userCollection } from "../user/user.model.js";

// Count users and operators with one MongoDB aggregation pipeline.
const getAccountCounts = async () => {
  const pipeline = [
    // Only include the three account types used by this project.
    { $match: { role: { $in: ALL_ROLES } } },
    // Count total users and the operator verification queue.
    {
      $group: {
        _id: null,
        totalUsers: { $sum: 1 },
        totalOperators: {
          $sum: { $cond: [{ $eq: ["$role", ROLES.OPERATOR] }, 1, 0] },
        },
        waitingOperators: {
          $sum: {
            $cond: [
              {
                $and: [
                  { $eq: ["$role", ROLES.OPERATOR] },
                  { $ne: ["$isVerified", true] },
                ],
              },
              1,
              0,
            ],
          },
        },
      },
    },
  ];

  const rows = await userCollection.aggregate(pipeline).toArray();
  return rows[0] || {};
};

// Count all harvest batches with MongoDB.
const getBatchCount = async () => {
  const rows = await db
    .collection("batches")
    .aggregate([{ $group: { _id: null, totalBatches: { $sum: 1 } } }])
    .toArray();

  return rows[0]?.totalBatches || 0;
};

// Add up completed payments and count how many were valid.
const getRevenueTotals = async () => {
  const pipeline = [
    {
      $match: {
        status: { $in: ["Paid", "paid", "success", "succeeded", "completed"] },
      },
    },
    {
      $group: {
        _id: null,
        totalRevenue: {
          $sum: { $ifNull: ["$amount", { $ifNull: ["$totalAmount", 0] }] },
        },
        validPayments: { $sum: 1 },
      },
    },
  ];

  const rows = await db.collection("payments").aggregate(pipeline).toArray();
  return rows[0] || {};
};

// Group completed payments by crop category for the dashboard chart.
const getRevenueByCategory = async () => {
  const pipeline = [
    {
      $match: {
        status: { $in: ["Paid", "paid", "success", "succeeded", "completed"] },
      },
    },
    {
      $group: {
        _id: {
          $ifNull: [
            "$cropCategory",
            { $ifNull: ["$category", "Uncategorized"] },
          ],
        },
        revenue: {
          $sum: { $ifNull: ["$amount", { $ifNull: ["$totalAmount", 0] }] },
        },
      },
    },
    { $sort: { revenue: -1 } },
  ];

  return db.collection("payments").aggregate(pipeline).toArray();
};

// Load and combine all statistics shown on the admin dashboard.
export const getAdminOverview = async () => {
  // Run independent database queries at the same time.
  const [accounts, totalBatches, revenue, categoryRows] = await Promise.all([
    getAccountCounts(),
    getBatchCount(),
    getRevenueTotals(),
    getRevenueByCategory(),
  ]);

  return {
    totalUsers: accounts.totalUsers || 0,
    totalOperators: accounts.totalOperators || 0,
    waitingOperators: accounts.waitingOperators || 0,
    totalBatches,
    totalRevenue: revenue.totalRevenue || 0,
    validPayments: revenue.validPayments || 0,
    revenueByCategory: categoryRows.map((row) => ({
      category: row._id,
      revenue: row.revenue,
    })),
  };
};

// Load the batch totals that belong to one signed-in operator.
export const getOperatorOverview = async (authUser) => {
  // Older batch records may store the owner ID as text instead of ObjectId.
  const operatorIds = [authUser._id];
  if (authUser._id?.toHexString) {
    operatorIds.push(authUser._id.toHexString());
  }

  const ownerFilter = {
    $or: [
      { operatorId: { $in: operatorIds } },
      { operatorEmail: authUser.email },
    ],
  };

  const pipeline = [
    { $match: ownerFilter },
    {
      $project: {
        status: 1,
        totalKg: { $ifNull: ["$totalKg", { $ifNull: ["$total", 0] }] },
        soldKg: {
          $ifNull: [
            "$soldKg",
            {
              $ifNull: [
                "$sold",
                {
                  $max: [
                    0,
                    {
                      $subtract: [
                        { $ifNull: ["$totalKg", 0] },
                        { $ifNull: ["$availableKg", 0] },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
      },
    },
    {
      $group: {
        _id: null,
        totalBatches: { $sum: 1 },
        openBatches: { $sum: { $cond: [{ $eq: ["$status", "open"] }, 1, 0] } },
        dispatchedBatches: { $sum: { $cond: [{ $eq: ["$status", "dispatched"] }, 1, 0] } },
        deliveredBatches: { $sum: { $cond: [{ $eq: ["$status", "delivered"] }, 1, 0] } },
        cancelledBatches: { $sum: { $cond: [{ $eq: ["$status", "cancelled"] }, 1, 0] } },
        totalKg: { $sum: "$totalKg" },
        soldKg: { $sum: "$soldKg" },
      },
    },
  ];

  const rows = await db.collection("batches").aggregate(pipeline).toArray();

  // Revenue comes from paid, non-cancelled orders placed on this operator's batches.
  const revenueRows = await db
    .collection("orders")
    .aggregate([
      {
        $match: {
          $and: [
            ownerFilter,
            { paymentStatus: "Paid" },
            { orderStatus: { $ne: "Cancelled" } },
          ],
        },
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: { $ifNull: ["$amount", 0] } },
          paidOrders: { $sum: 1 },
        },
      },
    ])
    .toArray();
  const revenue = revenueRows[0] || {};

  // Return zeros when this operator has not posted any batches yet.
  const totals = rows[0] || {};

  return {
    totalBatches: totals.totalBatches || 0,
    openBatches: totals.openBatches || 0,
    dispatchedBatches: totals.dispatchedBatches || 0,
    deliveredBatches: totals.deliveredBatches || 0,
    cancelledBatches: totals.cancelledBatches || 0,
    totalKg: totals.totalKg || 0,
    soldKg: totals.soldKg || 0,
    totalRevenue: revenue.totalRevenue || 0,
    paidOrders: revenue.paidOrders || 0,
  };
};

// Load the overview numbers that belong to one signed-in buyer.
export const getUserOverview = async (buyerId) => {
  // Match both ObjectId and text forms of the buyer id used by older records.
  const buyerIds = [buyerId];
  if (buyerId?.toHexString) {
    buyerIds.push(buyerId.toHexString());
  }
  const idFilter = { $in: buyerIds };

  const [orderTotals] = await db
    .collection("orders")
    .aggregate([
      { $match: { buyerId: idFilter } },
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          activeOrders: {
            $sum: {
              $cond: [
                { $in: [{ $ifNull: ["$orderStatus", "$status"] }, ["Pending", "Confirmed", "Dispatched"]] },
                1,
                0,
              ],
            },
          },
          totalKg: {
            $sum: {
              $cond: [
                { $in: [{ $ifNull: ["$orderStatus", "$status"] }, ["Cancelled", "Failed"]] },
                0,
                { $ifNull: ["$kg", { $ifNull: ["$quantityKg", 0] }] },
              ],
            },
          },
        },
      },
    ])
    .toArray();

  const [paymentTotals] = await db
    .collection("payments")
    .aggregate([
      { $match: { buyerId: idFilter, status: "Paid" } },
      {
        $group: {
          _id: null,
          totalSpent: {
            $sum: { $ifNull: ["$amount", { $ifNull: ["$totalAmount", 0] }] },
          },
        },
      },
    ])
    .toArray();

  const orders = orderTotals || {};
  const payments = paymentTotals || {};

  return {
    totalOrders: orders.totalOrders || 0,
    activeOrders: orders.activeOrders || 0,
    totalKg: orders.totalKg || 0,
    totalSpent: payments.totalSpent || 0,
  };
};
