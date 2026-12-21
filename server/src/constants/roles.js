// Declare every account role in one place so the API uses the same names everywhere.
export const ROLES = Object.freeze({
  BUYER: "user",
  OPERATOR: "operator",
  ADMIN: "admin",
});

export const ALL_ROLES = Object.freeze(Object.values(ROLES));

// Only buyers and farmer groups can register publicly; admins are assigned internally.
export const PUBLIC_ROLES = Object.freeze([ROLES.BUYER, ROLES.OPERATOR]);
