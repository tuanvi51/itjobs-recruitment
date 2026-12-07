"use client";
import { useAuth } from "@/hooks/useAuth";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export default function AdminLoginPage() {
  const router = useRouter();
  const { isLogin, accountType } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isLogin && accountType === "admin") {
      router.replace("/admin/dashboard");
    }
  }, [isLogin, accountType, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      toast.error("Vui lòng nhập đầy đủ email và mật khẩu!");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
        credentials: "include",
      });
      const data = await res.json();
      if (data.code === "success") {
        toast.success(data.message);
        window.location.href = "/admin/dashboard";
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
    <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center px-[16px]">
      <div className="bg-white border border-[#DEDEDE] rounded-[8px] p-[36px] w-full max-w-[460px] shadow-sm">
        <div className="text-center mb-[24px]">
          <div className="text-[28px] font-[800] text-[#000071]">28.ITJobs Admin</div>
          <p className="text-[14px] text-[#666] mt-[4px]">Đăng nhập hệ thống quản trị</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-[16px]">
          <div>
            <label className="block font-[500] text-[14px] text-black mb-[5px]">Email quản trị *</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@28itjobs.com"
              className="w-full h-[46px] border border-[#DEDEDE] rounded-[4px] px-[16px] text-[14px]"
            />
          </div>
          <div>
            <label className="block font-[500] text-[14px] text-black mb-[5px]">Mật khẩu *</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full h-[46px] border border-[#DEDEDE] rounded-[4px] px-[16px] text-[14px]"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="bg-[#000071] hover:bg-[#000056] disabled:opacity-60 text-white font-[700] text-[15px] w-full h-[46px] rounded-[4px] cursor-pointer"
          >
            {loading ? "Đang đăng nhập..." : "Đăng nhập quản trị"}
          </button>
        </form>

        <div className="mt-[20px] text-center">
          <Link href="/" className="text-[14px] text-[#0088FF] hover:underline">
            ← Về trang chủ 28.ITJobs
          </Link>
        </div>
      </div>
    </div>
  );
}
