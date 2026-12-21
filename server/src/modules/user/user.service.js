import { ObjectId } from "mongodb";
import { ALL_ROLES } from "../../constants/roles.js";
import { userCollection } from "./user.model.js";

// Fetch admin-table fields and optionally limit the results to one role.
// This service receives plain values so it does not need to know about Express.
export const fetchAdminUsers = async (role = "all") => {
  if (role !== "all" && !ALL_ROLES.includes(role)) {
    const error = new Error("Role filter is invalid.");
    error.status = 400;
    throw error;
  }

  const filter = role === "all" ? {} : { role };
  const projection = {
    name: 1,
    email: 1,
    image: 1,
    role: 1,
    district: 1,
    isVerified: 1,
    createdAt: 1,
  };
  const [users, total] = await Promise.all([
    userCollection.find(filter, { projection }).sort({ createdAt: -1 }).toArray(),
    userCollection.countDocuments(filter),
  ]);

  return { users, total };
};

// Change verification only for an operator account.
// The controller passes the account ID and new value as plain arguments.
export const setOperatorVerification = async (userId, isVerified) => {
  if (typeof isVerified !== "boolean") {
    const error = new Error("isVerified must be a boolean.");
    error.status = 400;
    throw error;
  }

  if (!/^[a-f\d]{24}$/i.test(userId)) {
    const error = new Error("Operator account was not found.");
    error.status = 404;
    throw error;
  }

  const filter = { _id: new ObjectId(userId), role: "operator" };
  const result = await userCollection.updateOne(filter, {
    $set: { isVerified },
  });

  if (result.matchedCount === 0) {
    const error = new Error("Operator account was not found.");
    error.status = 404;
    throw error;
  }

  const user = await userCollection.findOne(filter, {
    projection: {
      name: 1,
      email: 1,
      image: 1,
      role: 1,
      district: 1,
      isVerified: 1,
      createdAt: 1,
    },
  });

  return user;
};

// Update the signed-in user's own profile fields.
export const updateProfile = async (userId, values, role) => {
  const name = typeof values.name === "string" ? values.name.trim() : "";
  if (!name) {
    const error = new Error("Name is required.");
    error.status = 400;
    throw error;
  }

  const update = {
    name,
    image: typeof values.image === "string" ? values.image.trim() : "",
    phone: typeof values.phone === "string" ? values.phone.trim() : "",
    district: typeof values.district === "string" ? values.district.trim() : "",
    address: typeof values.address === "string" ? values.address.trim() : "",
    updatedAt: new Date(),
  };

  if (role === "operator") {
    update.farmName = typeof values.farmName === "string" ? values.farmName.trim() : "";
  }

  const user = await userCollection.findOneAndUpdate(
    { _id: userId },
    { $set: update },
    {
      returnDocument: "after",
      projection: {
        name: 1,
        email: 1,
        image: 1,
        role: 1,
        phone: 1,
        district: 1,
        address: 1,
        farmName: 1,
        isVerified: 1,
        createdAt: 1,
      },
    },
  );

  if (!user) {
    const error = new Error("User was not found.");
    error.status = 404;
    throw error;
  }

  return user;
};
