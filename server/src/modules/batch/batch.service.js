import { ObjectId } from "mongodb";
import { db } from "../../config/db.js";
import { batchCollection } from "./batch.model.js";

const notFound = (message) => Object.assign(new Error(message), { status: 404 });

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

// Load one batch by id for the details page.
export const getBatchById = async (id) => {
  const objectId = toId(id);
  if (!objectId) throw notFound("Batch was not found.");

  const batch = await batchCollection.findOne({ _id: objectId });
  if (!batch) throw notFound("Batch was not found.");
  return batch;
};
