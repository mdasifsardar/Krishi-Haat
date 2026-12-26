import { ObjectId } from "mongodb";
import { db } from "../../config/db.js";
import { batchCollection } from "./batch.model.js";

const notFound = (message) => Object.assign(new Error(message), { status: 404 });
const badRequest = (message) => Object.assign(new Error(message), { status: 400 });
const forbidden = (message) => Object.assign(new Error(message), { status: 403 });

// Accept a valid ObjectId string; return null for invalid ids so callers can 404.
const toId = (id) => (/^[a-f\d]{24}$/i.test(String(id)) ? new ObjectId(id) : null);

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

// Create an open harvest batch for a verified operator.
export const createBatch = async (authUser, values = {}) => {
  if (authUser.isVerified !== true) {
    throw forbidden("Only verified operators can post batches.");
  }

  const cropId = toId(values.cropId);
  if (!cropId) throw badRequest("Select a valid crop.");
  const crop = await db.collection("crops").findOne({ _id: cropId });
  if (!crop || crop.active === false) throw badRequest("Selected crop is not active.");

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
  if (
    !(totalKg > 0) ||
    !(pricePerKg > 0) ||
    !(minOrderKg > 0) ||
    !(deliveryCharge >= 0)
  ) {
    throw badRequest("Enter valid quantities and prices.");
  }
  if (minOrderKg > totalKg) {
    throw badRequest("Minimum order cannot exceed total kg.");
  }

  const batch = {
    cropId: crop._id,
    cropName: crop.name,
    category: crop.category,
    image: crop.image || "",
    title,
    description,
    district,
    harvestDate,
    totalKg,
    availableKg: totalKg,
    pricePerKg,
    minOrderKg,
    deliveryCharge,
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

// Load one batch by id for the details page.
export const getBatchById = async (id) => {
  const objectId = toId(id);
  if (!objectId) throw notFound("Batch was not found.");

  const batch = await batchCollection.findOne({ _id: objectId });
  if (!batch) throw notFound("Batch was not found.");
  return batch;
};
