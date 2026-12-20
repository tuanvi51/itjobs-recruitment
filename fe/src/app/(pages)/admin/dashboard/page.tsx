/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { AdminShell } from "@/app/components/admin/AdminShell";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [recentCompanies, setRecentCompanies] = useState<any[]>([]);
  const [recentJobs, setRecentJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");

  useEffect(() => {
    setFetchError("");
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/dashboard`, {
      credentials: "include",
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.code === "success") {
          setStats(data.stats);
          setRecentCompanies(data.recentCompanies || []);
          setRecentJobs(data.recentJobs || []);
        } else {
          setFetchError(data.message || "Không thể tải dữ liệu thống kê.");
        }
      })
      .catch(() => {
        setFetchError("Lỗi kết nối máy chủ!");
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <AdminShell>
      <h1 className="text-[26px] font-[700] text-[#121212] mb-[24px]">Tổng quan hệ thống</h1>

      {loading ? (
        <div className="text-[#666]">Đang tải dữ liệu...</div>
      ) : fetchError ? (
        <div className="text-[#FF0000] bg-white border border-[#FFCCCC] rounded-[8px] p-[20px]">{fetchError}</div>
      ) : (
        <>
          <div className="grid xl:grid-cols-3 sm:grid-cols-2 grid-cols-1 gap-[16px] mb-[28px]">
            <div className="bg-white border border-[#DEDEDE] rounded-[8px] p-[20px]">
              <div className="text-[14px] text-[#666]">Tổng ứng viên</div>
              <div className="text-[30px] font-[800] text-[#0088FF] mt-[4px]">{stats?.totalUsers || 0}</div>
            </div>
            <div className="bg-white border border-[#DEDEDE] rounded-[8px] p-[20px]">
              <div className="text-[14px] text-[#666]">Tổng công ty</div>
              <div className="text-[30px] font-[800] text-[#000071] mt-[4px]">{stats?.totalCompanies || 0}</div>
              <div className="text-[12px] text-[#47BE02] mt-[2px]">Đang hoạt động: {stats?.activeCompanies || 0}</div>
            </div>
            <div className="bg-white border border-[#DEDEDE] rounded-[8px] p-[20px]">
              <div className="text-[14px] text-[#666]">Tổng tin tuyển dụng</div>
              <div className="text-[30px] font-[800] text-[#47BE02] mt-[4px]">{stats?.totalJobs || 0}</div>
            </div>
            <div className="bg-white border border-[#DEDEDE] rounded-[8px] p-[20px]">
              <div className="text-[14px] text-[#666]">Tổng CV đã nộp</div>
              <div className="text-[30px] font-[800] text-[#FF5100] mt-[4px]">{stats?.totalCVs || 0}</div>
            </div>
            <div className="bg-white border border-[#DEDEDE] rounded-[8px] p-[20px]">
              <div className="text-[14px] text-[#666]">Số tỉnh/thành phố</div>
              <div className="text-[30px] font-[800] text-[#121212] mt-[4px]">{stats?.totalCities || 0}</div>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 grid-cols-1 gap-[20px]">
            <div className="bg-white border border-[#DEDEDE] rounded-[8px] p-[20px]">
              <h2 className="font-[700] text-[18px] mb-[14px]">Công ty mới đăng ký</h2>
              {recentCompanies.length === 0 ? (
                <div className="text-[14px] text-[#666]">Chưa có công ty nào.</div>
              ) : (
                <div className="space-y-[10px]">
                  {recentCompanies.map((c) => (
                    <div key={c.id} className="flex items-center justify-between border-b border-[#f0f0f0] pb-[10px] text-[14px]">
                      <div>
                        <Link href={`/company/detail/${c.id}`} target="_blank" className="font-[600] hover:text-[#0088FF]">
                          {c.companyName}
                        </Link>
                        <div className="text-[12px] text-[#666]">{c.email}</div>
                      </div>
                      <span
                        className={
                          "text-[12px] font-[600] px-[10px] py-[4px] rounded " +
                          (c.status === "inactive" ? "bg-[#FFE5E5] text-[#FF0000]" : "bg-[#E6F9E0] text-[#2D8A00]")
                        }
                      >
                        {c.status === "inactive" ? "Đã khóa" : "Hoạt động"}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white border border-[#DEDEDE] rounded-[8px] p-[20px]">
              <h2 className="font-[700] text-[18px] mb-[14px]">Việc làm mới đăng</h2>
              {recentJobs.length === 0 ? (
                <div className="text-[14px] text-[#666]">Chưa có việc làm nào.</div>
              ) : (
                <div className="space-y-[10px]">
                  {recentJobs.map((j) => (
                    <div key={j.id} className="flex items-center justify-between border-b border-[#f0f0f0] pb-[10px] text-[14px]">
                      <div>
                        <Link href={`/job/detail/${j.id}`} target="_blank" className="font-[600] hover:text-[#0088FF]">
                          {j.title}
                        </Link>
                        <div className="text-[12px] text-[#666]">{j.companyName}</div>
                      </div>
                      <div className="text-[#0088FF] font-[600] text-[13px]">
                        {(j.salaryMin || 0).toLocaleString("vi-VN")}$ - {(j.salaryMax || 0).toLocaleString("vi-VN")}$
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </AdminShell>
  );
}
