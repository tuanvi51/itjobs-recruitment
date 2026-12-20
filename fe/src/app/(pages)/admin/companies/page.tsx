/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { AdminShell } from "@/app/components/admin/AdminShell";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export default function AdminCompaniesPage() {
  const [companyList, setCompanyList] = useState<any[]>([]);
  const [keyword, setKeyword] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");

  const fetchList = (kw = keyword, st = statusFilter) => {
    const params = new URLSearchParams();
    if (kw.trim()) params.set("keyword", kw.trim());
    if (st) params.set("status", st);
    setLoading(true);
    setFetchError("");
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/company/list?${params.toString()}`, {
      credentials: "include",
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.code === "success") {
          setCompanyList(data.companyList || []);
        } else {
          setFetchError(data.message || "Không thể tải danh sách công ty.");
        }
      })
      .catch(() => {
        setFetchError("Lỗi kết nối máy chủ!");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchList("", "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleToggleStatus = async (id: string, currentStatus: string) => {
    const nextStatus = currentStatus === "inactive" ? "active" : "inactive";
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/company/change-status/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
        credentials: "include",
      });
      const data = await res.json();
      if (data.code === "success") {
        toast.success(data.message);
        setCompanyList((prev) =>
          prev.map((c) => (c.id === id ? { ...c, status: nextStatus } : c))
        );
      } else {
        toast.error(data.message);
      }
    } catch {
      toast.error("Cập nhật thất bại!");
    }
  };

  return (
    <AdminShell>
      <h1 className="text-[26px] font-[700] text-[#121212] mb-[20px]">Quản lý Công ty</h1>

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
          placeholder="Tìm tên công ty hoặc email..."
          className="border border-[#DEDEDE] rounded-[6px] h-[40px] px-[14px] text-[14px] bg-white"
        />
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            fetchList(keyword, e.target.value);
          }}
          className="border border-[#DEDEDE] rounded-[6px] h-[40px] px-[12px] text-[14px] bg-white"
        >
          <option value="">Tất cả trạng thái</option>
          <option value="active">Hoạt động</option>
          <option value="inactive">Đã khóa</option>
        </select>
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
        ) : companyList.length === 0 ? (
          <div className="p-[24px] text-[#666]">Không có công ty nào phù hợp.</div>
        ) : (
          <table className="w-full text-left border-collapse text-[14px]">
            <thead>
              <tr className="border-b border-[#eee] bg-[#FAFAFA]">
                <th className="p-[14px]">Công ty</th>
                <th className="p-[14px]">Email / SĐT</th>
                <th className="p-[14px]">Thành phố</th>
                <th className="p-[14px]">Số việc làm</th>
                <th className="p-[14px]">Trạng thái</th>
                <th className="p-[14px]">Hành động</th>
              </tr>
            </thead>
            <tbody>
              {companyList.map((c) => (
                <tr key={c.id} className="border-b border-[#f0f0f0]">
                  <td className="p-[14px] font-[600]">{c.companyName}</td>
                  <td className="p-[14px]">
                    <div>{c.email}</div>
                    <div className="text-[12px] text-[#666]">{c.phone}</div>
                  </td>
                  <td className="p-[14px]">{c.cityName || "—"}</td>
                  <td className="p-[14px]">{c.totalJob}</td>
                  <td className="p-[14px]">
                    <span
                      className={
                        "text-[12px] font-[600] px-[10px] py-[4px] rounded " +
                        (c.status === "inactive" ? "bg-[#FFE5E5] text-[#FF0000]" : "bg-[#E6F9E0] text-[#2D8A00]")
                      }
                    >
                      {c.status === "inactive" ? "Đã khóa" : "Hoạt động"}
                    </span>
                  </td>
                  <td className="p-[14px]">
                    <button
                      type="button"
                      onClick={() => handleToggleStatus(c.id, c.status)}
                      className={
                        "text-[13px] font-[500] px-[12px] py-[6px] rounded text-white cursor-pointer " +
                        (c.status === "inactive" ? "bg-[#47BE02]" : "bg-[#FF5100]")
                      }
                    >
                      {c.status === "inactive" ? "Mở khóa" : "Khóa"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </AdminShell>
  );
}
