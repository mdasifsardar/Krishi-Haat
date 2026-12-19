// Keep each role's dashboard destination in one place.
const dashboardRoutes = {
  user: "/dashboard/user",
  operator: "/dashboard/operator",
  admin: "/dashboard/admin",
};

// Send unknown or missing roles to the buyer dashboard by default.
export const getDashboardRoute = (role = "user") => {
  const normalizedRole = typeof role === "string" ? role.toLowerCase() : "user";
  return dashboardRoutes[normalizedRole] || dashboardRoutes.user;
};
