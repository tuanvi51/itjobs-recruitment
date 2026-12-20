"use client";
import { useAuth } from "@/hooks/useAuth";
import { FaHeart, FaRegHeart } from "react-icons/fa6";

export const SaveJobButton = (props: { jobId: string }) => {
  const { jobId } = props;
  const { savedJobIds, toggleSavedJob, accountType } = useAuth();

  if (accountType === "company" || accountType === "admin") return null;

  const isSaved = savedJobIds.includes(jobId);

  return (
    <button
      type="button"
      onClick={() => toggleSavedJob(jobId)}
      className={
        "inline-flex items-center justify-center gap-[8px] rounded-[4px] h-[48px] px-[20px] font-[600] text-[15px] border cursor-pointer " +
        (isSaved
          ? "border-[#FF0000] text-[#FF0000] bg-[#FFF5F5]"
          : "border-[#0088FF] text-[#0088FF] hover:bg-[#F0F7FF]")
      }
    >
      {isSaved ? <FaHeart /> : <FaRegHeart />}
      {isSaved ? "Đã lưu" : "Lưu việc làm"}
    </button>
  );
};
