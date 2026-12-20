/* eslint-disable @typescript-eslint/no-explicit-any */
import { positionList, workingFormList } from "@/config/variable";
import { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { CVDetailActions } from "./CVDetailActions";

export const metadata: Metadata = {
  title: "Chi tiết CV | ITJobs",
  description: "Xem thông tin và hồ sơ CV ứng viên đã nộp.",
};

export default async function CompanyManageCVDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) {
    redirect("/company/login");
  }

  let data: any = null;
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/company/cv/detail/${slug}`, {
      headers: {
        Cookie: `token=${token}`,
      },
      cache: "no-store",
    });
    if (res.ok) {
      data = await res.json();
    }
  } catch {
    data = null;
  }

  if (!data || data.code !== "success" || !data.infoCV) {
    notFound();
  }

  const infoCV = data.infoCV;
  const infoJob = data.infoJob;
  const posLabel = infoJob ? (positionList.find((item) => item.value === infoJob.position)?.label || infoJob.position) : "";
  const workLabel = infoJob ? (workingFormList.find((item) => item.value === infoJob.workingForm)?.label || infoJob.workingForm) : "";

  return (
    <div className="py-[60px]">
      <div className="container mx-auto px-[16px]">
        <div className="border border-[#DEDEDE] rounded-[8px] p-[20px]">
          <div className="flex flex-wrap items-center justify-between gap-[20px] mb-[20px]">
            <h2 className="sm:w-auto w-[100%] font-[700] text-[20px] text-black">
              Thông tin CV
            </h2>
            <Link
              href="/company-manage/cv/list"
              className="font-[400] text-[14px] text-[#0088FF] underline"
            >
              Quay lại danh sách
            </Link>
          </div>

          <div className="font-[400] text-[16px] text-black mb-[10px]">
            Họ tên: <span className="font-[700]">{infoCV.fullName}</span>
          </div>
          <div className="font-[400] text-[16px] text-black mb-[10px]">
            Email: <span className="font-[700]">{infoCV.email}</span>
          </div>
          <div className="font-[400] text-[16px] text-black mb-[10px]">
            Số điện thoại: <span className="font-[700]">{infoCV.phone}</span>
          </div>
          <div className="font-[400] text-[16px] text-black mb-[10px] flex items-center justify-between flex-wrap gap-[8px]">
            <span>File CV:</span>
            {infoCV.fileCV && (
              <a
                href={infoCV.fileCV}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#0088FF] hover:underline text-[14px] font-[500]"
              >
                Mở / Tải file PDF trong tab mới →
              </a>
            )}
          </div>
          {infoCV.fileCV ? (
            <div className="bg-[#D9D9D9] h-[736px] rounded-[4px] overflow-hidden">
              <iframe src={infoCV.fileCV} className="w-full h-full" />
            </div>
          ) : (
            <div className="text-[14px] text-[#666] py-[20px]">Không có file CV đính kèm.</div>
          )}

          <CVDetailActions cvId={infoCV.id} initialStatus={infoCV.status} />
        </div>

        {infoJob && (
          <div className="border border-[#DEDEDE] rounded-[8px] p-[20px] mt-[20px]">
            <h2 className="sm:w-auto w-[100%] font-[700] text-[20px] text-black mb-[20px]">
              Thông tin công việc
            </h2>
            <div className="font-[400] text-[16px] text-black mb-[10px]">
              Tên công việc: <span className="font-[700]">{infoJob.title}</span>
            </div>
            <div className="font-[400] text-[16px] text-black mb-[10px]">
              Mức lương:{" "}
              <span className="font-[700]">
                {(infoJob.salaryMin || 0).toLocaleString("vi-VN")}$ - {(infoJob.salaryMax || 0).toLocaleString("vi-VN")}$
              </span>
            </div>
            <div className="font-[400] text-[16px] text-black mb-[10px]">
              Cấp bậc: <span className="font-[700]">{posLabel}</span>
            </div>
            <div className="font-[400] text-[16px] text-black mb-[10px]">
              Hình thức làm việc: <span className="font-[700]">{workLabel}</span>
            </div>
            <div className="font-[400] text-[16px] text-black mb-[10px]">
              Công nghệ: <span className="font-[700]">{(infoJob.technologies || []).join(", ")}</span>
            </div>
            <Link
              href={`/company-manage/job/edit/${infoJob.id}`}
              className="font-[400] text-[14px] text-[#0088FF] underline"
            >
              Xem chi tiết công việc
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
