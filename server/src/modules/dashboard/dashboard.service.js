import { db } from "../../config/db.js";
import { User } from "../user/user.model.js";

// Summarize platform accounts, batches, payments, and revenue by crop category.
export const getAdminOverview = async () => {
  const [accountRows, batchRows, revenueRows, revenueByCategory] =
    await Promise.all([
      User.aggregate([
          { $match: { role: { $in: ["user", "operator", "admin"] } } },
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
        ])
        .toArray(),
      db
        .collection("batches")
        .aggregate([
          { $match: {} },
          { $group: { _id: null, totalBatches: { $sum: 1 } } },
        ])
        .toArray(),
      db
        .collection("payments")
        .aggregate([
          { $match: { status: { $in: ["Paid", "paid", "success", "succeeded", "completed"] } } },
          {
            $group: {
              _id: null,
              totalRevenue: {
                $sum: { $ifNull: ["$amount", { $ifNull: ["$totalAmount", 0] }] },
              },
              validPayments: { $sum: 1 },
            },
          },
        ])
        .toArray(),
      db
        .collection("payments")
        .aggregate([
          { $match: { status: { $in: ["Paid", "paid", "success", "succeeded", "completed"] } } },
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
        ])
        .toArray(),
    ]);

  const accounts = accountRows[0] || {};
  const revenue = revenueRows[0] || {};

  return {
    totalUsers: accounts.totalUsers || 0,
    totalOperators: accounts.totalOperators || 0,
    waitingOperators: accounts.waitingOperators || 0,
    totalBatches: batchRows[0]?.totalBatches || 0,
    totalRevenue: revenue.totalRevenue || 0,
    validPayments: revenue.validPayments || 0,
    revenueByCategory: revenueByCategory.map((row) => ({
      category: row._id,
      revenue: row.revenue,
    })),
  };
};

// Summarize batches owned by the authenticated operator.
export const getOperatorOverview = async (operatorId) => {
  const rows = await db
    .collection("batches")
    .aggregate([
      {
        $match: {
          $or: [
            { operatorId },
            ...(operatorId?.toHexString
              ? [{ operatorId: operatorId.toHexString() }]
              : []),
          ],
        },
      },
      {
        $group: {
          _id: null,
          totalBatches: { $sum: 1 },
          activeBatches: {
            $sum: {
              $cond: [{ $in: ["$status", ["active", "Active", "open", "Open"]] }, 1, 0],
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
    ])
    .toArray();

  return rows[0]
    ? {
        totalBatches: rows[0].totalBatches,
        activeBatches: rows[0].activeBatches,
        totalKg: rows[0].totalKg,
        soldKg: rows[0].soldKg,
      }
    : { totalBatches: 0, activeBatches: 0, totalKg: 0, soldKg: 0 };
};
