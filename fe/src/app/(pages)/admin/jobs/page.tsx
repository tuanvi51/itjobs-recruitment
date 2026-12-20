/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { AdminShell } from "@/app/components/admin/AdminShell";
import { ButtonDelete } from "@/app/components/button/ButtonDelete";
import { positionList, workingFormList } from "@/config/variable";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function AdminJobsPage() {
  const [jobList, setJobList] = useState<any[]>([]);
  const [keyword, setKeyword] = useState("");
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");

  const fetchList = (kw = keyword) => {
    const params = new URLSearchParams();
    if (kw.trim()) params.set("keyword", kw.trim());
    setLoading(true);
    setFetchError("");
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/job/list?${params.toString()}`, {
      credentials: "include",
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.code === "success") {
          setJobList(data.jobList || []);
        } else {
          setFetchError(data.message || "Không thể tải danh sách việc làm.");
        }
      })
      .catch(() => {
        setFetchError("Lỗi kết nối máy chủ!");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchList("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <AdminShell>
      <h1 className="text-[26px] font-[700] text-[#121212] mb-[20px]">Quản lý Việc làm</h1>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          fetchList();
        }}
        className="flex flex-wrap gap-[10px] mb-[20px]"
      >
        <input
          type="text"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="Tìm tiêu đề công việc..."
          className="border border-[#DEDEDE] rounded-[6px] h-[40px] px-[14px] text-[14px] bg-white"
        />
        <button
          type="submit"
          className="bg-[#0088FF] text-white rounded-[6px] h-[40px] px-[16px] text-[14px] cursor-pointer"
        >
          Tìm kiếm
        </button>
      </form>

      <div className="bg-white border border-[#DEDEDE] rounded-[8px] overflow-x-auto">
        {loading ? (
          <div className="p-[24px] text-[#666]">Đang tải...</div>
        ) : fetchError ? (
          <div className="p-[24px] text-[#FF0000]">{fetchError}</div>
        ) : jobList.length === 0 ? (
          <div className="p-[24px] text-[#666]">Không có tin tuyển dụng nào.</div>
        ) : (
          <table className="w-full text-left border-collapse text-[14px]">
            <thead>
              <tr className="border-b border-[#eee] bg-[#FAFAFA]">
                <th className="p-[14px]">Tiêu đề</th>
                <th className="p-[14px]">Công ty</th>
                <th className="p-[14px]">Mức lương</th>
                <th className="p-[14px]">Cấp bậc / Hình thức</th>
                <th className="p-[14px]">Lượt xem</th>
                <th className="p-[14px]">Hành động</th>
              </tr>
            </thead>
            <tbody>
              {jobList.map((j) => {
                const pos = positionList.find((p) => p.value === j.position)?.label || j.position;
                const work = workingFormList.find((w) => w.value === j.workingForm)?.label || j.workingForm;
                return (
                  <tr key={j.id} className="border-b border-[#f0f0f0]">
                    <td className="p-[14px] font-[600]">
                      <Link href={`/job/detail/${j.id}`} target="_blank" className="hover:text-[#0088FF]">
                        {j.title}
                      </Link>
                    </td>
                    <td className="p-[14px]">{j.companyName}</td>
                    <td className="p-[14px] text-[#0088FF] font-[600]">
                      {(j.salaryMin || 0).toLocaleString("vi-VN")}$ - {(j.salaryMax || 0).toLocaleString("vi-VN")}$
                    </td>
                    <td className="p-[14px]">{pos} • {work}</td>
                    <td className="p-[14px]">{j.views || 0}</td>
                    <td className="p-[14px]">
                      <ButtonDelete
                        api={`${process.env.NEXT_PUBLIC_API_URL}/admin/job/delete/${j.id}`}
                        item={j}
                        label="Ẩn / Xóa"
                        onDeleteSuccess={(id) => setJobList((prev) => prev.filter((item) => item.id !== id))}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </AdminShell>
  );
}
