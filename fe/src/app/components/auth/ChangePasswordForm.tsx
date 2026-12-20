"use client";
import { useState } from "react";
import { toast } from "sonner";
import { validatePasswordStrength } from "@/helpers/sanitize";

export const ChangePasswordForm = (props: { role: "user" | "company" }) => {
  const { role } = props;
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!oldPassword || !newPassword) {
      toast.error("Vui lòng nhập đầy đủ mật khẩu!");
      return;
    }
    const passwordErr = validatePasswordStrength(newPassword);
    if (passwordErr) {
      toast.error(passwordErr);
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Mật khẩu mới xác nhận không khớp!");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/${role}/change-password`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ oldPassword, newPassword }),
        credentials: "include",
      });
      const data = await res.json();
      if (data.code === "success") {
        toast.success(data.message);
        setOldPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        toast.error(data.message);
      }
    } catch {
      toast.error("Đổi mật khẩu thất bại!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="py-[60px]">
      <div className="container mx-auto px-[16px]">
        <div className="border border-[#DEDEDE] rounded-[8px] p-[24px] max-w-[600px] mx-auto">
          <h1 className="font-[700] text-[22px] text-black mb-[20px]">
            Đổi mật khẩu
          </h1>
          <form onSubmit={handleSubmit} className="space-y-[16px]">
            <div>
              <label className="block font-[500] text-[14px] text-black mb-[5px]">Mật khẩu hiện tại *</label>
              <input
                type="password"
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                className="w-full h-[46px] border border-[#DEDEDE] rounded-[4px] px-[16px] text-[14px]"
              />
            </div>
            <div>
              <label className="block font-[500] text-[14px] text-black mb-[5px]">Mật khẩu mới *</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Ít nhất 8 ký tự, chữ hoa, thường, số, ký tự đặc biệt"
                className="w-full h-[46px] border border-[#DEDEDE] rounded-[4px] px-[16px] text-[14px]"
              />
            </div>
            <div>
              <label className="block font-[500] text-[14px] text-black mb-[5px]">Xác nhận mật khẩu mới *</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full h-[46px] border border-[#DEDEDE] rounded-[4px] px-[16px] text-[14px]"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="bg-[#0088FF] hover:bg-[#0070d6] disabled:opacity-60 rounded-[4px] h-[46px] px-[24px] font-[700] text-[15px] text-white cursor-pointer"
            >
              {loading ? "Đang cập nhật..." : "Đổi mật khẩu"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
