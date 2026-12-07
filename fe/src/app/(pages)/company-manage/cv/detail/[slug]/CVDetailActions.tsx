"use client";
import { cvStatusList } from "@/config/variable";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

export const CVDetailActions = (props: {
  cvId: string;
  initialStatus: string;
}) => {
  const { cvId, initialStatus } = props;
  const router = useRouter();
  const [status, setStatus] = useState(initialStatus);
  const [loading, setLoading] = useState(false);

  const statusInfo = cvStatusList.find((s) => s.value === status);

  const handleChangeStatus = async (action: string) => {
    setLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/company/cv/change-status`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: cvId, action }),
      });
      const data = await res.json();
      if (data.code === "success") {
        setStatus(action);
        toast.success(data.message);
      } else {
        toast.error(data.message);
      }
    } catch {
      toast.error("Cập nhật trạng thái thất bại!");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Bạn có chắc muốn xóa CV này?")) return;
    setLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/company/cv/delete/${cvId}`, {
        method: "DELETE",
        credentials: "include",
      });
      const data = await res.json();
      if (data.code === "success") {
        toast.success(data.message);
        router.push("/company-manage/cv/list");
      } else {
        toast.error(data.message);
      }
    } catch {
      toast.error("Xóa CV thất bại!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-[16px] pt-[16px] border-t border-[#eee] flex flex-wrap items-center justify-between gap-[12px]">
      <div className="text-[15px]">
        Trạng thái:{" "}
        <span className="font-[700]" style={{ color: statusInfo?.color || "#121212" }}>
          {statusInfo?.label || status}
        </span>
      </div>
      <div className="flex flex-wrap gap-[10px]">
        {status !== "approved" && (
          <button
            type="button"
            disabled={loading}
            onClick={() => handleChangeStatus("approved")}
            className="bg-[#47BE02] hover:bg-[#3ca102] disabled:opacity-60 text-white text-[14px] font-[500] py-[8px] px-[16px] rounded-[4px] cursor-pointer"
          >
            Duyệt CV
          </button>
        )}
        {status !== "rejected" && (
          <button
            type="button"
            disabled={loading}
            onClick={() => handleChangeStatus("rejected")}
            className="bg-[#FF5100] hover:bg-[#e04800] disabled:opacity-60 text-white text-[14px] font-[500] py-[8px] px-[16px] rounded-[4px] cursor-pointer"
          >
            Từ chối
          </button>
        )}
        <button
          type="button"
          disabled={loading}
          onClick={handleDelete}
          className="bg-[#FF0000] hover:bg-[#cc0000] disabled:opacity-60 text-white text-[14px] font-[500] py-[8px] px-[16px] rounded-[4px] cursor-pointer"
        >
          Xóa CV
        </button>
      </div>
    </div>
  );
};
