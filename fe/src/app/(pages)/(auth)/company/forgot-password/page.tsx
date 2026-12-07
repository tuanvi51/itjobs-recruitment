import { Metadata } from "next";
import { ForgotPasswordFlow } from "@/app/components/auth/ForgotPasswordFlow";

export const metadata: Metadata = {
  title: "Quên mật khẩu (Nhà tuyển dụng)",
  description: "Khôi phục mật khẩu tài khoản nhà tuyển dụng qua OTP.",
};

export default function CompanyForgotPasswordPage() {
  return <ForgotPasswordFlow role="company" />;
}
