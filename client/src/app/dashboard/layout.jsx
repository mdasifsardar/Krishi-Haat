// Apply one shared responsive dashboard shell to every dashboard route.
import DashboardLayout from "@/components/dashboard/dashboard-layout";

export default function Layout({ children }) {
  return <DashboardLayout>{children}</DashboardLayout>;
}
