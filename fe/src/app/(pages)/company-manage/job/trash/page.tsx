/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { ButtonDelete } from "@/app/components/button/ButtonDelete";
import { positionList, workingFormList } from "@/config/variable";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export default function CompanyJobTrashPage() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");

  useEffect(() => {
    setFetchError("");
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/company/job/trash`, {
      credentials: "include",
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.code === "success") {
          setJobs(data.jobs || []);
        } else {
          setFetchError(data.message || "Không thể tải thùng rác.");
        }
      })
      .catch(() => {
        setFetchError("Lỗi kết nối máy chủ!");
      })
      .finally(() => setLoading(false));
  }, []);

  const handleRestore = async (id: string) => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/company/job/undo/${id}`, {
        method: "PATCH",
        credentials: "include",
      });
      const data = await res.json();
      if (data.code === "success") {
        toast.success(data.message);
        setJobs((prev) => prev.filter((item) => item.id !== id));
      } else {
        toast.error(data.message);
      }
    } catch {
      toast.error("Khôi phục thất bại!");
    }
  };

  return (
    <div className="py-[60px]">
      <div className="container mx-auto px-[16px]">
        <div className="flex flex-wrap items-center justify-between gap-[16px] mb-[24px]">
          <h1 className="font-[700] sm:text-[28px] text-[24px] text-[#121212]">
            Thùng rác việc làm ({jobs.length})
          </h1>
          <Link
            href="/company-manage/job/list"
            className="text-[#0088FF] hover:underline font-[500] text-[15px]"
          >
            ← Quay lại danh sách công việc
          </Link>
        </div>

        {loading ? (
          <div className="text-center text-[#666] py-[40px]">Đang tải thùng rác...</div>
        ) : fetchError ? (
          <div className="text-center text-[#FF0000] py-[40px] border border-dashed border-[#FFCCCC] rounded-[8px]">
            {fetchError}
          </div>
        ) : jobs.length === 0 ? (
          <div className="text-center text-[#666] py-[40px] border border-dashed border-[#DEDEDE] rounded-[8px]">
            Thùng rác trống.
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 sm:grid-cols-2 grid-cols-1 gap-[20px]">
            {jobs.map((item) => {
              const posLabel = positionList.find((p) => p.value === item.position)?.label || item.position;
              const workLabel = workingFormList.find((w) => w.value === item.workingForm)?.label || item.workingForm;

              return (
                <div key={item.id} className="border border-[#DEDEDE] rounded-[8px] p-[20px] bg-white flex flex-col">
                  <h3 className="font-[700] text-[18px] text-[#121212] mb-[8px]">{item.title}</h3>
                  <div className="text-[14px] text-[#0088FF] font-[600] mb-[6px]">
                    {(item.salaryMin || 0).toLocaleString("vi-VN")}$ - {(item.salaryMax || 0).toLocaleString("vi-VN")}$
                  </div>
                  <div className="text-[13px] text-[#666] mb-[16px]">
                    {posLabel} • {workLabel}
                  </div>
                  <div className="mt-auto flex gap-[10px]">
                    <button
                      type="button"
                      onClick={() => handleRestore(item.id)}
                      className="bg-[#47BE02] hover:bg-[#3ca102] text-white text-[14px] py-[8px] px-[16px] rounded-[4px] cursor-pointer"
                    >
                      Khôi phục
                    </button>
                    <ButtonDelete
                      api={`${process.env.NEXT_PUBLIC_API_URL}/company/job/delete-destroy/${item.id}`}
                      item={item}
                      label="Xóa vĩnh viễn"
                      confirmMessage={`Xóa vĩnh viễn công việc "${item.title}"? Hành động này không thể hoàn tác!`}
                      onDeleteSuccess={(id) => setJobs((prev) => prev.filter((j) => j.id !== id))}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
