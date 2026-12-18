"use client";

// Keep registration state, validation, signup, and role redirects out of the page UI.
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

// Use the official district names as choices instead of free-text district entry.
export const districts = [
  "Bagerhat", "Bandarban", "Barguna", "Barishal", "Bhola", "Bogura",
  "Brahmanbaria", "Chandpur", "Chapainawabganj", "Chattogram", "Chuadanga",
  "Cox's Bazar", "Cumilla", "Dhaka", "Dinajpur", "Faridpur", "Feni",
  "Gaibandha", "Gazipur", "Gopalganj", "Habiganj", "Jamalpur", "Jashore",
  "Jhalokati", "Jhenaidah", "Joypurhat", "Khagrachhari", "Khulna",
  "Kishoreganj", "Kurigram", "Kushtia", "Lakshmipur", "Lalmonirhat",
  "Madaripur", "Magura", "Manikganj", "Meherpur", "Moulvibazar",
  "Munshiganj", "Mymensingh", "Naogaon", "Narail", "Narayanganj",
  "Narsingdi", "Natore", "Netrokona", "Nilphamari", "Noakhali", "Pabna",
  "Panchagarh", "Patuakhali", "Pirojpur", "Rajbari", "Rajshahi",
  "Rangamati", "Rangpur", "Satkhira", "Shariatpur", "Sherpur", "Sirajganj",
  "Sunamganj", "Sylhet", "Tangail", "Thakurgaon",
];

export default function useRegister() {
  const router = useRouter();

  // Track the values and visibility states used by the registration controls.
  const [accountType, setAccountType] = useState("user");
  const [district, setDistrict] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordTouched, setPasswordTouched] = useState(false);
  const [confirmPasswordTouched, setConfirmPasswordTouched] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Keep password requirements aligned with the registration rules.
  const passwordErrors = [
    password.length < 6 ? "Use at least 6 characters." : null,
    !/[A-Z]/.test(password) ? "Add at least one uppercase letter." : null,
    !/[a-z]/.test(password) ? "Add at least one lowercase letter." : null,
  ].filter(Boolean);
  const confirmPasswordError =
    confirmPasswordTouched && confirmPassword && password !== confirmPassword
      ? "Passwords do not match."
      : null;

  // Submit account details and send successful users to their role dashboard.
  const handleSubmit = async (event) => {
    event.preventDefault();
    setPasswordTouched(true);
    setConfirmPasswordTouched(true);

    // Read form values and allow only the supported account roles.
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const phone = String(formData.get("phone") || "").trim();
    const districtName = String(formData.get("district") || district).trim();
    const role = formData.get("role") === "operator" ? "operator" : "user";
    const farmName = String(formData.get("farmName") || "").trim();

    // Validate the password pair and operator-only farm name before sending.
    if (passwordErrors.length > 0) {
      toast.error("Please meet all password requirements.");
      return;
    }
    if (password !== confirmPassword) {
      toast.error("Your passwords do not match.");
      return;
    }
    if (role === "operator" && !farmName) {
      toast.error("Enter your farm or group name to continue.");
      return;
    }
    setIsSubmitting(true);

    try {
      // Better Auth stores the selected role and profile fields with the account.
      const { data, error } = await authClient.signUp.email({
        name,
        email,
        password,
        role,
        phone,
        district: districtName,
        farmName: role === "operator" ? farmName : "",
      });

      if (error) {
        toast.error(
          error.message || "We couldn't create your account. Please try again.",
        );
        return;
      }

      // Route to the dashboard matching the role saved by Better Auth.
      const registeredRole = data?.user?.role === "operator" ? "operator" : "user";
      const dashboardPath =
        registeredRole === "operator" ? "/dashboard/operator" : "/dashboard/user";

      toast.success("Your KrishiHaat account is ready!");
      router.replace(dashboardPath);
    } catch (error) {
      toast.error(error?.message || "A network error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Expose only the state and callbacks needed by the registration form.
  return {
    accountType,
    setAccountType,
    district,
    setDistrict,
    password,
    setPassword,
    confirmPassword,
    setConfirmPassword,
    showPassword,
    setShowPassword,
    showConfirmPassword,
    setShowConfirmPassword,
    passwordTouched,
    setPasswordTouched,
    confirmPasswordTouched,
    setConfirmPasswordTouched,
    isSubmitting,
    passwordErrors,
    confirmPasswordError,
    handleSubmit,
  };
}
