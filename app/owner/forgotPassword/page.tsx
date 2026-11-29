import ForgotPasswordPage from "@/app/user/forgotPassword/page";

export default function OwnerForgotPasswordPage() {
  return (
    <ForgotPasswordPage
      resetPath="/owner/resetPassword"
      loginHref="/owner/login"
    />
  );
}
