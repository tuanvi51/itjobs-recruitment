/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import JustValidate from "just-validate";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

export const FormRegister = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const submittingRef = useRef(false);

  useEffect(() => {
    const validator = new JustValidate("#registerForm");

    validator
      .addField("#companyName", [
        { rule: "required", errorMessage: "Vui lòng nhập tên công ty!" },
        { rule: "maxLength", value: 200, errorMessage: "Tên công ty không được vượt quá 200 ký tự!" },
      ])
      .addField("#email", [
        { rule: "required", errorMessage: "Vui lòng nhập email!" },
        { rule: "email", errorMessage: "Email không đúng định dạng!" },
      ])
      .addField("#password", [
        { rule: "required", errorMessage: "Vui lòng nhập mật khẩu!" },
        { validator: (value: string) => value.length >= 8, errorMessage: "Mật khẩu phải chứa ít nhất 8 ký tự!" },
        { validator: (value: string) => /[A-Z]/.test(value), errorMessage: "Mật khẩu phải chứa ít nhất một chữ cái in hoa!" },
        { validator: (value: string) => /[a-z]/.test(value), errorMessage: "Mật khẩu phải chứa ít nhất một chữ cái thường!" },
        { validator: (value: string) => /\d/.test(value), errorMessage: "Mật khẩu phải chứa ít nhất một chữ số!" },
        { validator: (value: string) => /[@$!%*?&]/.test(value), errorMessage: "Mật khẩu phải chứa ít nhất một ký tự đặc biệt!" },
      ])
      .onSuccess(async (event: any) => {
        if (submittingRef.current) return;
        const companyName = event.target.companyName.value;
        const email = event.target.email.value;
        const password = event.target.password.value;

        submittingRef.current = true;
        setLoading(true);
        try {
          const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/company/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ companyName, email, password }),
          });
          const data = await res.json();
          if (data.code === "error") {
            toast.error(data.message);
          } else if (data.code === "success") {
            toast.success(data.message);
            router.push("/company/login");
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
    <form id="registerForm" className="grid grid-cols-1 gap-y-[15px]">
      <div>
        <label htmlFor="companyName" className="block font-[500] text-[14px] text-black mb-[5px]">
          Tên công ty *
        </label>
        <input
          type="text"
          name="companyName"
          id="companyName"
          className="w-[100%] h-[46px] border border-[#DEDEDE] rounded-[4px] py-[14px] px-[20px] font-[500] text-[14px] text-black"
        />
      </div>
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
      <div>
        <button
          disabled={loading}
          className="bg-[#0088FF] hover:bg-[#0070d6] disabled:opacity-60 rounded-[4px] w-[100%] h-[48px] px-[20px] font-[700] text-[16px] text-white cursor-pointer"
        >
          {loading ? "Đang đăng ký..." : "Đăng ký"}
        </button>
      </div>
      <div className="text-center text-[14px] text-[#666] pt-[6px]">
        Đã có tài khoản?{" "}
        <Link href="/company/login" className="text-[#0088FF] font-[600] hover:underline">
          Đăng nhập công ty
        </Link>
      </div>
    </form>
  );
};
