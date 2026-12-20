/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { CardJobItem } from "@/app/components/card/CardJobItem";
import { useAuth } from "@/hooks/useAuth";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function UserSavedJobsPage() {
  const { savedJobIds, syncSavedJobIds } = useAuth();
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");
  const [synced, setSynced] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setFetchError("");
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/user/saved-job/list`, {
      credentials: "include",
    })
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        if (data.code === "success") {
          setJobs(data.jobs || []);
          if (Array.isArray(data.savedJobIds)) {
            syncSavedJobIds(data.savedJobIds);
          }
          setSynced(true);
        } else {
          setFetchError(data.message || "Không thể tải danh sách việc làm đã lưu.");
        }
      })
      .catch(() => {
        if (!cancelled) setFetchError("Lỗi kết nối máy chủ!");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [syncSavedJobIds]);

  const visibleJobs = synced ? jobs.filter((item) => savedJobIds.includes(item.id)) : jobs;

  return (
    <div className="py-[60px]">
      <div className="container mx-auto px-[16px]">
        <h1 className="font-[700] sm:text-[28px] text-[24px] text-[#121212] mb-[24px]">
          Việc làm đã lưu ({visibleJobs.length})
        </h1>
        {loading ? (
          <div className="text-center text-[#666] py-[40px]">Đang tải danh sách...</div>
        ) : fetchError ? (
          <div className="text-center text-[#FF0000] py-[40px] border border-dashed border-[#FFCCCC] rounded-[8px]">
            {fetchError}
          </div>
        ) : visibleJobs.length === 0 ? (
          <div className="text-center text-[#666] py-[40px] border border-dashed border-[#DEDEDE] rounded-[8px]">
            Bạn chưa lưu việc làm nào.{" "}
            <Link href="/search" className="text-[#0088FF] underline">
              Tìm việc làm ngay
            </Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 sm:grid-cols-2 grid-cols-1 gap-[20px]">
            {visibleJobs.map((item) => (
              <CardJobItem key={item.id} item={item} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
