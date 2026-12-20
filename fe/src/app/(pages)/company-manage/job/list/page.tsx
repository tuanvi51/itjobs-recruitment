import { Metadata } from "next"
import Link from "next/link"
import { JobList } from "./JobList"

export const metadata: Metadata = {
  title: "Quản lý công việc",
  description: "Quản lý danh sách tin tuyển dụng đang hoạt động của công ty.",
}

export default function CompanyManageJobListPage() {
  return (
    <>
      <div className="py-[60px]">
        <div className="container mx-auto px-[16px]">
          
          <div className="flex flex-wrap gap-[20px] items-center justify-between mb-[20px]">
            <h2 className="font-[700] sm:text-[28px] text-[24px] sm:w-auto w-[100%] text-[#121212]">
              Quản lý công việc
            </h2>
            <Link href="/company-manage/job/create" className="bg-[#0088FF] rounded-[4px] font-[400] text-[14px] text-white inline-block py-[8px] px-[20px]">
              Thêm mới
            </Link>
          </div>

          <JobList />

        </div>
      </div>
    </>
  )
}