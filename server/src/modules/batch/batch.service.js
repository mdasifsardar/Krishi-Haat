import { ObjectId } from "mongodb";
import { db } from "../../config/db.js";
import { batchCollection } from "./batch.model.js";

const notFound = (message) => Object.assign(new Error(message), { status: 404 });
const badRequest = (message) => Object.assign(new Error(message), { status: 400 });
const forbidden = (message) => Object.assign(new Error(message), { status: 403 });

// Accept a valid ObjectId string; return null for invalid ids so callers can 404.
const toId = (id) => (/^[a-f\d]{24}$/i.test(String(id)) ? new ObjectId(id) : null);

// Compare harvest dates against the start of today in the server's local timezone.
const startOfToday = () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
};

// Turn URL sort values into a MongoDB sort document.
const buildSort = (sort) => {
  if (sort === "price-asc") return { pricePerKg: 1, createdAt: -1 };
  if (sort === "price-desc") return { pricePerKg: -1, createdAt: -1 };
  if (sort === "harvest-asc") return { harvestDate: 1, createdAt: -1 };
  return { createdAt: -1 };
};

// List open harvest batches for the public page with server-side search/filter/sort/pagination.
export const listPublicBatches = async (query = {}) => {
  const search = typeof query.search === "string" ? query.search.trim() : "";
  const category = typeof query.category === "string" ? query.category.trim() : "";
  const district = typeof query.district === "string" ? query.district.trim() : "";
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(30, Math.max(1, Number(query.limit) || 9));

  // Only open batches are shown publicly; search matches title or crop name.
  const filter = { status: "open" };
  if (search) {
    const pattern = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [{ title: pattern }, { cropName: pattern }];
  }
  if (category) filter.category = category;
  if (district) filter.district = district;

  const sortBy = buildSort(query.sort);
  const [batches, total] = await Promise.all([
    batchCollection
      .find(filter)
      .sort(sortBy)
      .skip((page - 1) * limit)
      .limit(limit)
      .toArray(),
    batchCollection.countDocuments(filter),
  ]);

  return { batches, total, page, totalPages: Math.ceil(total / limit) };
};

// List active crops for the operator's batch form.
export const listActiveCrops = async () => {
  return db
    .collection("crops")
    .find({ active: { $ne: false } })
    .sort({ name: 1 })
    .toArray();
};

// List batches that belong to the signed-in operator.
export const listOperatorBatches = async (authUser) => {
  const ids = [authUser._id];
  if (authUser._id?.toHexString) ids.push(authUser._id.toHexString());

  return batchCollection
    .find({
      $or: [
        { operatorId: { $in: ids } },
        { operatorEmail: authUser.email },
      ],
    })
    .sort({ createdAt: -1 })
    .toArray();
};

// Validate editable batch fields shared by create and edit.
const validateBatchValues = (values = {}) => {
  const title = String(values.title || "").trim();
  const district = String(values.district || "").trim();
  const description = String(values.description || "").trim();
  const harvestDate = new Date(values.harvestDate);
  const totalKg = Number(values.totalKg);
  const pricePerKg = Number(values.pricePerKg);
  const minOrderKg = Number(values.minOrderKg);
  const deliveryCharge = Number(values.deliveryCharge ?? 0);

  if (!title || !district || !description) {
    throw badRequest("Title, district, and description are required.");
  }
  if (Number.isNaN(harvestDate.getTime())) throw badRequest("Harvest date is invalid.");
  if (harvestDate < startOfToday()) {
    throw badRequest("Harvest date cannot be in the past.");
  }
  if (
    !(totalKg > 0) ||
    !(pricePerKg > 0) ||
    !(minOrderKg > 0) ||
    !(deliveryCharge >= 0)
  ) {
    throw badRequest("Enter valid quantities and prices.");
  }
  if (!Number.isInteger(totalKg) || !Number.isInteger(minOrderKg)) {
    throw badRequest("Total kg and minimum order must be whole numbers.");
  }
  if (minOrderKg > totalKg) {
    throw badRequest("Minimum order cannot exceed total kg.");
  }

  return { title, district, description, harvestDate, totalKg, pricePerKg, minOrderKg, deliveryCharge };
};

// Find a batch and make sure it belongs to the signed-in operator.
const getOwnedBatch = async (authUser, batchId) => {
  const objectId = toId(batchId);
  if (!objectId) throw notFound("Batch was not found.");

  const batch = await batchCollection.findOne({ _id: objectId });
  if (!batch) throw notFound("Batch was not found.");

  const owned =
    (authUser._id && String(batch.operatorId) === String(authUser._id)) ||
    (authUser.email && batch.operatorEmail === authUser.email);
  if (!owned) throw forbidden("You can only manage your own batches.");

  return batch;
};

