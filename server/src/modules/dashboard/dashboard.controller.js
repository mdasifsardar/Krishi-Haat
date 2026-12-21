import {
  getAdminOverview as fetchAdminOverview,
  getOperatorOverview as fetchOperatorOverview,
  getUserOverview as fetchUserOverview,
} from "./dashboard.service.js";

// Return aggregation results for the administrator dashboard.
export const getAdminOverview = async (_req, res) => {
  try {
    const overview = await fetchAdminOverview();
    return res.status(200).json({ success: true, overview });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Could not load administrator overview.",
    });
  }
};

// Return aggregation results scoped to the authenticated operator.
export const getOperatorOverview = async (req, res) => {
  try {
    const overview = await fetchOperatorOverview(req.authUser._id);
    return res.status(200).json({ success: true, overview });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Could not load operator overview.",
    });
  }
};

// Return aggregation results scoped to the authenticated buyer.
export const getUserOverview = async (req, res) => {
  try {
    const overview = await fetchUserOverview(req.authUser._id);
    return res.status(200).json({ success: true, overview });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Could not load buyer overview.",
    });
  }
};
