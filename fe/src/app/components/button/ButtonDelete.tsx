/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { useState } from "react";
import { toast } from "sonner";

export const ButtonDelete = (props: {
  api: string;
  item: any;
  onDeleteSuccess: (id: string) => void;
  label?: string;
  confirmMessage?: string;
}) => {
  const { api, item, onDeleteSuccess, label = "Xóa", confirmMessage } = props;
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    const msg = confirmMessage || ("Bạn có chắc muốn xóa: " + (item.title || item.jobTitle || item.name || "bản ghi này") + "?");
    if (!window.confirm(msg)) return;

    setLoading(true);
    try {
      const res = await fetch(api, {
        method: "DELETE",
        credentials: "include",
      });
      const data = await res.json();
      if (data.code === "error") {
        toast.error(data.message);
      } else if (data.code === "success") {
        toast.success(data.message);
        onDeleteSuccess(item.id);
      }
    } catch {
      toast.error("Lỗi kết nối máy chủ!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      disabled={loading}
      className="bg-[#FF0000] hover:bg-[#cc0000] disabled:opacity-60 rounded-[4px] font-[400] text-[14px] text-white inline-block py-[8px] px-[20px] cursor-pointer"
      onClick={handleDelete}
    >
      {loading ? "Đang xóa..." : label}
    </button>
  );
};
