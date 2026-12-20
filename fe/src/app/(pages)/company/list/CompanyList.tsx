/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { CardCompanyItem } from "@/app/components/card/CardCompanyItem";
import { useEffect, useState } from "react";

export const CompanyList = () => {
  const [companyList, setCompanyList] = useState<any[]>([]);
  const [cityList, setCityList] = useState<any[]>([]);
  const [keyword, setKeyword] = useState("");
  const [searchKeyword, setSearchKeyword] = useState("");
  const [city, setCity] = useState("");
  const [page, setPage] = useState(1);
  const [totalPage, setTotalPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/city/list`)
      .then((res) => res.json())
      .then((data) => {
        if (data.code === "success") setCityList(data.cityList || []);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams();
    params.set("limitItems", "9");
    params.set("page", `${page}`);
    if (searchKeyword) params.set("keyword", searchKeyword);
    if (city) params.set("city", city);

    setLoading(true);
    setFetchError("");
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/company/list?${params.toString()}`)
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        if (data.code === "success") {
          setCompanyList(data.companyList || []);
          setTotalPage(data.totalPage || 0);
        } else {
          setFetchError(data.message || "Không thể tải danh sách công ty.");
        }
      })
      .catch(() => {
        if (!cancelled) setFetchError("Lỗi kết nối máy chủ, vui lòng thử lại!");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [page, searchKeyword, city]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    setSearchKeyword(keyword.trim());
  };

  return (
    <>
      <div className="flex flex-wrap gap-[12px] mb-[24px] items-center">
        <form onSubmit={handleSearch} className="flex gap-[8px] flex-1 min-w-[220px]">
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Tìm theo tên công ty..."
            className="border border-[#DEDEDE] rounded-[6px] h-[42px] px-[14px] text-[14px] flex-1"
          />
          <button
            type="submit"
            className="bg-[#0088FF] hover:bg-[#0070d6] text-white rounded-[6px] h-[42px] px-[18px] text-[14px] font-[500] cursor-pointer"
          >
            Tìm kiếm
          </button>
        </form>
        <select
          value={city}
          onChange={(e) => {
            setPage(1);
            setCity(e.target.value);
          }}
          className="border border-[#DEDEDE] rounded-[6px] h-[42px] px-[14px] text-[14px] bg-white"
        >
          <option value="">Tất cả thành phố</option>
          {cityList.map((c) => (
            <option key={c._id} value={c.name}>{c.name}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="text-center text-[#666] py-[40px]">Đang tải danh sách công ty...</div>
      ) : fetchError ? (
        <div className="text-center text-[#FF0000] py-[40px] border border-dashed border-[#FFCCCC] rounded-[8px]">
          {fetchError}
        </div>
      ) : companyList.length === 0 ? (
        <div className="text-center text-[#666] py-[40px] border border-dashed border-[#DEDEDE] rounded-[8px]">
          Không tìm thấy công ty nào.
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 grid-cols-2 sm:gap-[20px] gap-x-[10px] gap-y-[20px]">
          {companyList.map((item) => (
            <CardCompanyItem key={item.id} item={item} />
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
