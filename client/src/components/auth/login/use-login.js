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

      // Read the account role and use it as the default dashboard route name.
      const role = data?.user?.role || "user";

      // Return buyers to a safe internal page they came from (e.g. a batch detail).
      const requestedNext = new URLSearchParams(window.location.search).get("next");
      const isSafeInternalPath =
        requestedNext &&
        requestedNext.startsWith("/") &&
        !requestedNext.startsWith("//") &&
        !requestedNext.startsWith("/\\") &&
        (role === "user"
          ? !requestedNext.startsWith("/dashboard/admin") &&
            !requestedNext.startsWith("/dashboard/operator")
          : !requestedNext.startsWith("/dashboard/user"));

      toast.success("Welcome back to KrishiHaat!");
      router.replace(isSafeInternalPath ? requestedNext : `/dashboard/${role}`);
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
