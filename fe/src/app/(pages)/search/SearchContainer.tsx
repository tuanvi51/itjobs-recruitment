/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { CardJobItem } from "@/app/components/card/CardJobItem";
import { positionList, workingFormList } from "@/config/variable";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

export const SearchContainer = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const language = searchParams.get("language") || "";
  const city = searchParams.get("city") || "";
  const company = searchParams.get("company") || "";
  const keyword = searchParams.get("keyword") || "";
  const position = searchParams.get("position") || "";
  const workingForm = searchParams.get("workingForm") || "";
  const salaryMin = searchParams.get("salaryMin") || "";
  const sort = searchParams.get("sort") || "newest";
  const pageParam = parseInt(searchParams.get("page") || "1") || 1;

  const [keywordInput, setKeywordInput] = useState(keyword);
  const [cityList, setCityList] = useState<any[]>([]);
  const [jobList, setJobList] = useState<any[]>([]);
  const [totalPage, setTotalPage] = useState(0);
  const [totalRecord, setTotalRecord] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setKeywordInput(keyword);
  }, [keyword]);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/city/list`)
      .then((res) => res.json())
      .then((data) => {
        if (data.code === "success") setCityList(data.cityList || []);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const params = new URLSearchParams();
    if (language) params.set("language", language);
    if (city) params.set("city", city);
    if (company) params.set("company", company);
    if (keyword) params.set("keyword", keyword);
    if (position) params.set("position", position);
    if (workingForm) params.set("workingForm", workingForm);
    if (salaryMin) params.set("salaryMin", salaryMin);
    if (sort) params.set("sort", sort);
    params.set("page", `${pageParam}`);
    params.set("limitItems", "6");

    setLoading(true);
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/search?${params.toString()}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.code === "success") {
          setJobList(data.jobs || []);
          setTotalPage(data.totalPage || 0);
          setTotalRecord(data.totalRecord || 0);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [language, city, company, keyword, position, workingForm, salaryMin, sort, pageParam]);

  const updateParam = (key: string, value: string, resetPage = true) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    if (resetPage) {
      params.delete("page");
    }
    router.push(`/search${params.toString() ? `?${params.toString()}` : ""}`);
  };

  const handleKeywordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateParam("keyword", keywordInput.trim(), true);
  };

  const handleClearFilters = () => {
    setKeywordInput("");
    router.push("/search");
  };

  const hasFilters = Boolean(language || city || company || keyword || position || workingForm || salaryMin);

  return (
    <div className="container mx-auto px-[16px]">
      <h2 className="font-[700] text-[28px] text-[#121212] mb-[20px]">
        {totalRecord} việc làm{" "}
        <span className="text-[#0088FF]">
          {[language, city, company, keyword].filter(Boolean).join(" • ")}
        </span>
      </h2>

      {/* Bộ lọc */}
      <div
        className="bg-white rounded-[8px] py-[14px] px-[20px] mb-[30px] flex flex-wrap gap-[12px] items-center"
        style={{ boxShadow: "0px 4px 20px 0px #0000000F" }}
      >
        <form onSubmit={handleKeywordSubmit} className="flex gap-[8px] flex-1 min-w-[220px]">
          <input
            type="text"
            value={keywordInput}
            onChange={(e) => setKeywordInput(e.target.value)}
            placeholder="Tìm theo tiêu đề hoặc kỹ năng..."
            className="border border-[#DEDEDE] rounded-[20px] h-[38px] px-[16px] text-[14px] flex-1"
          />
          <button
            type="submit"
            className="bg-[#0088FF] hover:bg-[#0070d6] text-white rounded-[20px] h-[38px] px-[18px] text-[14px] font-[500] cursor-pointer"
          >
            Tìm
          </button>
        </form>

        <select
          value={city}
          onChange={(e) => updateParam("city", e.target.value)}
          className="border border-[#DEDEDE] rounded-[20px] h-[38px] px-[14px] font-[400] text-[14px] text-[#414042] bg-white"
        >
          <option value="">Tất cả thành phố</option>
          {cityList.map((c) => (
            <option key={c._id} value={c.name}>{c.name}</option>
          ))}
        </select>

        <select
          value={position}
          onChange={(e) => updateParam("position", e.target.value)}
          className="border border-[#DEDEDE] rounded-[20px] h-[38px] px-[14px] font-[400] text-[14px] text-[#414042] bg-white"
        >
          <option value="">Cấp bậc</option>
          {positionList.map((item, index) => (
            <option key={index} value={item.value}>{item.label}</option>
          ))}
        </select>

        <select
          value={workingForm}
          onChange={(e) => updateParam("workingForm", e.target.value)}
          className="border border-[#DEDEDE] rounded-[20px] h-[38px] px-[14px] font-[400] text-[14px] text-[#414042] bg-white"
        >
          <option value="">Hình thức làm việc</option>
          {workingFormList.map((item, index) => (
            <option key={index} value={item.value}>{item.label}</option>
          ))}
        </select>

        <select
          value={salaryMin}
          onChange={(e) => updateParam("salaryMin", e.target.value)}
          className="border border-[#DEDEDE] rounded-[20px] h-[38px] px-[14px] font-[400] text-[14px] text-[#414042] bg-white"
        >
          <option value="">Mức lương tối thiểu</option>
          <option value="500">Từ 500$</option>
          <option value="1000">Từ 1.000$</option>
          <option value="1500">Từ 1.500$</option>
          <option value="2000">Từ 2.000$</option>
        </select>

        <select
          value={sort}
          onChange={(e) => updateParam("sort", e.target.value)}
          className="border border-[#DEDEDE] rounded-[20px] h-[38px] px-[14px] font-[400] text-[14px] text-[#414042] bg-white"
        >
          <option value="newest">Mới nhất</option>
          <option value="salary-desc">Lương cao → thấp</option>
          <option value="salary-asc">Lương thấp → cao</option>
          <option value="views-desc">Xem nhiều nhất</option>
        </select>

        {hasFilters && (
          <button
            type="button"
            onClick={handleClearFilters}
            className="text-[13px] text-[#FF0000] hover:underline px-[8px] cursor-pointer"
          >
            Xóa bộ lọc
          </button>
        )}
      </div>

      {/* Kết quả */}
      {loading ? (
        <div className="text-center text-[#666] py-[40px]">Đang tìm kiếm việc làm...</div>
      ) : jobList.length === 0 ? (
        <div className="text-center text-[#666] py-[40px] border border-dashed border-[#DEDEDE] rounded-[8px]">
          Không tìm thấy việc làm phù hợp với bộ lọc hiện tại.
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 sm:grid-cols-2 grid-cols-1 gap-[20px]">
          {jobList.map((item) => (
            <CardJobItem key={item.id} item={item} />
          ))}
        </div>
      )}

      {/* Phân trang */}
      {totalPage > 1 && (
        <div className="mt-[30px]">
          <select
            value={pageParam}
            onChange={(e) => updateParam("page", e.target.value, false)}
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
    </div>
  );
};
