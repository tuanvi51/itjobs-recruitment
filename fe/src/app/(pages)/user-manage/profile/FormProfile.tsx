/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @next/next/no-img-element */
"use client";
import { useAuth } from "@/hooks/useAuth";
import { useEffect, useState } from "react";
import { FilePond, registerPlugin } from "react-filepond";
import "filepond/dist/filepond.min.css";
import FilePondPluginFileValidateType from "filepond-plugin-file-validate-type";
import FilePondPluginImagePreview from "filepond-plugin-image-preview";
import "filepond-plugin-image-preview/dist/filepond-plugin-image-preview.css";
import { toast } from "sonner";

registerPlugin(FilePondPluginFileValidateType, FilePondPluginImagePreview);

export const FormProfile = () => {
  const { infoUser, isLoading, refreshAuth } = useAuth();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [currentAvatar, setCurrentAvatar] = useState("");
  const [removeAvatar, setRemoveAvatar] = useState(false);
  const [avatars, setAvatars] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (infoUser) {
      setFullName(infoUser.fullName || "");
      setEmail(infoUser.email || "");
      setPhone(infoUser.phone || "");
      setCurrentAvatar(infoUser.avatar || "");
      setRemoveAvatar(false);
      setAvatars([]);
    }
  }, [infoUser]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 3 || fullName.trim().length > 50) {
      toast.error("Họ tên phải từ 3 đến 50 ký tự!");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      toast.error("Email không đúng định dạng!");
      return;
    }
    if (phone.trim() && !/^(0[35789]|(\+?84)[35789])[0-9]{8}$/.test(phone.trim())) {
      toast.error("Số điện thoại không đúng định dạng!");
      return;
    }

    const formData = new FormData();
    formData.append("fullName", fullName.trim());
    formData.append("email", email.trim());
    formData.append("phone", phone.trim());

    if (avatars.length > 0 && avatars[0]?.file instanceof File) {
      formData.append("avatar", avatars[0].file);
    } else if (removeAvatar) {
      formData.append("avatar", "");
    }

    setLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/user/profile`, {
        method: "PATCH",
        body: formData,
        credentials: "include",
      });
      const data = await res.json();
      if (data.code === "error") {
        toast.error(data.message);
      } else if (data.code === "success") {
        toast.success(data.message);
        await refreshAuth();
      }
    } catch {
      toast.error("Cập nhật thông tin thất bại!");
    } finally {
      setLoading(false);
    }
  };

  if (isLoading) {
    return <div className="text-[14px] text-[#666]">Đang tải thông tin...</div>;
  }

  if (!infoUser) {
    return <div className="text-[14px] text-[#FF0000]">Không thể tải thông tin tài khoản.</div>;
  }

  return (
    <form onSubmit={handleSubmit} className="grid sm:grid-cols-2 grid-cols-1 gap-x-[20px] gap-y-[15px]">
      <div className="sm:col-span-2">
        <label htmlFor="fullName" className="block font-[500] text-[14px] text-black mb-[5px]">
          Họ tên *
        </label>
        <input
          type="text"
          name="fullName"
          id="fullName"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          className="w-[100%] h-[46px] border border-[#DEDEDE] rounded-[4px] py-[14px] px-[20px] font-[500] text-[14px] text-black"
        />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="avatar" className="block font-[500] text-[14px] text-black mb-[5px]">
          Avatar
        </label>
        {currentAvatar && !removeAvatar && avatars.length === 0 && (
          <div className="flex items-center gap-[12px] mb-[10px]">
            <img
              src={currentAvatar}
              alt={fullName}
              className="w-[72px] h-[72px] rounded-full object-cover border border-[#DEDEDE]"
            />
            <button
              type="button"
              onClick={() => setRemoveAvatar(true)}
              className="text-[13px] text-[#FF0000] hover:underline cursor-pointer"
            >
              Xóa avatar hiện tại
            </button>
          </div>
        )}
        <FilePond
          name="avatar"
          allowMultiple={false}
          allowRemove={true}
          labelIdle={currentAvatar && !removeAvatar ? "Chọn ảnh mới để thay avatar" : "+ Tải lên avatar"}
          acceptedFileTypes={["image/jpeg", "image/png", "image/webp", "image/gif"]}
          files={avatars}
          onupdatefiles={(files) => {
            setAvatars(files);
            if (files.length > 0) setRemoveAvatar(false);
          }}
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
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-[100%] h-[46px] border border-[#DEDEDE] rounded-[4px] py-[14px] px-[20px] font-[500] text-[14px] text-black"
        />
      </div>
      <div>
        <label htmlFor="phone" className="block font-[500] text-[14px] text-black mb-[5px]">
          Số điện thoại
        </label>
        <input
          type="text"
          name="phone"
          id="phone"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="w-[100%] h-[46px] border border-[#DEDEDE] rounded-[4px] py-[14px] px-[20px] font-[500] text-[14px] text-black"
        />
      </div>
      <div className="sm:col-span-2">
        <button
          type="submit"
          disabled={loading}
          className="bg-[#0088FF] hover:bg-[#0070d6] disabled:opacity-60 rounded-[4px] h-[48px] px-[24px] font-[700] text-[16px] text-white cursor-pointer"
        >
          {loading ? "Đang cập nhật..." : "Cập nhật"}
        </button>
      </div>
    </form>
  );
};
