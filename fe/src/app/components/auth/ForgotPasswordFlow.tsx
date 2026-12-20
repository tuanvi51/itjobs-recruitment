"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { validatePasswordStrength } from "@/helpers/sanitize";

export const ForgotPasswordFlow = (props: {
  role: "user" | "company";
}) => {
  const { role } = props;
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const prefix = role === "user" ? "user" : "company";

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.error("Vui lòng nhập email!");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/${prefix}/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json();
      if (data.code === "success") {
        toast.success(data.message);
        setStep(2);
      } else {
        toast.error(data.message);
      }
    } catch {
      toast.error("Lỗi kết nối máy chủ!");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.trim().length !== 6) {
      toast.error("Vui lòng nhập mã OTP gồm 6 chữ số!");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/${prefix}/otp-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), otp: otp.trim() }),
        credentials: "include",
      });
      const data = await res.json();
      if (data.code === "success") {
        toast.success(data.message);
        setStep(3);
      } else {
        toast.error(data.message);
      }
    } catch {
      toast.error("Lỗi kết nối máy chủ!");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const passwordErr = validatePasswordStrength(password);
    if (passwordErr) {
      toast.error(passwordErr);
      return;
    }
    if (password !== confirmPassword) {
      toast.error("Mật khẩu xác nhận không khớp!");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/${prefix}/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
        credentials: "include",
      });
      const data = await res.json();
      if (data.code === "success") {
        toast.success(data.message);
        router.push(`/${prefix}/login`);
      } else {
        toast.error(data.message);
      }
    } catch {
      toast.error("Lỗi kết nối máy chủ!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="py-[60px]">
      <div className="container mx-auto px-[16px]">
        <div className="border border-[#DEDEDE] rounded-[8px] py-[40px] px-[24px] max-w-[560px] mx-auto">
          <h1 className="font-[700] text-[22px] text-black text-center mb-[8px]">
            Quên mật khẩu ({role === "user" ? "Ứng viên" : "Nhà tuyển dụng"})
          </h1>
          <div className="flex justify-center gap-[8px] text-[13px] mb-[24px]">
            <span className={step === 1 ? "font-[700] text-[#0088FF]" : "text-[#888]"}>1. Nhập Email</span>
            <span className="text-[#ccc]">→</span>
            <span className={step === 2 ? "font-[700] text-[#0088FF]" : "text-[#888]"}>2. Xác thực OTP</span>
            <span className="text-[#ccc]">→</span>
            <span className={step === 3 ? "font-[700] text-[#0088FF]" : "text-[#888]"}>3. Mật khẩu mới</span>
          </div>

          {step === 1 && (
            <form onSubmit={handleSendOTP} className="space-y-[16px]">
              <div>
                <label className="block font-[500] text-[14px] text-black mb-[5px]">Email đã đăng ký *</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="example@gmail.com"
                  className="w-full h-[46px] border border-[#DEDEDE] rounded-[4px] px-[16px] text-[14px]"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="bg-[#0088FF] hover:bg-[#0070d6] disabled:opacity-60 rounded-[4px] w-full h-[46px] font-[700] text-[15px] text-white cursor-pointer"
              >
                {loading ? "Đang gửi OTP..." : "Gửi mã OTP"}
              </button>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={handleVerifyOTP} className="space-y-[16px]">
              <p className="text-[14px] text-[#555]">
                Mã OTP 6 chữ số đã được gửi tới <b>{email}</b> (hiệu lực 5 phút).
              </p>
              <div>
                <label className="block font-[500] text-[14px] text-black mb-[5px]">Mã OTP *</label>
                <input
                  type="text"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="Nhập 6 chữ số OTP"
                  className="w-full h-[46px] border border-[#DEDEDE] rounded-[4px] px-[16px] text-[16px] tracking-widest text-center font-[700]"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="bg-[#0088FF] hover:bg-[#0070d6] disabled:opacity-60 rounded-[4px] w-full h-[46px] font-[700] text-[15px] text-white cursor-pointer"
              >
                {loading ? "Đang xác thực..." : "Xác thực OTP"}
              </button>
            </form>
          )}

          {step === 3 && (
            <form onSubmit={handleResetPassword} className="space-y-[16px]">
              <div>
                <label className="block font-[500] text-[14px] text-black mb-[5px]">Mật khẩu mới *</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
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
                className="bg-[#0088FF] hover:bg-[#0070d6] disabled:opacity-60 rounded-[4px] w-full h-[46px] font-[700] text-[15px] text-white cursor-pointer"
              >
                {loading ? "Đang cập nhật..." : "Đặt lại mật khẩu"}
              </button>
            </form>
          )}

          <div className="mt-[20px] text-center text-[14px]">
            <Link href={`/${prefix}/login`} className="text-[#0088FF] hover:underline">
              ← Quay lại đăng nhập
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
