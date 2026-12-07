/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { CardCompanyItem } from "@/app/components/card/CardCompanyItem";
import { CardJobItem } from "@/app/components/card/CardJobItem";
import Link from "next/link";
import { useEffect, useState } from "react";

export const Section2 = () => {
  const [companyList, setCompanyList] = useState<any[]>([]);
  const [jobList, setJobList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`${process.env.NEXT_PUBLIC_API_URL}/company/list?limitItems=6`).then((r) => r.json()).catch(() => ({})),
      fetch(`${process.env.NEXT_PUBLIC_API_URL}/search?limitItems=6`).then((r) => r.json()).catch(() => ({})),
    ]).then(([companyData, jobData]) => {
      if (companyData.code === "success") {
        setCompanyList(companyData.companyList || []);
      }
      if (jobData.code === "success") {
        setJobList(jobData.jobs || []);
      }
      setLoading(false);
    });
  }, []);

  return (
    <>
      {/* Top Công ty */}
      <div className="py-[60px]">
        <div className="container mx-auto px-[16px]">
          <div className="flex flex-wrap items-center justify-between gap-[12px] mb-[30px]">
            <h2 className="font-[700] sm:text-[28px] text-[24px] text-[#121212]">
              Nhà tuyển dụng hàng đầu
            </h2>
            <Link
              href="/company/list"
              className="text-[#0088FF] hover:underline font-[600] text-[15px]"
            >
              Xem tất cả công ty →
            </Link>
          </div>
          {loading ? (
            <div className="text-center text-[#666] py-[24px]">Đang tải danh sách công ty...</div>
          ) : companyList.length === 0 ? (
            <div className="text-center text-[#666] py-[24px]">Chưa có nhà tuyển dụng nào.</div>
          ) : (
            <div className="grid lg:grid-cols-3 grid-cols-2 sm:gap-[20px] gap-x-[10px] gap-y-[20px]">
              {companyList.map((item) => (
                <CardCompanyItem key={item.id} item={item} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Việc làm mới nhất */}
      <div className="py-[50px] bg-[#F7F8FA]">
        <div className="container mx-auto px-[16px]">
          <div className="flex flex-wrap items-center justify-between gap-[12px] mb-[30px]">
            <h2 className="font-[700] sm:text-[28px] text-[24px] text-[#121212]">
              Việc làm IT mới nhất
            </h2>
            <Link
              href="/search"
              className="text-[#0088FF] hover:underline font-[600] text-[15px]"
            >
              Xem tất cả việc làm →
            </Link>
          </div>
          {loading ? (
            <div className="text-center text-[#666] py-[24px]">Đang tải việc làm...</div>
          ) : jobList.length === 0 ? (
            <div className="text-center text-[#666] py-[24px]">Chưa có việc làm nào.</div>
          ) : (
            <div className="grid lg:grid-cols-3 sm:grid-cols-2 grid-cols-1 gap-[20px]">
              {jobList.map((item) => (
                <CardJobItem key={item.id} item={item} />
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
};
