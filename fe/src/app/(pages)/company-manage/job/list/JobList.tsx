/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @next/next/no-img-element */
"use client";
import { ButtonDelete } from "@/app/components/button/ButtonDelete";
import { positionList, workingFormList } from "@/config/variable";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { FaBriefcase, FaEye, FaFileLines, FaLocationDot, FaUserTie } from "react-icons/fa6";

export const JobList = () => {
  const [jobList, setJobList] = useState<any[]>([]);
  const [keyword, setKeyword] = useState("");
  const [searchKeyword, setSearchKeyword] = useState("");
  const [position, setPosition] = useState("");
  const [workingForm, setWorkingForm] = useState("");
  const [page, setPage] = useState(1);
  const [totalPage, setTotalPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams();
    params.set("page", `${page}`);
    params.set("limitItems", "6");
    if (searchKeyword) params.set("keyword", searchKeyword);
    if (position) params.set("position", position);
    if (workingForm) params.set("workingForm", workingForm);

    setLoading(true);
    setFetchError("");
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/company/job/list?${params.toString()}`, {
      method: "GET",
      credentials: "include",
    })
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        if (data.code === "success") {
          setJobList(data.jobs || []);
          setTotalPage(data.totalPage || 0);
          if (data.currentPage && data.currentPage !== page) {
            setPage(data.currentPage);
          }
        } else {
          setFetchError(data.message || "Không thể tải danh sách công việc.");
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
  }, [page, searchKeyword, position, workingForm, refreshTick]);

  const handleDeleteSuccess = useCallback(() => {
    if (jobList.length <= 1 && page > 1) {
      setPage((prev) => prev - 1);
    } else {
      setRefreshTick((prev) => prev + 1);
    }
  }, [jobList.length, page]);

  return (
    <>
      <div className="mb-[20px] flex flex-wrap gap-[10px] items-center justify-between">
        <div className="flex flex-wrap gap-[10px] flex-1">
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
              placeholder="Tìm tên công việc..."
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
            value={position}
            onChange={(e) => {
              setPage(1);
              setPosition(e.target.value);
            }}
            className="border border-[#DEDEDE] rounded-[6px] h-[40px] px-[12px] text-[14px] bg-white"
          >
            <option value="">Tất cả cấp bậc</option>
            {positionList.map((p) => (
              <option key={p.value} value={p.value}>{p.label}</option>
            ))}
          </select>

          <select
            value={workingForm}
            onChange={(e) => {
              setPage(1);
              setWorkingForm(e.target.value);
            }}
            className="border border-[#DEDEDE] rounded-[6px] h-[40px] px-[12px] text-[14px] bg-white"
          >
            <option value="">Tất cả hình thức</option>
            {workingFormList.map((w) => (
              <option key={w.value} value={w.value}>{w.label}</option>
            ))}
          </select>
        </div>

        <Link
          href="/company-manage/job/trash"
          className="border border-[#FF5100] text-[#FF5100] hover:bg-[#fff5f0] rounded-[4px] py-[8px] px-[16px] text-[14px] font-[500]"
        >
          Thùng rác
        </Link>
      </div>

      {loading ? (
        <div className="text-center text-[#666] py-[40px]">Đang tải danh sách công việc...</div>
      ) : fetchError ? (
        <div className="text-center text-[#FF0000] py-[40px] border border-dashed border-[#FFCCCC] rounded-[8px]">
          {fetchError}
        </div>
      ) : jobList.length === 0 ? (
        <div className="text-center text-[#666] py-[40px] border border-dashed border-[#DEDEDE] rounded-[8px]">
          Chưa có tin tuyển dụng nào.
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 sm:grid-cols-2 grid-cols-1 gap-[20px]">
          {jobList.map((item) => {
            const posLabel = positionList.find((pos) => pos.value === item.position)?.label || item.position;
            const workLabel = workingFormList.find((work) => work.value === item.workingForm)?.label || item.workingForm;

            return (
              <div
                key={item.id}
                className="border border-[#DEDEDE] rounded-[8px] flex flex-col relative truncate"
                style={{ background: "linear-gradient(180deg, #F6F6F6 2.38%, #FFFFFF 70.43%)" }}
              >
                <img
                  src="/assets/images/card-bg.svg"
                  alt=""
                  className="absolute top-[0px] left-[0px] w-[100%] h-auto"
                />
                <div
                  className="relative mt-[20px] w-[116px] h-[116px] bg-white mx-auto rounded-[8px] p-[10px] flex items-center justify-center"
                  style={{ boxShadow: "0px 4px 24px 0px #0000001F" }}
                >
                  {item.companyLogo ? (
                    <img src={item.companyLogo} alt={item.companyName} className="w-[100%] h-[100%] object-contain" />
                  ) : (
                    <span className="font-[800] text-[24px] text-[#000071]">
                      {(item.companyName || "IT").slice(0, 2).toUpperCase()}
                    </span>
                  )}
                </div>
                <h3 className="mt-[20px] mx-[16px] font-[700] text-[18px] text-[#121212] text-center flex-1 whitespace-normal line-clamp-2">
                  <Link href={`/job/detail/${item.id}`} className="hover:text-[#0088FF]">
                    {item.title}
                  </Link>
                </h3>
                <div className="mt-[6px] text-center font-[400] text-[14px] text-[#121212]">
                  {item.companyName}
                </div>
                <div className="mt-[12px] text-center font-[600] text-[16px] text-[#0088FF]">
                  {(item.salaryMin || 0).toLocaleString("vi-VN")}$ - {(item.salaryMax || 0).toLocaleString("vi-VN")}$
                </div>
                <div className="mt-[6px] flex justify-center items-center gap-[8px] font-[400] text-[14px] text-[#121212]">
                  <FaUserTie className="text-[16px]" /> {posLabel}
                </div>
                <div className="mt-[6px] flex justify-center items-center gap-[8px] font-[400] text-[14px] text-[#121212]">
                  <FaBriefcase className="text-[16px]" /> {workLabel}
                </div>
                {item.companyCity && (
                  <div className="mt-[6px] flex justify-center items-center gap-[8px] font-[400] text-[14px] text-[#121212]">
                    <FaLocationDot className="text-[16px]" /> {item.companyCity}
                  </div>
                )}
                <div className="mt-[8px] flex justify-center items-center gap-[16px] text-[13px] text-[#666]">
                  <span className="inline-flex items-center gap-[4px]"><FaEye /> {item.views || 0}</span>
                  <Link
                    href={`/company-manage/cv/list?jobId=${item.id}`}
                    className="inline-flex items-center gap-[4px] text-[#0088FF] hover:underline"
                  >
                    <FaFileLines /> {item.cvCount || 0} CV
                  </Link>
                </div>
                <div className="mt-[12px] mb-[16px] mx-[16px] flex flex-wrap justify-center gap-[8px]">
                  {(item.technologies || []).map((itemTech: string, indexTech: number) => (
                    <div
                      key={indexTech}
                      className="border border-[#DEDEDE] rounded-[20px] py-[6px] px-[16px] font-[400] text-[12px] text-[#414042]"
                    >
                      {itemTech}
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-center gap-[10px] mb-[20px]">
                  <Link
                    href={`/company-manage/job/edit/${item.id}`}
                    className="bg-[#FFB200] hover:bg-[#e5a000] rounded-[4px] font-[400] text-[14px] text-black inline-block py-[8px] px-[20px]"
                  >
                    Sửa
                  </Link>
                  <ButtonDelete
                    api={`${process.env.NEXT_PUBLIC_API_URL}/company/job/delete/${item.id}`}
                    item={item}
                    confirmMessage={`Chuyển công việc "${item.title}" vào thùng rác?`}
                    onDeleteSuccess={handleDeleteSuccess}
                  />
                </div>
              </div>
            );
          })}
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
