import {
  createBatch,
  getBatchById,
  listActiveCrops,
  listOperatorBatches,
  listPublicBatches,
} from "./batch.service.js";

// Save a new harvest batch posted by a verified operator.
export const postBatch = async (req, res) => {
  try {
    const batch = await createBatch(req.authUser, req.body || {});
    return res.status(201).json({ success: true, batch });
  } catch (error) {
    return res.status(error.status || 500).json({
      success: false,
      message: error.message || "Could not save this batch.",
    });
  }
};

// Return active crops for the operator's batch form.
export const getActiveCrops = async (req, res) => {
  try {
    const crops = await listActiveCrops();
    return res.status(200).json({ success: true, crops });
  } catch (error) {
    return res.status(error.status || 500).json({
      success: false,
      message: error.message || "Could not load crops.",
    });
  }
};

// Return the signed-in operator's own batches.
export const getMyBatches = async (req, res) => {
  try {
    const batches = await listOperatorBatches(req.authUser);
    return res.status(200).json({ success: true, batches });
  } catch (error) {
    return res.status(error.status || 500).json({
      success: false,
      message: error.message || "Could not load your batches.",
    });
  }
};

// Return paged open batches for the public harvest listing.
export const getBatches = async (req, res) => {
  try {
    const result = await listPublicBatches(req.query);
    return res.status(200).json({ success: true, ...result });
  } catch (error) {
    return res.status(error.status || 500).json({
      success: false,
      message: error.message || "Could not load harvest batches.",
    });
  }
};

// Return one batch for the public details page.
export const getBatch = async (req, res) => {
  try {
    const batch = await getBatchById(req.params.batchId);
    return res.status(200).json({ success: true, batch });
  } catch (error) {
    return res.status(error.status || 500).json({
      success: false,
      message: error.message || "Could not load this harvest batch.",
    });
  }
};
