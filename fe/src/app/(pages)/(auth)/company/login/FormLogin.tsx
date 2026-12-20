/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { useAuth } from "@/hooks/useAuth";
import JustValidate from "just-validate";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

export const FormLogin = () => {
  const router = useRouter();
  const { isLogin, accountType } = useAuth();
  const [loading, setLoading] = useState(false);
  const submittingRef = useRef(false);

  useEffect(() => {
    if (isLogin && accountType === "company") {
      router.replace("/company-manage/dashboard");
    }
  }, [isLogin, accountType, router]);

  useEffect(() => {
    const validator = new JustValidate("#loginForm");

    validator
      .addField("#email", [
        { rule: "required", errorMessage: "Vui lòng nhập email!" },
        { rule: "email", errorMessage: "Email không đúng định dạng!" },
      ])
      .addField("#password", [
        { rule: "required", errorMessage: "Vui lòng nhập mật khẩu!" },
      ])
      .onSuccess(async (event: any) => {
        if (submittingRef.current) return;
        const email = event.target.email.value;
        const password = event.target.password.value;

        submittingRef.current = true;
        setLoading(true);
        try {
          const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/company/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password }),
            credentials: "include",
          });
          const data = await res.json();
          if (data.code === "error") {
            toast.error(data.message);
          } else if (data.code === "success") {
            toast.success(data.message);
            window.location.href = "/company-manage/dashboard";
          }
        } catch {
          toast.error("Lỗi kết nối máy chủ!");
        } finally {
          submittingRef.current = false;
          setLoading(false);
        }
      });

    return () => {
      validator.destroy();
    };
  }, [router]);

  return (
    <form id="loginForm" className="grid grid-cols-1 gap-y-[15px]">
      <div>
        <label htmlFor="email" className="block font-[500] text-[14px] text-black mb-[5px]">
          Email *
        </label>
        <input
          type="email"
          name="email"
          id="email"
          className="w-[100%] h-[46px] border border-[#DEDEDE] rounded-[4px] py-[14px] px-[20px] font-[500] text-[14px] text-black"
        />
      </div>
      <div>
        <label htmlFor="password" className="block font-[500] text-[14px] text-black mb-[5px]">
          Mật khẩu *
        </label>
        <input
          type="password"
          name="password"
          id="password"
          className="w-[100%] h-[46px] border border-[#DEDEDE] rounded-[4px] py-[14px] px-[20px] font-[500] text-[14px] text-black"
        />
      </div>
      <div className="flex justify-end">
        <Link href="/company/forgot-password" className="text-[13px] text-[#0088FF] hover:underline">
          Quên mật khẩu?
        </Link>
      </div>
      <div>
        <button
          disabled={loading}
          className="bg-[#0088FF] hover:bg-[#0070d6] disabled:opacity-60 rounded-[4px] w-[100%] h-[48px] px-[20px] font-[700] text-[16px] text-white cursor-pointer"
        >
          {loading ? "Đang đăng nhập..." : "Đăng nhập"}
        </button>
      </div>
      <div className="text-center text-[14px] text-[#666] pt-[6px] space-y-[6px]">
        <div>
          Chưa có tài khoản nhà tuyển dụng?{" "}
          <Link href="/company/register" className="text-[#0088FF] font-[600] hover:underline">
            Đăng ký ngay
          </Link>
        </div>
        <div>
          Bạn là Ứng viên?{" "}
          <Link href="/user/login" className="text-[#000071] font-[600] hover:underline">
            Đăng nhập ứng viên
          </Link>
        </div>
      </div>
    </form>
  );
};
