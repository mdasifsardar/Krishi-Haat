import {
  fetchAdminUsers,
  setOperatorVerification,
} from "./user.service.js";

// Handle the admin users list request.
export const getAdminUsers = async (req, res) => {
  try {
    // Read the filter in the controller, then pass only the value to the service.
    const result = await fetchAdminUsers(req.query.role || "all");
    return res.status(200).json({ success: true, ...result });
  } catch (error) {
    return res.status(error.status || 500).json({
      success: false,
      message: error.message || "Could not fetch users.",
    });
  }
};

// Handle verify and unverify actions for operators.
export const updateOperatorVerification = async (req, res) => {
  try {
    // Pass only the route ID and submitted verification value to the service.
    const user = await setOperatorVerification(
      req.params.userId,
      req.body.isVerified,
    );
    return res.status(200).json({
      success: true,
      message: `Operator ${user.isVerified ? "verified" : "unverified"}.`,
      user,
    });
  } catch (error) {
    return res.status(error.status || 500).json({
      success: false,
      message: error.message || "Could not update operator verification.",
    });
  }
};
