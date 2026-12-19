import { ObjectId } from "mongodb";
import { db } from "../../config/db.js";

const crops = db.collection("crops");
const batches = db.collection("batches");
const payments = db.collection("payments");

const notFound = (message) => Object.assign(new Error(message), { status: 404 });
const badRequest = (message) => Object.assign(new Error(message), { status: 400 });
const toId = (id) => (/^[a-f\d]{24}$/i.test(id) ? new ObjectId(id) : id);

// Return catalog entries in a consistent shape for the admin table.
export const listCrops = async () => {
  const results = await crops.find({}).sort({ name: 1 }).toArray();
  return results.map((crop) => ({ ...crop, active: crop.active !== false }));
};

// Create or update one crop record.
export const saveCrop = async (id, values) => {
  const name = typeof values.name === "string" ? values.name.trim() : "";
  if (!name) throw badRequest("Crop name is required.");
  const crop = {
    name,
    category: String(values.category || "Other"),
    season: String(values.season || "Year-round"),
    image: String(values.image || "").trim(),
    active: values.active !== false,
    updatedAt: new Date(),
  };

  if (!id) {
    crop.createdAt = new Date();
    const result = await crops.insertOne(crop);
    return { ...crop, _id: result.insertedId };
  }

  const result = await crops.findOneAndUpdate(
    { _id: toId(id) },
    { $set: crop },
    { returnDocument: "after" },
  );
  if (!result) throw notFound("Crop was not found.");
  return result;
};

// Change a crop's active status.
export const setCropStatus = async (id, active) => {
  if (typeof active !== "boolean") throw badRequest("Active must be true or false.");
  const result = await crops.findOneAndUpdate(
    { _id: toId(id) },
    { $set: { active, updatedAt: new Date() } },
    { returnDocument: "after" },
  );
  if (!result) throw notFound("Crop was not found.");
  return result;
};

// Delete a crop only when no batch refers to its ID or name.
export const removeCrop = async (id) => {
  const crop = await crops.findOne({ _id: toId(id) });
  if (!crop) throw notFound("Crop was not found.");
  const used = await batches.findOne({
    $or: [
      { cropId: crop._id }, { cropId: String(crop._id) },
      { crop: crop.name }, { cropName: crop.name },
    ],
  });
  if (used) throw badRequest("This crop cannot be deleted because a batch uses it.");
  await crops.deleteOne({ _id: crop._id });
};

// List all batch records with readable operator and crop details when IDs exist.
export const listBatches = async () => batches.aggregate([
  { $addFields: { _operatorId: { $convert: { input: "$operatorId", to: "objectId", onError: null, onNull: null } }, _cropId: { $convert: { input: "$cropId", to: "objectId", onError: null, onNull: null } } } },
  { $lookup: { from: "user", localField: "_operatorId", foreignField: "_id", as: "operatorRecord" } },
  { $lookup: { from: "crops", localField: "_cropId", foreignField: "_id", as: "cropRecord" } },
  { $unwind: { path: "$operatorRecord", preserveNullAndEmptyArrays: true } },
  { $unwind: { path: "$cropRecord", preserveNullAndEmptyArrays: true } },
  { $project: { _operatorId: 0, _cropId: 0 } },
  { $sort: { harvestDate: -1, createdAt: -1 } },
]).toArray();

// List payment records and attach buyer/operator/crop details from linked records.
export const listTransactions = async () => payments.aggregate([
  { $addFields: {
    _buyerId: { $convert: { input: "$buyerId", to: "objectId", onError: null, onNull: null } },
    _operatorId: { $convert: { input: "$operatorId", to: "objectId", onError: null, onNull: null } },
    _batchId: { $convert: { input: "$batchId", to: "objectId", onError: null, onNull: null } },
  } },
  { $lookup: { from: "user", localField: "_buyerId", foreignField: "_id", as: "buyerRecord" } },
  { $lookup: { from: "batches", localField: "_batchId", foreignField: "_id", as: "batchRecord" } },
  { $unwind: { path: "$buyerRecord", preserveNullAndEmptyArrays: true } },
  { $unwind: { path: "$batchRecord", preserveNullAndEmptyArrays: true } },
  { $addFields: {
    _linkedOperatorId: { $ifNull: ["$_operatorId", { $convert: { input: "$batchRecord.operatorId", to: "objectId", onError: null, onNull: null } }] },
    _linkedCropId: { $convert: { input: "$batchRecord.cropId", to: "objectId", onError: null, onNull: null } },
  } },
  { $lookup: { from: "user", localField: "_linkedOperatorId", foreignField: "_id", as: "operatorRecord" } },
  { $lookup: { from: "crops", localField: "_linkedCropId", foreignField: "_id", as: "cropRecord" } },
  { $unwind: { path: "$operatorRecord", preserveNullAndEmptyArrays: true } },
  { $unwind: { path: "$cropRecord", preserveNullAndEmptyArrays: true } },
  { $sort: { createdAt: -1 } },
  { $project: { _buyerId: 0, _operatorId: 0, _batchId: 0, _linkedOperatorId: 0, _linkedCropId: 0 } },
]).toArray();

