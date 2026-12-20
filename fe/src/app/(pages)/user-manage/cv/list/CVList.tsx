/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @next/next/no-img-element */
"use client";
import { ButtonDelete } from "@/app/components/button/ButtonDelete";
import { cvStatusList, positionList, workingFormList } from "@/config/variable";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { FaBriefcase, FaCalendarDays, FaCircleCheck, FaEye, FaFilePdf, FaUserTie } from "react-icons/fa6";
import { toast } from "sonner";

export const CVList = () => {
  const [listCV, setListCV] = useState<any[]>([]);
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [totalPage, setTotalPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");
  const [detailData, setDetailData] = useState<{ infoCV: any; infoJob: any } | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    if (!detailData) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDetailData(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [detailData]);

  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams();
    params.set("page", `${page}`);
    params.set("limitItems", "6");
    if (status) params.set("status", status);

    setLoading(true);
    setFetchError("");
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/user/cv/list?${params.toString()}`, {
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
  }, [page, status, refreshTick]);

  const handleDeleteSuccess = useCallback(() => {
    if (listCV.length <= 1 && page > 1) {
      setPage((prev) => prev - 1);
    } else {
      setRefreshTick((prev) => prev + 1);
    }
  }, [listCV.length, page]);

  const handleViewDetail = async (cvId: string) => {
    setDetailLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/user/cv/detail/${cvId}`, {
        credentials: "include",
      });
      const data = await res.json();
      if (data.code === "success" && data.infoCV) {
        setDetailData({ infoCV: data.infoCV, infoJob: data.infoJob });
      } else {
        toast.error(data.message || "Không thể tải chi tiết CV!");
      }
    } catch {
      toast.error("Lỗi kết nối máy chủ!");
    } finally {
      setDetailLoading(false);
    }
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
      ) : fetchError ? (
        <div className="text-center text-[#FF0000] py-[40px] border border-dashed border-[#FFCCCC] rounded-[8px]">
          {fetchError}
        </div>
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
                  className={
                    "mt-[6px] flex justify-center items-center gap-[8px] font-[400] text-[13px] " +
                    (item.viewed ? "text-[#47BE02]" : "text-[#888]")
                  }
                >
                  <FaEye className="text-[14px]" /> {item.viewed ? "Nhà tuyển dụng đã xem" : "Nhà tuyển dụng chưa xem"}
                </div>
                <div
                  className="mt-[6px] flex justify-center items-center gap-[8px] font-[500] text-[14px]"
                  style={{ color: statusInfo?.color || "#121212" }}
                >
                  <FaCircleCheck className="text-[16px]" /> {statusInfo?.label || item.status}
                </div>
                {item.createdAt && (
                  <div className="mt-[4px] flex justify-center items-center gap-[6px] text-[12px] text-[#666]">
                    <FaCalendarDays /> {new Date(item.createdAt).toLocaleDateString("vi-VN")}
                  </div>
                )}
                <div className="flex flex-wrap items-center justify-center gap-[8px] mt-[14px] mb-[20px] mx-[10px]">
                  <button
                    type="button"
                    disabled={detailLoading}
                    onClick={() => handleViewDetail(item.id)}
                    className="bg-[#000071] hover:bg-[#000056] rounded-[4px] font-[400] text-[14px] text-white inline-flex items-center gap-[6px] py-[8px] px-[14px] cursor-pointer"
                  >
                    Chi tiết
                  </button>
                  {item.fileCV && (
                    <a
                      href={item.fileCV}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-[#0088FF] hover:bg-[#0070d6] rounded-[4px] font-[400] text-[14px] text-white inline-flex items-center gap-[6px] py-[8px] px-[14px]"
                    >
                      <FaFilePdf /> Xem CV
                    </a>
                  )}
                  {(() => {
                    const isDecided = item.status === "approved" || item.status === "rejected";
                    return (
                      <ButtonDelete
                        api={`${process.env.NEXT_PUBLIC_API_URL}/user/cv/delete/${item.id}`}
                        item={item}
                        label={isDecided ? "Ẩn CV" : "Rút hồ sơ"}
                        confirmMessage={
                          isDecided
                            ? `Bạn có chắc muốn ẩn CV cho "${item.jobTitle}" khỏi danh sách?`
                            : `Bạn có chắc muốn rút hồ sơ đã gửi cho "${item.jobTitle}"?`
                        }
                        onDeleteSuccess={handleDeleteSuccess}
                      />
                    );
                  })()}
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

      {/* Modal chi tiết CV đã nộp */}
      {detailData && (
        <div
          className="fixed inset-0 bg-black/50 z-[1000] flex items-center justify-center p-[16px]"
          onClick={() => setDetailData(null)}
        >
          <div
            className="bg-white rounded-[8px] max-w-[600px] w-full p-[24px] max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-[16px] pb-[12px] border-b border-[#DEDEDE]">
              <h3 className="font-[700] text-[18px] text-[#121212]">Chi tiết hồ sơ đã nộp</h3>
              <button
                type="button"
                onClick={() => setDetailData(null)}
                className="text-[#666] hover:text-black text-[20px] font-[700] cursor-pointer"
                aria-label="Đóng"
              >
                ×
              </button>
            </div>
            <div className="space-y-[8px] text-[14px] text-[#121212]">
              <div>Họ tên: <b>{detailData.infoCV.fullName}</b></div>
              <div>Email: <b>{detailData.infoCV.email}</b></div>
              <div>Số điện thoại: <b>{detailData.infoCV.phone}</b></div>
              <div>
                Trạng thái:{" "}
                <b>
                  {cvStatusList.find((s) => s.value === detailData.infoCV.status)?.label || detailData.infoCV.status}
                </b>{" "}
                ({detailData.infoCV.viewed ? "Nhà tuyển dụng đã xem" : "Chưa xem"})
              </div>
              {detailData.infoCV.createdAt && (
                <div>Ngày nộp: <b>{new Date(detailData.infoCV.createdAt).toLocaleString("vi-VN")}</b></div>
              )}
              {detailData.infoJob && (
                <div className="pt-[10px] mt-[10px] border-t border-[#EEE] space-y-[6px]">
                  <div className="font-[700] text-[15px] text-[#000071]">Thông tin việc làm</div>
                  <div>Vị trí: <b>{detailData.infoJob.title}</b></div>
                  <div>Công ty: <b>{detailData.infoJob.companyName}</b></div>
                  <div>
                    Mức lương:{" "}
                    <b>
                      {(detailData.infoJob.salaryMin || 0).toLocaleString("vi-VN")}$ -{" "}
                      {(detailData.infoJob.salaryMax || 0).toLocaleString("vi-VN")}$
                    </b>
                  </div>
                </div>
              )}
            </div>
            <div className="mt-[20px] flex justify-end gap-[10px]">
              {detailData.infoCV.fileCV && (
                <a
                  href={detailData.infoCV.fileCV}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-[#0088FF] hover:bg-[#0070d6] text-white rounded-[4px] px-[16px] py-[8px] text-[14px] font-[500]"
                >
                  Mở file PDF
                </a>
              )}
              <button
                type="button"
                onClick={() => setDetailData(null)}
                className="border border-[#DEDEDE] rounded-[4px] px-[16px] py-[8px] text-[14px] cursor-pointer"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
