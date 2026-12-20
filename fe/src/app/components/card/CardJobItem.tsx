/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @next/next/no-img-element */
"use client";
import { positionList, workingFormList } from "@/config/variable";
import { useAuth } from "@/hooks/useAuth";
import Link from "next/link";
import { FaBriefcase, FaHeart, FaLocationDot, FaRegHeart, FaUserTie } from "react-icons/fa6";

export const CardJobItem = (props: {
  item: any;
}) => {
  const { item } = props;
  const { savedJobIds, toggleSavedJob, accountType } = useAuth();

  const position = positionList.find(pos => pos.value === item.position)?.label || item.position;
  const workingForm = workingFormList.find(work => work.value === item.workingForm)?.label || item.workingForm;
  const isSaved = savedJobIds.includes(item.id);

  const handleSaveClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleSavedJob(item.id);
  };

  return (
    <Link
      href={`/job/detail/${item.id}`}
      className="border border-[#DEDEDE] rounded-[8px] flex flex-col relative truncate hover:shadow-md transition-shadow"
      style={{
        background: "linear-gradient(180deg, #F6F6F6 2.38%, #FFFFFF 70.43%)"
      }}
    >
      <img
        src="/assets/images/card-bg.svg"
        alt=""
        className="absolute top-[0px] left-[0px] w-[100%] h-auto"
      />
      {accountType !== "company" && accountType !== "admin" && (
        <button
          type="button"
          onClick={handleSaveClick}
          title={isSaved ? "Bỏ lưu việc làm" : "Lưu việc làm"}
          className="absolute top-[12px] right-[12px] z-[10] w-[34px] h-[34px] rounded-full bg-white/90 hover:bg-white shadow flex items-center justify-center text-[16px]"
        >
          {isSaved ? (
            <FaHeart className="text-[#FF0000]" />
          ) : (
            <FaRegHeart className="text-[#666]" />
          )}
        </button>
      )}
      <div
        className="relative mt-[20px] w-[116px] h-[116px] bg-white mx-auto rounded-[8px] p-[10px] flex items-center justify-center"
        style={{
          boxShadow: "0px 4px 24px 0px #0000001F"
        }}
      >
        {item.companyLogo ? (
          <img
            src={item.companyLogo}
            alt={item.companyName || "Company"}
            className="w-[100%] h-[100%] object-contain"
          />
        ) : (
          <span className="font-[800] text-[24px] text-[#000071]">
            {(item.companyName || "IT").slice(0, 2).toUpperCase()}
          </span>
        )}
      </div>
      <h3 className="mt-[20px] mx-[16px] font-[700] text-[18px] text-[#121212] text-center flex-1 whitespace-normal line-clamp-2">
        {item.title}
      </h3>
      <div className="mt-[6px] text-center font-[400] text-[14px] text-[#121212]">
        {item.companyName}
      </div>
      <div className="mt-[12px] text-center font-[600] text-[16px] text-[#0088FF]">
        {(item.salaryMin || 0).toLocaleString("vi-VN")}$ - {(item.salaryMax || 0).toLocaleString("vi-VN")}$
      </div>
      <div className="mt-[6px] flex justify-center items-center gap-[8px] font-[400] text-[14px] text-[#121212]">
        <FaUserTie className="text-[16px]" /> {position}
      </div>
      <div className="mt-[6px] flex justify-center items-center gap-[8px] font-[400] text-[14px] text-[#121212]">
        <FaBriefcase className="text-[16px]" /> {workingForm}
      </div>
      {item.companyCity && (
        <div className="mt-[6px] flex justify-center items-center gap-[8px] font-[400] text-[14px] text-[#121212]">
          <FaLocationDot className="text-[16px]" /> {item.companyCity}
        </div>
      )}
      <div className="mt-[12px] mb-[20px] mx-[16px] flex flex-wrap justify-center gap-[8px]">
        {(item.technologies || []).map((itemTech: string, indexTech: number) => (
          <div
            className="border border-[#DEDEDE] rounded-[20px] py-[6px] px-[16px] font-[400] text-[12px] text-[#414042]"
            key={indexTech}
          >
            {itemTech}
          </div>
        ))}
      </div>
    </Link>
  );
};
