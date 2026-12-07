/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @next/next/no-img-element */
"use client";
import { ButtonDelete } from "@/app/components/button/ButtonDelete";
import { cvStatusList, positionList, workingFormList } from "@/config/variable";
import Link from "next/link";
import { useEffect, useState } from "react";
import { FaBriefcase, FaCircleCheck, FaFilePdf, FaUserTie } from "react-icons/fa6";

export const CVList = () => {
  const [listCV, setListCV] = useState<any[]>([]);
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [totalPage, setTotalPage] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams();
    params.set("page", `${page}`);
    params.set("limitItems", "6");
    if (status) params.set("status", status);

    setLoading(true);
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/user/cv/list?${params.toString()}`, {
      credentials: "include",
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.code === "success") {
          setListCV(data.listCV || []);
          setTotalPage(data.totalPage || 0);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [page, status]);

  const handleDeleteSuccess = (id: string) => {
    setListCV((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <>
      <div className="mb-[20px] flex flex-wrap gap-[12px] items-center">
        <select
          value={status}
          onChange={(e) => {
            setPage(1);
            setStatus(e.target.value);
          }}
          className="border border-[#DEDEDE] rounded-[6px] h-[40px] px-[14px] text-[14px] bg-white"
        >
          <option value="">Tất cả trạng thái</option>
          {cvStatusList.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="text-center text-[#666] py-[40px]">Đang tải danh sách CV...</div>
      ) : listCV.length === 0 ? (
        <div className="text-center text-[#666] py-[40px] border border-dashed border-[#DEDEDE] rounded-[8px]">
          Bạn chưa gửi CV nào.{" "}
          <Link href="/search" className="text-[#0088FF] underline">
            Khám phá việc làm ngay
          </Link>
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 sm:grid-cols-2 grid-cols-1 gap-[20px]">
          {listCV.map((item) => {
            const positionLabel = positionList.find((p) => p.value === item.jobPosition)?.label || item.jobPosition;
            const workingFormLabel = workingFormList.find((w) => w.value === item.jobWorkingForm)?.label || item.jobWorkingForm;
            const statusInfo = cvStatusList.find((s) => s.value === item.status);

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
                <h3 className="mt-[20px] mx-[16px] font-[700] text-[18px] text-[#121212] text-center flex-1 whitespace-normal line-clamp-2 relative">
                  {item.jobId ? (
                    <Link href={`/job/detail/${item.jobId}`} className="hover:text-[#0088FF]">
                      {item.jobTitle}
                    </Link>
                  ) : (
                    item.jobTitle
                  )}
                </h3>
                <div className="mt-[12px] text-center font-[400] text-[14px] text-black">
                  Công ty: <span className="font-[700]">{item.companyName || "Không xác định"}</span>
                </div>
                <div className="mt-[6px] text-center font-[600] text-[16px] text-[#0088FF]">
                  {(item.jobSalaryMin || 0).toLocaleString("vi-VN")}$ - {(item.jobSalaryMax || 0).toLocaleString("vi-VN")}$
                </div>
                <div className="mt-[6px] flex justify-center items-center gap-[8px] font-[400] text-[14px] text-[#121212]">
                  <FaUserTie className="text-[16px]" /> {positionLabel}
                </div>
                <div className="mt-[6px] flex justify-center items-center gap-[8px] font-[400] text-[14px] text-[#121212]">
                  <FaBriefcase className="text-[16px]" /> {workingFormLabel}
                </div>
                <div
                  className="mt-[6px] flex justify-center items-center gap-[8px] font-[500] text-[14px]"
                  style={{ color: statusInfo?.color || "#121212" }}
                >
                  <FaCircleCheck className="text-[16px]" /> {statusInfo?.label || item.status}
                </div>
                <div className="flex flex-wrap items-center justify-center gap-[8px] mt-[14px] mb-[20px] mx-[10px]">
                  {item.fileCV && (
                    <a
                      href={item.fileCV}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-[#0088FF] hover:bg-[#0070d6] rounded-[4px] font-[400] text-[14px] text-white inline-flex items-center gap-[6px] py-[8px] px-[16px]"
                    >
                      <FaFilePdf /> Xem CV
                    </a>
                  )}
                  <ButtonDelete
                    api={`${process.env.NEXT_PUBLIC_API_URL}/user/cv/delete/${item.id}`}
                    item={item}
                    label="Rút hồ sơ"
                    confirmMessage={`Bạn có chắc muốn rút/xóa CV đã gửi cho "${item.jobTitle}"?`}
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
            {Array(totalPage).fill("").map((_, idx) => (
              <option key={idx} value={idx + 1}>Trang {idx + 1} / {totalPage}</option>
            ))}
          </select>
        </div>
      )}
    </>
  );
};
