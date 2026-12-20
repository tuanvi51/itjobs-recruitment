import { Metadata } from "next";
import { Suspense } from "react";
import { CVList } from "./CVList";

export const metadata: Metadata = {
  title: "Quản lý CV",
  description: "Quản lý và xét duyệt danh sách CV ứng viên đã nộp vào công ty.",
};

export default function CompanyManageCVListPage() {
  return (
    <>
      <div className="py-[60px]">
        <div className="container mx-auto px-[16px]">
          <h2 className="font-[700] sm:text-[28px] text-[24px] sm:w-auto w-[100%] text-[#121212] mb-[20px]">
            Quản lý CV
          </h2>

          <Suspense fallback={<div className="text-center text-[#666] py-[40px]">Đang tải danh sách CV...</div>}>
            <CVList />
          </Suspense>

        </div>
      </div>
    </>
  );
}