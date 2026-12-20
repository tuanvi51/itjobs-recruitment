/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { AdminShell } from "@/app/components/admin/AdminShell";
import { ButtonDelete } from "@/app/components/button/ButtonDelete";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export default function AdminCitiesPage() {
  const [cityList, setCityList] = useState<any[]>([]);
  const [newCity, setNewCity] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [fetchError, setFetchError] = useState("");

  const fetchList = () => {
    setLoading(true);
    setFetchError("");
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/city/list`, {
      credentials: "include",
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.code === "success") {
          setCityList((data.cityList || []).map((c: any) => ({ ...c, id: c._id })));
        } else {
          setFetchError(data.message || "Không thể tải danh sách thành phố.");
        }
      })
      .catch(() => {
        setFetchError("Lỗi kết nối máy chủ!");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchList();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (!newCity.trim()) {
      toast.error("Vui lòng nhập tên thành phố!");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/city/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newCity.trim() }),
        credentials: "include",
      });
      const data = await res.json();
      if (data.code === "success") {
        toast.success(data.message);
        setNewCity("");
        fetchList();
      } else {
        toast.error(data.message);
      }
    } catch {
      toast.error("Thêm thành phố thất bại!");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveEdit = async (id: string) => {
    if (submitting) return;
    if (!editingName.trim()) {
      toast.error("Vui lòng nhập tên thành phố!");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/city/edit/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: editingName.trim() }),
        credentials: "include",
      });
      const data = await res.json();
      if (data.code === "success") {
        toast.success(data.message);
        setEditingId(null);
        fetchList();
      } else {
        toast.error(data.message);
      }
    } catch {
      toast.error("Cập nhật thất bại!");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AdminShell>
      <h1 className="text-[26px] font-[700] text-[#121212] mb-[20px]">Quản lý Thành phố</h1>

      <form onSubmit={handleCreate} className="flex gap-[10px] mb-[20px] max-w-[500px]">
        <input
          type="text"
          value={newCity}
          onChange={(e) => setNewCity(e.target.value)}
          placeholder="Nhập tên tỉnh/thành phố mới..."
          className="border border-[#DEDEDE] rounded-[6px] h-[42px] px-[14px] text-[14px] bg-white flex-1"
        />
        <button
          type="submit"
          disabled={submitting}
          className="bg-[#0088FF] hover:bg-[#0070d6] disabled:opacity-60 text-white font-[600] text-[14px] px-[18px] rounded-[6px] cursor-pointer"
        >
          + Thêm mới
        </button>
      </form>

      <div className="bg-white border border-[#DEDEDE] rounded-[8px] max-w-[700px]">
        {loading ? (
          <div className="p-[24px] text-[#666]">Đang tải...</div>
        ) : fetchError ? (
          <div className="p-[24px] text-[#FF0000]">{fetchError}</div>
        ) : cityList.length === 0 ? (
          <div className="p-[24px] text-[#666]">Chưa có tỉnh/thành phố nào.</div>
        ) : (
          <table className="w-full text-left border-collapse text-[14px]">
            <thead>
              <tr className="border-b border-[#eee] bg-[#FAFAFA]">
                <th className="p-[14px]">Tên thành phố</th>
                <th className="p-[14px] w-[240px]">Hành động</th>
              </tr>
            </thead>
            <tbody>
              {cityList.map((c) => (
                <tr key={c.id} className="border-b border-[#f0f0f0]">
                  <td className="p-[14px] font-[600]">
                    {editingId === c.id ? (
                      <input
                        type="text"
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleSaveEdit(c.id);
                          } else if (e.key === "Escape") {
                            setEditingId(null);
                          }
                        }}
                        className="border border-[#0088FF] rounded px-[10px] py-[4px] w-full"
                      />
                    ) : (
                      c.name
                    )}
                  </td>
                  <td className="p-[14px] flex gap-[8px]">
                    {editingId === c.id ? (
                      <>
                        <button
                          type="button"
                          disabled={submitting}
                          onClick={() => handleSaveEdit(c.id)}
                          className="bg-[#47BE02] disabled:opacity-60 text-white text-[13px] px-[12px] py-[6px] rounded cursor-pointer"
                        >
                          Lưu
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="border border-[#DEDEDE] text-[13px] px-[12px] py-[6px] rounded cursor-pointer"
                        >
                          Hủy
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(c.id);
                            setEditingName(c.name);
                          }}
                          className="bg-[#FFB200] text-black text-[13px] px-[14px] py-[6px] rounded cursor-pointer"
                        >
                          Sửa
                        </button>
                        <ButtonDelete
                          api={`${process.env.NEXT_PUBLIC_API_URL}/admin/city/delete/${c.id}`}
                          item={c}
                          onDeleteSuccess={(id) => setCityList((prev) => prev.filter((item) => item.id !== id))}
                        />
                      </>
                    )}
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
