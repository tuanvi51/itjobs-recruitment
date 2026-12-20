/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @next/next/no-img-element */
"use client";
import { ButtonDelete } from "@/app/components/button/ButtonDelete";
import { cvStatusList, positionList, workingFormList } from "@/config/variable";
import Link from "next/link";
import { useEffect, useState } from "react";
import { FaBriefcase, FaCircleCheck, FaEnvelope, FaEye, FaPhone, FaUserTie } from "react-icons/fa6";
import { toast } from "sonner";

export const CVItem = (props: {
  item: any;
  onDeleteSuccess: (id: string) => void;
  onStatusUpdated?: () => void;
}) => {
  const { item, onDeleteSuccess, onStatusUpdated } = props;
  const statusDefault = cvStatusList.find((itemStatus) => itemStatus.value === item.status);
  const [status, setStatus] = useState(statusDefault);
  const [viewed, setViewed] = useState(Boolean(item.viewed));
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    setStatus(cvStatusList.find((itemStatus) => itemStatus.value === item.status));
    setViewed(Boolean(item.viewed));
  }, [item.status, item.viewed]);

  const positionLabel = positionList.find((p) => p.value === item.jobPosition)?.label || item.jobPosition;
  const workingFormLabel = workingFormList.find((w) => w.value === item.jobWorkingForm)?.label || item.jobWorkingForm;

  const handleChangeStatus = async (action: string) => {
    setUpdating(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/company/cv/change-status`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, id: item.id }),
      });
      const data = await res.json();
      if (data.code === "success") {
        const newStatus = cvStatusList.find((itemStatus) => itemStatus.value === action);
        setStatus(newStatus);
        setViewed(action !== "initial");
        toast.success(data.message);
        if (onStatusUpdated) onStatusUpdated();
      } else {
        toast.error(data.message);
      }
    } catch {
      toast.error("Cập nhật trạng thái thất bại!");
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div
      className="border border-[#DEDEDE] rounded-[8px] flex flex-col relative truncate"
      style={{ background: "linear-gradient(180deg, #F6F6F6 2.38%, #FFFFFF 70.43%)" }}
    >
      <img
        src="/assets/images/card-bg.svg"
        alt=""
        className="absolute top-[0px] left-[0px] w-[100%] h-auto"
      />
      <h3 className="mt-[20px] mx-[16px] font-[700] text-[18px] text-[#121212] text-center flex-1 whitespace-normal line-clamp-2 relative">
        {item.jobTitle}
      </h3>
      <div className="mt-[12px] text-center font-[400] text-[14px] text-black">
        Ứng viên: <span className="font-[700]">{item.fullName}</span>
      </div>
      <div className="mt-[6px] flex justify-center items-center gap-[8px] font-[400] text-[14px] text-[#121212]">
        <FaEnvelope /> {item.email}
      </div>
      <div className="mt-[6px] flex justify-center items-center gap-[8px] font-[400] text-[14px] text-[#121212]">
        <FaPhone /> {item.phone}
      </div>
      <div className="mt-[12px] text-center font-[600] text-[16px] text-[#0088FF]">
        {(item.jobSalaryMin || 0).toLocaleString("vi-VN")}$ - {(item.jobSalaryMax || 0).toLocaleString("vi-VN")}$
      </div>
      <div className="mt-[6px] flex justify-center items-center gap-[8px] font-[400] text-[14px] text-[#121212]">
        <FaUserTie className="text-[16px]" /> {positionLabel}
      </div>
      <div className="mt-[6px] flex justify-center items-center gap-[8px] font-[400] text-[14px] text-[#121212]">
        <FaBriefcase className="text-[16px]" /> {workingFormLabel}
      </div>
      <div
        className={
          "mt-[6px] flex justify-center items-center gap-[8px] font-[400] text-[14px] " +
          (viewed ? "text-[#121212]" : "text-[#FF0000]")
        }
      >
        <FaEye className="text-[16px]" /> {viewed ? "Đã xem" : "Chưa xem"}
      </div>
      <div
        className="mt-[6px] flex justify-center items-center gap-[8px] font-[500] text-[14px]"
        style={{ color: status?.color || "#121212" }}
      >
        <FaCircleCheck className="text-[16px]" /> {status?.label || item.status}
      </div>
      <div className="flex flex-wrap items-center justify-center gap-[8px] mt-[12px] mb-[20px] mx-[10px]">
        <Link
          href={`/company-manage/cv/detail/${item.id}`}
          prefetch={false}
          className="bg-[#0088FF] hover:bg-[#0070d6] rounded-[4px] font-[400] text-[14px] text-white inline-block py-[8px] px-[16px]"
        >
          Xem
        </Link>
        {status?.value !== "approved" && (
          <button
            type="button"
            disabled={updating}
            onClick={() => handleChangeStatus("approved")}
            className="bg-[#9FDB7C] hover:bg-[#8cd064] disabled:opacity-60 rounded-[4px] font-[400] text-[14px] text-black inline-block py-[8px] px-[16px] cursor-pointer"
          >
            Duyệt
          </button>
        )}
        {status?.value !== "rejected" && (
          <button
            type="button"
            disabled={updating}
            onClick={() => handleChangeStatus("rejected")}
            className="bg-[#FF5100] hover:bg-[#e04800] disabled:opacity-60 rounded-[4px] font-[400] text-[14px] text-white inline-block py-[8px] px-[16px] cursor-pointer"
          >
            Từ chối
          </button>
        )}
        <ButtonDelete
          api={`${process.env.NEXT_PUBLIC_API_URL}/company/cv/delete/${item.id}`}
          item={item}
          onDeleteSuccess={onDeleteSuccess}
        />
      </div>
    </div>
  );
};
