/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { cvStatusList } from "@/config/variable";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function CompanyDashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [recentCVs, setRecentCVs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");

  useEffect(() => {
    setFetchError("");
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/company/dashboard`, {
      credentials: "include",
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.code === "success") {
          setStats(data.stats);
          setRecentCVs(data.recentCVs || []);
        } else {
          setFetchError(data.message || "Không thể tải bảng điều khiển.");
        }
      })
      .catch(() => {
        setFetchError("Lỗi kết nối máy chủ!");
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="py-[60px] text-center text-[#666]">Đang tải bảng điều khiển...</div>
    );
  }

  if (fetchError) {
    return (
      <div className="py-[60px] container mx-auto px-[16px]">
        <div className="text-center text-[#FF0000] py-[32px] border border-dashed border-[#FFCCCC] rounded-[8px]">
          {fetchError}
        </div>
      </div>
    );
  }

  return (
    <div className="py-[50px]">
      <div className="container mx-auto px-[16px]">
        <div className="flex flex-wrap items-center justify-between gap-[16px] mb-[24px]">
          <h1 className="font-[700] sm:text-[28px] text-[24px] text-[#121212]">
            Tổng quan tuyển dụng
          </h1>
          <div className="flex flex-wrap gap-[10px]">
            <Link
              href="/company-manage/job/create"
              className="bg-[#0088FF] hover:bg-[#0070d6] text-white font-[600] text-[14px] px-[18px] py-[10px] rounded-[4px]"
            >
              + Đăng tin tuyển dụng
            </Link>
            <Link
              href="/company-manage/cv/list"
              className="border border-[#0088FF] text-[#0088FF] hover:bg-[#f0f7ff] font-[600] text-[14px] px-[18px] py-[10px] rounded-[4px]"
            >
              Quản lý CV
            </Link>
          </div>
        </div>

        {/* Stat cards */}
        <div className="grid lg:grid-cols-4 sm:grid-cols-2 grid-cols-1 gap-[16px] mb-[32px]">
          <div className="border border-[#DEDEDE] rounded-[8px] p-[20px] bg-white">
            <div className="text-[14px] text-[#666]">Tin tuyển dụng đang mở</div>
            <div className="text-[32px] font-[800] text-[#000071] mt-[6px]">{stats?.totalJobs || 0}</div>
            <div className="text-[12px] text-[#888] mt-[4px]">Tổng lượt xem: {stats?.totalViews || 0}</div>
          </div>
          <div className="border border-[#DEDEDE] rounded-[8px] p-[20px] bg-white">
            <div className="text-[14px] text-[#666]">Tổng CV nhận được</div>
            <div className="text-[32px] font-[800] text-[#0088FF] mt-[6px]">{stats?.totalCV || 0}</div>
            <div className="text-[12px] text-[#FF0000] mt-[4px]">Chưa xem: {stats?.unviewedCV || 0}</div>
          </div>
          <div className="border border-[#DEDEDE] rounded-[8px] p-[20px] bg-white">
            <div className="text-[14px] text-[#666]">CV đã duyệt</div>
            <div className="text-[32px] font-[800] text-[#47BE02] mt-[6px]">{stats?.approvedCV || 0}</div>
            <div className="text-[12px] text-[#888] mt-[4px]">Từ chối: {stats?.rejectedCV || 0}</div>
          </div>
          <div className="border border-[#DEDEDE] rounded-[8px] p-[20px] bg-white">
            <div className="text-[14px] text-[#666]">Việc làm trong thùng rác</div>
            <div className="text-[32px] font-[800] text-[#FF5100] mt-[6px]">{stats?.trashJobs || 0}</div>
            <Link href="/company-manage/job/trash" className="text-[12px] text-[#0088FF] hover:underline mt-[4px] inline-block">
              Xem thùng rác →
            </Link>
          </div>
        </div>

        {/* Recent CVs */}
        <div className="border border-[#DEDEDE] rounded-[8px] p-[20px] bg-white">
          <div className="flex items-center justify-between mb-[16px]">
            <h2 className="font-[700] text-[20px] text-[#121212]">CV ứng tuyển mới nhất</h2>
            <Link href="/company-manage/cv/list" className="text-[14px] text-[#0088FF] hover:underline">
              Xem tất cả →
            </Link>
          </div>

          {recentCVs.length === 0 ? (
            <div className="text-center text-[#666] py-[24px]">Chưa có CV ứng tuyển nào.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-[14px]">
                <thead>
                  <tr className="border-b border-[#eee] text-[#666]">
                    <th className="py-[10px] pr-[12px]">Ứng viên</th>
                    <th className="py-[10px] pr-[12px]">Vị trí ứng tuyển</th>
                    <th className="py-[10px] pr-[12px]">Liên hệ</th>
                    <th className="py-[10px] pr-[12px]">Trạng thái</th>
                    <th className="py-[10px]">Hành động</th>
                  </tr>
                </thead>
                <tbody>
                  {recentCVs.map((cv) => {
                    const st = cvStatusList.find((s) => s.value === cv.status);
                    return (
                      <tr key={cv.id} className="border-b border-[#f3f3f3]">
                        <td className="py-[12px] pr-[12px] font-[600]">
                          {cv.fullName}
                          {!cv.viewed && (
                            <span className="ml-[8px] text-[11px] bg-[#FF5100] text-white px-[6px] py-[2px] rounded">
                              Mới
                            </span>
                          )}
                        </td>
                        <td className="py-[12px] pr-[12px]">{cv.jobTitle}</td>
                        <td className="py-[12px] pr-[12px] text-[#555]">
                          <div>{cv.email}</div>
                          <div className="text-[12px]">{cv.phone}</div>
                        </td>
                        <td className="py-[12px] pr-[12px] font-[600]" style={{ color: st?.color || "#121212" }}>
                          {st?.label || cv.status}
                        </td>
                        <td className="py-[12px]">
                          <Link
                            href={`/company-manage/cv/detail/${cv.id}`}
                            prefetch={false}
                            className="bg-[#0088FF] text-white text-[13px] px-[12px] py-[6px] rounded-[4px]"
                          >
                            Xem chi tiết
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
