/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CVItem } from "./CVItem";
import { cvStatusList } from "@/config/variable";

export const CVList = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const jobIdFromUrl = searchParams.get("jobId") || "";

  const [listCV, setListCV] = useState<any[]>([]);
  const [jobOptions, setJobOptions] = useState<any[]>([]);
  const [jobId, setJobId] = useState(jobIdFromUrl);
  const [keyword, setKeyword] = useState("");
  const [searchKeyword, setSearchKeyword] = useState("");
  const [status, setStatus] = useState("");
  const [viewed, setViewed] = useState("");
  const [page, setPage] = useState(1);
  const [totalPage, setTotalPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    setJobId(jobIdFromUrl);
    setPage(1);
  }, [jobIdFromUrl]);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/company/job/list?limitItems=50`, {
      credentials: "include",
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.code === "success") {
          setJobOptions(data.jobs || []);
        }
      })
      .catch(() => {});
  }, []);

  const triggerRefresh = useCallback(() => {
    setRefreshTick((prev) => prev + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams();
    params.set("page", `${page}`);
    params.set("limitItems", "6");
    if (jobId) params.set("jobId", jobId);
    if (searchKeyword) params.set("keyword", searchKeyword);
    if (status) params.set("status", status);
    if (viewed) params.set("viewed", viewed);

    setLoading(true);
    setFetchError("");
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/company/cv/list?${params.toString()}`, {
      method: "GET",
      credentials: "include",
    })
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        if (data.code === "success") {
          setListCV(data.listCV || []);
          setTotalPage(data.totalPage || 0);
          if (data.currentPage && data.currentPage !== page) {
            setPage(data.currentPage);
          }
        } else {
          setFetchError(data.message || "Không thể tải danh sách CV.");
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
  }, [page, jobId, searchKeyword, status, viewed, refreshTick]);

  const handleDeleteSuccess = () => {
    if (listCV.length <= 1 && page > 1) {
      setPage((prev) => prev - 1);
    } else {
      triggerRefresh();
    }
  };

  const handleJobFilterChange = (nextJobId: string) => {
    setPage(1);
    setJobId(nextJobId);
    router.replace(nextJobId ? `/company-manage/cv/list?jobId=${encodeURIComponent(nextJobId)}` : "/company-manage/cv/list");
  };

  return (
    <>
      <div className="mb-[20px] flex flex-wrap gap-[10px] items-center">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setPage(1);
            setSearchKeyword(keyword.trim());
          }}
          className="flex gap-[8px]"
        >
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Tìm tên, email, SĐT ứng viên..."
            className="border border-[#DEDEDE] rounded-[6px] h-[40px] px-[14px] text-[14px]"
          />
          <button
            type="submit"
            className="bg-[#0088FF] text-white rounded-[6px] h-[40px] px-[16px] text-[14px] cursor-pointer"
          >
            Tìm
          </button>
        </form>

        <select
          value={jobId}
          onChange={(e) => handleJobFilterChange(e.target.value)}
          className="border border-[#DEDEDE] rounded-[6px] h-[40px] px-[12px] text-[14px] bg-white max-w-[240px]"
        >
          <option value="">Tất cả công việc</option>
          {jobOptions.map((j) => (
            <option key={j.id} value={j.id}>{j.title}</option>
          ))}
        </select>

        <select
          value={status}
          onChange={(e) => {
            setPage(1);
            setStatus(e.target.value);
          }}
          className="border border-[#DEDEDE] rounded-[6px] h-[40px] px-[12px] text-[14px] bg-white"
        >
          <option value="">Tất cả trạng thái</option>
          {cvStatusList.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>

        <select
          value={viewed}
          onChange={(e) => {
            setPage(1);
            setViewed(e.target.value);
          }}
          className="border border-[#DEDEDE] rounded-[6px] h-[40px] px-[12px] text-[14px] bg-white"
        >
          <option value="">Trạng thái xem</option>
          <option value="false">Chưa xem</option>
          <option value="true">Đã xem</option>
        </select>
      </div>

      {loading ? (
        <div className="text-center text-[#666] py-[40px]">Đang tải danh sách CV...</div>
      ) : fetchError ? (
        <div className="text-center text-[#FF0000] py-[40px] border border-dashed border-[#FFCCCC] rounded-[8px]">
          {fetchError}
        </div>
      ) : listCV.length === 0 ? (
        <div className="text-center text-[#666] py-[40px] border border-dashed border-[#DEDEDE] rounded-[8px]">
          Không có CV nào phù hợp.
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 sm:grid-cols-2 grid-cols-1 gap-[20px]">
          {listCV.map((item) => (
            <CVItem
              key={item.id}
              item={item}
              onDeleteSuccess={handleDeleteSuccess}
              onStatusUpdated={status || viewed ? triggerRefresh : undefined}
            />
          ))}
        </div>
      )}

      {totalPage > 1 && (
        <div className="mt-[30px]">
          <select
            value={page}
            onChange={(e) => setPage(parseInt(e.target.value))}
            className="border border-[#DEDEDE] rounded-[8px] py-[10px] px-[18px] font-[400] text-[15px] text-[#414042] bg-white"
          >
            {Array(totalPage).fill("").map((_, index) => (
              <option key={index} value={index + 1}>
                Trang {index + 1} / {totalPage}
              </option>
            ))}
          </select>
        </div>
      )}
    </>
  );
};
