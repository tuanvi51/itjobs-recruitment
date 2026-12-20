"use client";
import { useAuth } from "@/hooks/useAuth";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

export const FormApply = (props: { jobId: string }) => {
  const { jobId } = props;
  const { infoUser, accountType } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [fileCV, setFileCV] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (infoUser) {
      setFullName((prev) => prev || infoUser.fullName || "");
      setEmail((prev) => prev || infoUser.email || "");
      setPhone((prev) => prev || infoUser.phone || "");
    }
  }, [infoUser]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (fullName.trim().length < 3 || fullName.trim().length > 50) {
      toast.error("Họ tên phải từ 3 đến 50 ký tự!");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      toast.error("Email không đúng định dạng!");
      return;
    }
    if (!/^(0[35789]|(\+?84)[35789])[0-9]{8}$/.test(phone.trim())) {
      toast.error("Số điện thoại không đúng định dạng!");
      return;
    }
    if (!fileCV) {
      toast.error("Vui lòng chọn file CV định dạng PDF!");
      return;
    }
    if (fileCV.type !== "application/pdf") {
      toast.error("File CV phải là định dạng PDF!");
      return;
    }
    if (fileCV.size > 5 * 1024 * 1024) {
      toast.error("Dung lượng file không được vượt quá 5MB!");
      return;
    }

    const formData = new FormData();
    formData.append("jobId", jobId);
    formData.append("fullName", fullName.trim());
    formData.append("email", email.trim());
    formData.append("phone", phone.trim());
    formData.append("fileCV", fileCV);

    setLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/job/apply`, {
        method: "POST",
        body: formData,
        credentials: "include",
      });
      const data = await res.json();
      if (data.code === "error") {
        toast.error(data.message);
      } else if (data.code === "success") {
        toast.success(data.message);
        setFileCV(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
      }
    } catch {
      toast.error("Gửi CV thất bại!");
    } finally {
      setLoading(false);
    }
  };

  if (accountType === "company" || accountType === "admin") {
    return (
      <div className="text-[14px] text-[#666] bg-[#F5F7FA] rounded-[6px] p-[16px]">
        Tính năng nộp CV ứng tuyển chỉ áp dụng cho tài khoản Ứng viên hoặc khách vãng lai.
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="mb-[15px]">
        <label htmlFor="fullName" className="block font-[500] text-[14px] text-black mb-[5px]">
          Họ tên *
        </label>
        <input
          type="text"
          id="fullName"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          className="w-[100%] h-[46px] border border-[#DEDEDE] rounded-[4px] py-[14px] px-[20px] font-[500] text-[14px] text-black"
        />
      </div>
      <div className="mb-[15px]">
        <label htmlFor="email" className="block font-[500] text-[14px] text-black mb-[5px]">
          Email *
        </label>
        <input
          type="email"
          id="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-[100%] h-[46px] border border-[#DEDEDE] rounded-[4px] py-[14px] px-[20px] font-[500] text-[14px] text-black"
        />
      </div>
      <div className="mb-[15px]">
        <label htmlFor="phone" className="block font-[500] text-[14px] text-black mb-[5px]">
          Số điện thoại *
        </label>
        <input
          type="text"
          id="phone"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="w-[100%] h-[46px] border border-[#DEDEDE] rounded-[4px] py-[14px] px-[20px] font-[500] text-[14px] text-black"
        />
      </div>
      <div className="mb-[15px]">
        <label htmlFor="fileCV" className="block font-[500] text-[14px] text-black mb-[5px]">
          File CV dạng PDF * (tối đa 5MB)
        </label>
        <input
          ref={fileInputRef}
          type="file"
          id="fileCV"
          accept="application/pdf"
          onChange={(e) => setFileCV(e.target.files?.[0] || null)}
          className="block w-full text-[14px]"
        />
      </div>
      <button
        type="submit"
        disabled={loading}
        className="w-[100%] h-[48px] rounded-[4px] bg-[#0088FF] hover:bg-[#0070d6] disabled:opacity-60 font-[700] text-[16px] text-white cursor-pointer"
      >
        {loading ? "Đang gửi CV..." : "Gửi CV ứng tuyển"}
      </button>
    </form>
  );
};
