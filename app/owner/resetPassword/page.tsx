import ResetPasswordPage from "@/app/user/resetPassword/page";

export default function OwnerResetPasswordPage() {
  return (
    <ResetPasswordPage
      loginHref="/owner/login"
      forgotPasswordHref="/owner/forgotPassword"
    />
  );
}
