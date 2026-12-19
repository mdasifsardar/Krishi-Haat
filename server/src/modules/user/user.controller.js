import {
  fetchAdminUsers,
  setOperatorVerification,
} from "./user.service.js";

// Handle the admin users list request.
export const getAdminUsers = async (req, res) => {
  try {
    const result = await fetchAdminUsers(req);
    res.status(200).json({ success: true, ...result });
  } catch (error) {
    res.status(error.status || 500).json({
      success: false,
      message: error.message || "Could not fetch users.",
    });
  }
};

// Handle verify and unverify actions for operators.
export const updateOperatorVerification = async (req, res) => {
  try {
    const user = await setOperatorVerification(req);
    res.status(200).json({
      success: true,
      message: `Operator ${user.isVerified ? "verified" : "unverified"}.`,
      user,
    });
  } catch (error) {
    res.status(error.status || 500).json({
      success: false,
      message: error.message || "Could not update operator verification.",
    });
  }
};
