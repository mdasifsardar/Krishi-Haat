"use client";

// Keep sign-in state and Better Auth submission logic separate from the login page UI.
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

export default function useLogin() {
  const router = useRouter();

  // Track password visibility, session preference, and the request state.
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sign in with Better Auth and route each account to its own dashboard.
  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);

    // Read the required credentials from the submitted form.
    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") || "").trim();
    const password = String(formData.get("password") || "");

    try {
      // Ask Better Auth to create a session using the selected remember preference.
      const { data, error } = await authClient.signIn.email({
        email,
        password,
        rememberMe,
      });

      if (error) {
        toast.error(
          error.message || "Unable to sign in. Check your credentials.",
        );
        return;
      }

      // Send the authenticated user to the dashboard for their assigned role.
      const role = data?.user?.role?.toLowerCase();
      const dashboardByRole = {
        user: "/dashboard/user",
        operator: "/dashboard/operator",
        admin: "/dashboard/admin",
      };
      const dashboardPath = dashboardByRole[role] || dashboardByRole.user;

      toast.success("Welcome back to KrishiHaat!");
      router.replace(dashboardPath);
      router.refresh();
    } catch (error) {
      toast.error(
        error?.message || "A network error occurred. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Expose only the login form state and callbacks used by the page.
  return {
    showPassword,
    setShowPassword,
    rememberMe,
    setRememberMe,
    isSubmitting,
    handleSubmit,
  };
}