// Keep edit/delete/cancel safe once buyer orders start referencing batches.
const hasOrders = async (batch) => {
  const ids = [batch._id, String(batch._id)];
  return (await db.collection("orders").countDocuments({ batchId: { $in: ids } })) > 0;
};

// Create an open harvest batch for a verified operator.
export const createBatch = async (authUser, values = {}) => {
  if (authUser.isVerified !== true) {
    throw forbidden("Only verified operators can post batches.");
  }

  const cropId = toId(values.cropId);
  if (!cropId) throw badRequest("Select a valid crop.");
  const crop = await db.collection("crops").findOne({ _id: cropId });
  if (!crop || crop.active === false) throw badRequest("Selected crop is not active.");

  const fields = validateBatchValues(values);

  const batch = {
    cropId: crop._id,
    cropName: crop.name,
    category: crop.category,
    image: crop.image || "",
    ...fields,
    availableKg: fields.totalKg,
    status: "open",
    operatorId: authUser._id,
    operatorEmail: authUser.email,
    operatorName: authUser.name || "",
    farmName: authUser.farmName || authUser.name || "",
    createdAt: new Date(),
  };

  const result = await batchCollection.insertOne(batch);
  return { ...batch, _id: result.insertedId };
};

// Cancel active orders when their batch is cancelled and flag paid orders for refund.
const cancelOrdersForBatch = async (batch) => {
  const activeStatuses = ["Pending", "Confirmed", "Dispatched"];
  const batchIds = [batch._id, String(batch._id)];
  const activeOrders = await db
    .collection("orders")
    .find({
      batchId: { $in: batchIds },
      orderStatus: { $in: activeStatuses },
    })
    .toArray();

  if (!activeOrders.length) return;

  const now = new Date();
  for (const order of activeOrders) {
    const wasPaid = order.paymentStatus === "Paid";
    await db.collection("orders").updateOne(
      { _id: order._id, orderStatus: { $in: activeStatuses } },
      {
        $set: {
          orderStatus: "Cancelled",
          cancelledBy: "operator",
          cancelledReason: "Harvest batch cancelled",
          cancelledAt: now,
          updatedAt: now,
          stockRestored: true,
          ...(wasPaid ? { paymentStatus: "Refund Pending" } : {}),
        },
      },
    );

    if (wasPaid) {
      await db.collection("payments").updateMany(
        { orderId: order._id, status: "Paid" },
        {
          $set: {
            status: "Refund Pending",
            refundPendingAt: now,
            updatedAt: now,
          },
        },
      );
    }
  }
};

// Edit an open batch or move it through dispatch / delivered / cancel.
export const updateBatch = async (authUser, batchId, values = {}) => {
  const batch = await getOwnedBatch(authUser, batchId);
  const transitions = {
    dispatch: { from: "open", to: "dispatched" },
    deliver: { from: "dispatched", to: "delivered" },
    cancel: { from: "open", to: "cancelled" },
  };

  if (values.action) {
    const transition = transitions[values.action];
    if (!transition) throw badRequest("Unsupported batch action.");
    if (batch.status !== transition.from) {
      throw badRequest(`Only ${transition.from} batches can be ${values.action}ed.`);
    }
    const updated = await batchCollection.findOneAndUpdate(
      { _id: batch._id },
      { $set: { status: transition.to, updatedAt: new Date() } },
      { returnDocument: "after" },
    );

    if (values.action === "cancel" && updated) {
      await cancelOrdersForBatch(updated);
    }

    return updated;
  }

  if (batch.status !== "open") {
    throw badRequest("Only open batches can be edited.");
  }
  if (await hasOrders(batch)) {
    throw badRequest("Cannot edit a batch with existing orders.");
  }

  const fields = validateBatchValues(values);
  const soldKg = (batch.totalKg || 0) - (batch.availableKg || 0);
  if (fields.totalKg < soldKg) {
    throw badRequest("Total kg cannot be less than the amount already sold.");
  }

  const updated = await batchCollection.findOneAndUpdate(
    { _id: batch._id },
    { $set: { ...fields, availableKg: fields.totalKg - soldKg, updatedAt: new Date() } },
    { returnDocument: "after" },
  );
  return updated;
};

// Delete an open batch owned by the signed-in operator.
export const deleteBatch = async (authUser, batchId) => {
  const batch = await getOwnedBatch(authUser, batchId);
  if (batch.status !== "open") {
    throw badRequest("Only open batches can be deleted.");
  }
  if (await hasOrders(batch)) {
    throw badRequest("Cannot delete a batch with existing orders.");
  }

  await batchCollection.deleteOne({ _id: batch._id });
  return { _id: batch._id };
};

// Load one batch by id for the details page.
export const getBatchById = async (id) => {
  const objectId = toId(id);
  if (!objectId) throw notFound("Batch was not found.");

  const batch = await batchCollection.findOne({ _id: objectId });
  if (!batch) throw notFound("Batch was not found.");
  return batch;
};
