import { Metadata } from "next";
import { ChangePasswordForm } from "@/app/components/auth/ChangePasswordForm";

export const metadata: Metadata = {
  title: "Đổi mật khẩu (Ứng viên)",
  description: "Thay đổi mật khẩu tài khoản ứng viên.",
};

export default function UserChangePasswordPage() {
  return <ChangePasswordForm role="user" />;
}
