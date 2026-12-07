import { Metadata } from "next";
import { ForgotPasswordFlow } from "@/app/components/auth/ForgotPasswordFlow";

export const metadata: Metadata = {
  title: "Quên mật khẩu (Ứng viên)",
  description: "Khôi phục mật khẩu tài khoản ứng viên qua OTP.",
};

export default function UserForgotPasswordPage() {
  return <ForgotPasswordFlow role="user" />;
}
