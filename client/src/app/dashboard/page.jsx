import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuth } from "@/lib/auth";

// Resolve the shared dashboard link to the signed-in user's role workspace.
export default async function DashboardRedirectPage() {
  const auth = await getAuth();
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session?.user) {
    redirect("/login?next=/dashboard");
  }

  const role = ["admin", "operator", "user"].includes(session.user.role)
    ? session.user.role
    : "user";

  redirect(`/dashboard/${role}`);
}
