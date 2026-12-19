import { listBatches, listCrops, listTransactions, removeCrop, saveCrop, setCropStatus } from "./admin.service.js";

// Send admin catalog requests to the service and return JSON responses.
const respond = (action) => async (req, res) => {
  try {
    const data = await action(req);
    return res.status(200).json({ success: true, ...data });
  } catch (error) {
    return res.status(error.status || 500).json({ success: false, message: error.message || "Admin request failed." });
  }
};

export const getCrops = respond(async () => ({ crops: await listCrops() }));
export const createCrop = respond(async (req) => ({ crop: await saveCrop(null, req.body) }));
export const updateCrop = respond(async (req) => ({ crop: await saveCrop(req.params.cropId, req.body) }));
export const updateCropStatus = respond(async (req) => ({ crop: await setCropStatus(req.params.cropId, req.body.active) }));
export const deleteCrop = respond(async (req) => { await removeCrop(req.params.cropId); return { message: "Crop deleted." }; });
export const getBatches = respond(async () => ({ batches: await listBatches() }));
export const getTransactions = respond(async () => ({ transactions: await listTransactions() }));

