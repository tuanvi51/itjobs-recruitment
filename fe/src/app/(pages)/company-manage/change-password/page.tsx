import { Metadata } from "next";
import { ChangePasswordForm } from "@/app/components/auth/ChangePasswordForm";

export const metadata: Metadata = {
  title: "Đổi mật khẩu (Nhà tuyển dụng)",
  description: "Thay đổi mật khẩu tài khoản nhà tuyển dụng.",
};

export default function CompanyChangePasswordPage() {
  return <ChangePasswordForm role="company" />;
}
