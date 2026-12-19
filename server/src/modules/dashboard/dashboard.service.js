import { db } from "../../config/db.js";
import { userCollection } from "../user/user.model.js";

// Count users and operators with one MongoDB aggregation pipeline.
const getAccountCounts = async () => {
  const pipeline = [
    // Only include the three account types used by this project.
    { $match: { role: { $in: ["user", "operator", "admin"] } } },
    // Count each account type. The $sum expressions add one for each match.
    {
      $group: {
        _id: null,
        totalUsers: {
          $sum: { $cond: [{ $eq: ["$role", "user"] }, 1, 0] },
        },
        totalOperators: {
          $sum: { $cond: [{ $eq: ["$role", "operator"] }, 1, 0] },
        },
        waitingOperators: {
          $sum: {
            $cond: [
              {
                $and: [
                  { $eq: ["$role", "operator"] },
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
export const getOperatorOverview = async (operatorId) => {
  // Older batch records may store the owner ID as text instead of ObjectId.
  const operatorIds = [operatorId];
  if (operatorId?.toHexString) {
    operatorIds.push(operatorId.toHexString());
  }

  const pipeline = [
    { $match: { operatorId: { $in: operatorIds } } },
    {
      $group: {
        _id: null,
        totalBatches: { $sum: 1 },
        activeBatches: {
          $sum: {
            $cond: [
              { $in: ["$status", ["active", "Active", "open", "Open"]] },
              1,
              0,
            ],
          },
        },
        totalKg: {
          $sum: { $ifNull: ["$totalKg", { $ifNull: ["$total", 0] }] },
        },
        soldKg: {
          $sum: { $ifNull: ["$soldKg", { $ifNull: ["$sold", 0] }] },
        },
      },
    },
  ];

  const rows = await db.collection("batches").aggregate(pipeline).toArray();

  // Return zeros when this operator has not posted any batches yet.
  const totals = rows[0] || {};

  return {
    totalBatches: totals.totalBatches || 0,
    activeBatches: totals.activeBatches || 0,
    totalKg: totals.totalKg || 0,
    soldKg: totals.soldKg || 0,
  };
};
