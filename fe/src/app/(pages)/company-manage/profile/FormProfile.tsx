/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @next/next/no-img-element */
"use client";
import { useAuth } from "@/hooks/useAuth";
import { useEffect, useRef, useState } from "react";
import { FilePond, registerPlugin } from "react-filepond";
import "filepond/dist/filepond.min.css";
import FilePondPluginFileValidateType from "filepond-plugin-file-validate-type";
import FilePondPluginImagePreview from "filepond-plugin-image-preview";
import "filepond-plugin-image-preview/dist/filepond-plugin-image-preview.css";
import { toast } from "sonner";
import { EditorMCE } from "@/app/components/editor/EditorMCE";

registerPlugin(FilePondPluginFileValidateType, FilePondPluginImagePreview);

export const FormProfile = () => {
  const { infoCompany, isLoading, refreshAuth } = useAuth();
  const [companyName, setCompanyName] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [companyModel, setCompanyModel] = useState("");
  const [companyEmployees, setCompanyEmployees] = useState("");
  const [workingTime, setWorkingTime] = useState("");
  const [workOvertime, setWorkOvertime] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [currentLogo, setCurrentLogo] = useState("");
  const [removeLogo, setRemoveLogo] = useState(false);
  const [logos, setLogos] = useState<any[]>([]);
  const [cityList, setCityList] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const editorRef = useRef<any>(null);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/city/list`)
      .then((res) => res.json())
      .then((data) => {
        if (data.code === "success") {
          setCityList(data.cityList || []);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (infoCompany) {
      setCompanyName(infoCompany.companyName || "");
      setCity(infoCompany.city || "");
      setAddress(infoCompany.address || "");
      setCompanyModel(infoCompany.companyModel || "");
      setCompanyEmployees(infoCompany.companyEmployees || "");
      setWorkingTime(infoCompany.workingTime || "");
      setWorkOvertime(infoCompany.workOvertime || "");
      setEmail(infoCompany.email || "");
      setPhone(infoCompany.phone || "");
      setCurrentLogo(infoCompany.logo || "");
      setRemoveLogo(false);
      setLogos([]);
    }
  }, [infoCompany]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim()) {
      toast.error("Vui lòng nhập tên công ty!");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      toast.error("Email không đúng định dạng!");
      return;
    }
    if (phone.trim() && !/^((0|\+?84)[35789][0-9]{8}|(0|\+?84)2[0-9]{9})$/.test(phone.trim())) {
      toast.error("Số điện thoại không đúng định dạng!");
      return;
    }

    const description = editorRef.current ? editorRef.current.getContent() : (infoCompany?.description || "");

    const formData = new FormData();
    formData.append("companyName", companyName.trim());
    formData.append("city", city);
    formData.append("address", address.trim());
    formData.append("companyModel", companyModel.trim());
    formData.append("companyEmployees", companyEmployees.trim());
    formData.append("workingTime", workingTime.trim());
    formData.append("workOvertime", workOvertime.trim());
    formData.append("email", email.trim());
    formData.append("phone", phone.trim());
    formData.append("description", description);

    if (logos.length > 0 && logos[0]?.file instanceof File) {
      formData.append("logo", logos[0].file);
    } else if (removeLogo) {
      formData.append("logo", "");
    }

    setLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/company/profile`, {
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
      toast.error("Cập nhật thông tin công ty thất bại!");
    } finally {
      setLoading(false);
    }
  };

  if (isLoading) {
    return <div className="text-[14px] text-[#666]">Đang tải thông tin công ty...</div>;
  }

  if (!infoCompany) {
    return <div className="text-[14px] text-[#FF0000]">Không thể tải thông tin công ty.</div>;
  }

  return (
    <form onSubmit={handleSubmit} className="grid sm:grid-cols-2 grid-cols-1 gap-x-[20px] gap-y-[15px]">
      <div className="sm:col-span-2">
        <label htmlFor="companyName" className="block font-[500] text-[14px] text-black mb-[5px]">
          Tên công ty *
        </label>
        <input
          type="text"
          id="companyName"
          value={companyName}
          onChange={(e) => setCompanyName(e.target.value)}
          className="w-[100%] h-[46px] border border-[#DEDEDE] rounded-[4px] py-[14px] px-[20px] font-[500] text-[14px] text-black"
        />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="logo" className="block font-[500] text-[14px] text-black mb-[5px]">
          Logo
        </label>
        {currentLogo && !removeLogo && logos.length === 0 && (
          <div className="flex items-center gap-[12px] mb-[10px]">
            <img
              src={currentLogo}
              alt={companyName}
              className="w-[80px] h-[80px] rounded-[6px] object-contain border border-[#DEDEDE] p-[4px] bg-white"
            />
            <button
              type="button"
              onClick={() => setRemoveLogo(true)}
              className="text-[13px] text-[#FF0000] hover:underline cursor-pointer"
            >
              Xóa logo hiện tại
            </button>
          </div>
        )}
        <FilePond
          name="logo"
          allowMultiple={false}
          allowRemove={true}
          labelIdle={currentLogo && !removeLogo ? "Chọn ảnh mới để thay logo" : "+ Tải lên logo"}
          acceptedFileTypes={["image/jpeg", "image/png", "image/webp", "image/gif"]}
          files={logos}
          onupdatefiles={(files) => {
            setLogos(files);
            if (files.length > 0) setRemoveLogo(false);
          }}
        />
      </div>
      <div>
        <label htmlFor="city" className="block font-[500] text-[14px] text-black mb-[5px]">
          Thành phố
        </label>
        <select
          id="city"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="w-[100%] h-[46px] border border-[#DEDEDE] rounded-[4px] py-[10px] px-[20px] font-[500] text-[14px] text-black bg-white"
        >
          <option value="">-- Chọn thành phố --</option>
          {cityList.map((item) => (
            <option value={item._id} key={item._id}>
              {item.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="address" className="block font-[500] text-[14px] text-black mb-[5px]">
          Địa chỉ
        </label>
        <input
          type="text"
          id="address"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          className="w-[100%] h-[46px] border border-[#DEDEDE] rounded-[4px] py-[14px] px-[20px] font-[500] text-[14px] text-black"
        />
      </div>
      <div>
        <label htmlFor="companyModel" className="block font-[500] text-[14px] text-black mb-[5px]">
          Mô hình công ty
        </label>
        <input
          type="text"
          id="companyModel"
          value={companyModel}
          onChange={(e) => setCompanyModel(e.target.value)}
          placeholder="VD: Sản phẩm, Outsourcing..."
          className="w-[100%] h-[46px] border border-[#DEDEDE] rounded-[4px] py-[14px] px-[20px] font-[500] text-[14px] text-black"
        />
      </div>
      <div>
        <label htmlFor="companyEmployees" className="block font-[500] text-[14px] text-black mb-[5px]">
          Quy mô công ty
        </label>
        <input
          type="text"
          id="companyEmployees"
          value={companyEmployees}
          onChange={(e) => setCompanyEmployees(e.target.value)}
          placeholder="VD: 100 - 500 nhân viên"
          className="w-[100%] h-[46px] border border-[#DEDEDE] rounded-[4px] py-[14px] px-[20px] font-[500] text-[14px] text-black"
        />
      </div>
      <div>
        <label htmlFor="workingTime" className="block font-[500] text-[14px] text-black mb-[5px]">
          Thời gian làm việc
        </label>
        <input
          type="text"
          id="workingTime"
          value={workingTime}
          onChange={(e) => setWorkingTime(e.target.value)}
          placeholder="VD: Thứ 2 - Thứ 6"
          className="w-[100%] h-[46px] border border-[#DEDEDE] rounded-[4px] py-[14px] px-[20px] font-[500] text-[14px] text-black"
        />
      </div>
      <div>
        <label htmlFor="workOvertime" className="block font-[500] text-[14px] text-black mb-[5px]">
          Làm việc ngoài giờ
        </label>
        <input
          type="text"
          id="workOvertime"
          value={workOvertime}
          onChange={(e) => setWorkOvertime(e.target.value)}
          placeholder="VD: Không có OT"
          className="w-[100%] h-[46px] border border-[#DEDEDE] rounded-[4px] py-[14px] px-[20px] font-[500] text-[14px] text-black"
        />
      </div>
      <div>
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
      <div>
        <label htmlFor="phone" className="block font-[500] text-[14px] text-black mb-[5px]">
          Số điện thoại
        </label>
        <input
          type="text"
          id="phone"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="w-[100%] h-[46px] border border-[#DEDEDE] rounded-[4px] py-[14px] px-[20px] font-[500] text-[14px] text-black"
        />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="description" className="block font-[500] text-[14px] text-black mb-[5px]">
          Mô tả chi tiết
        </label>
        <EditorMCE editorRef={editorRef} value={infoCompany.description || ""} id="description" />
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
