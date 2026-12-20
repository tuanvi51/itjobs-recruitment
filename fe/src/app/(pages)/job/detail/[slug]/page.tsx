/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @next/next/no-img-element */
import { positionList, workingFormList } from "@/config/variable";
import { sanitizeHtml } from "@/helpers/sanitize";
import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FaArrowRightLong, FaBriefcase, FaEye, FaLocationDot, FaUserTie } from "react-icons/fa6";
import { FormApply } from "./FormApply";
import { SaveJobButton } from "./SaveJobButton";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/job/detail/${slug}`, { cache: "no-store" });
    const data = await res.json();
    if (data.code === "success" && data.jobDetail) {
      return {
        title: `${data.jobDetail.title} | ITJobs`,
        description: `Tuyển dụng ${data.jobDetail.title} tại ${data.jobDetail.companyName}`,
      };
    }
  } catch {
    // ignore
  }
  return { title: "Chi tiết công việc | ITJobs" };
}

export default async function JobDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let data: any = null;
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/job/detail/${slug}`, {
      cache: "no-store",
    });
    if (res.ok) {
      data = await res.json();
    }
  } catch {
    data = null;
  }

  if (!data || data.code !== "success" || !data.jobDetail) {
    notFound();
  }

  const jobDetail = data.jobDetail;
  const positionLabel = positionList.find((item) => item.value === jobDetail.position)?.label || jobDetail.position;
  const workingFormLabel = workingFormList.find((item) => item.value === jobDetail.workingForm)?.label || jobDetail.workingForm;

  return (
    <div className="pt-[30px] pb-[60px]">
      <div className="container mx-auto px-[16px]">
        <div className="flex flex-wrap gap-[20px]">
          {/* Left */}
          <div className="lg:w-[65%] w-[100%]">
            <div className="border border-[#DEDEDE] rounded-[8px] p-[20px]">
              <h1 className="font-[700] sm:text-[28px] text-[24px] text-[#121212] mb-[10px]">
                {jobDetail.title}
              </h1>
              <div className="font-[400] text-[16px] text-[#414042] mb-[10px]">
                {jobDetail.companyName}
              </div>
              <div className="font-[700] text-[20px] text-[#0088FF] sm:mb-[20px] mb-[10px]">
                {(jobDetail.salaryMin || 0).toLocaleString("vi-VN")}$ - {(jobDetail.salaryMax || 0).toLocaleString("vi-VN")}$
              </div>
              <div className="mb-[20px] flex flex-wrap gap-[12px]">
                <a
                  href="#form-apply"
                  className="bg-[#0088FF] hover:bg-[#0070d6] rounded-[4px] font-[700] text-[16px] text-white flex items-center justify-center h-[48px] flex-1 min-w-[180px]"
                >
                  Ứng tuyển ngay
                </a>
                <SaveJobButton jobId={jobDetail.id} />
              </div>
              {Array.isArray(jobDetail.images) && jobDetail.images.length > 0 && (
                <div className="grid grid-cols-3 sm:gap-[16px] gap-[8px] mb-[20px]">
                  {jobDetail.images.map((image: string, index: number) => (
                    <img
                      key={index}
                      src={image}
                      alt=""
                      className="aspect-[232/145] object-cover rounded-[4px] w-full"
                    />
                  ))}
                </div>
              )}
              <div className="flex items-center gap-[8px] font-[400] text-[14px] text-[#121212] mb-[10px]">
                <FaUserTie className="text-[16px]" /> {positionLabel}
              </div>
              <div className="flex items-center gap-[8px] font-[400] text-[14px] text-[#121212] mb-[10px]">
                <FaBriefcase className="text-[16px]" /> {workingFormLabel}
              </div>
              {(jobDetail.companyAddress || jobDetail.cityName) && (
                <div className="flex items-center gap-[8px] font-[400] text-[14px] text-[#121212] mb-[10px]">
                  <FaLocationDot className="text-[16px]" />{" "}
                  {jobDetail.companyAddress && jobDetail.cityName && !jobDetail.companyAddress.toLowerCase().includes(jobDetail.cityName.toLowerCase())
                    ? `${jobDetail.companyAddress}, ${jobDetail.cityName}`
                    : (jobDetail.companyAddress || jobDetail.cityName)}
                </div>
              )}
              <div className="flex items-center gap-[8px] font-[400] text-[14px] text-[#666] mb-[10px]">
                <FaEye className="text-[16px]" /> {jobDetail.views || 0} lượt xem
              </div>
              <div className="flex flex-wrap gap-[8px]">
                {(jobDetail.technologies || []).map((itemTech: string, indexTech: number) => (
                  <div
                    key={indexTech}
                    className="border border-[#DEDEDE] rounded-[20px] font-[400] text-[12px] text-[#414042] py-[6px] px-[16px]"
                  >
                    {itemTech}
                  </div>
                ))}
              </div>
            </div>

            <div className="border border-[#DEDEDE] rounded-[8px] p-[20px] mt-[20px]">
              <h2 className="font-[700] text-[20px] text-[#121212] mb-[12px]">Mô tả công việc</h2>
              <div
                className="text-[15px] leading-relaxed text-[#333] space-y-2"
                dangerouslySetInnerHTML={{ __html: sanitizeHtml(jobDetail.description || "<p>Chưa có mô tả chi tiết.</p>") }}
              />
            </div>

            <div id="form-apply" className="border border-[#DEDEDE] rounded-[8px] p-[20px] mt-[20px]">
              <h2 className="font-[700] text-[20px] text-black mb-[20px]">
                Ứng tuyển ngay
              </h2>
              <FormApply jobId={jobDetail.id} />
            </div>
          </div>

          {/* Right */}
          <div className="flex-1">
            <div className="border border-[#DEDEDE] rounded-[8px] p-[20px]">
              <div className="flex gap-[12px]">
                <div className="w-[100px] h-[100px] border border-[#eee] rounded-[4px] p-[6px] flex items-center justify-center bg-white">
                  {jobDetail.companyLogo ? (
                    <img
                      src={jobDetail.companyLogo}
                      alt={jobDetail.companyName}
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <span className="font-[800] text-[24px] text-[#000071]">
                      {(jobDetail.companyName || "IT").slice(0, 2).toUpperCase()}
                    </span>
                  )}
                </div>
                <div className="flex-1">
                  <div className="font-[700] text-[18px] text-[#121212] mb-[10px]">
                    {jobDetail.companyName}
                  </div>
                  <Link
                    href={`/company/detail/${jobDetail.companyId}`}
                    className="flex items-center gap-[8px] font-[400] text-[16px] text-[#0088FF] hover:underline"
                  >
                    Xem công ty <FaArrowRightLong />
                  </Link>
                </div>
              </div>
              <div className="mt-[20px] flex flex-col gap-[10px]">
                {jobDetail.companyModel && (
                  <div className="flex flex-wrap justify-between font-[400] text-[15px]">
                    <div className="text-[#A6A6A6]">Mô hình công ty</div>
                    <div className="text-[#121212]">{jobDetail.companyModel}</div>
                  </div>
                )}
                {jobDetail.companyEmployees && (
                  <div className="flex flex-wrap justify-between font-[400] text-[15px]">
                    <div className="text-[#A6A6A6]">Quy mô công ty</div>
                    <div className="text-[#121212]">{jobDetail.companyEmployees}</div>
                  </div>
                )}
                {jobDetail.companyWorkingTime && (
                  <div className="flex flex-wrap justify-between font-[400] text-[15px]">
                    <div className="text-[#A6A6A6]">Thời gian làm việc</div>
                    <div className="text-[#121212]">{jobDetail.companyWorkingTime}</div>
                  </div>
                )}
                {jobDetail.companyWorkOvertime && (
                  <div className="flex flex-wrap justify-between font-[400] text-[15px]">
                    <div className="text-[#A6A6A6]">Làm việc ngoài giờ</div>
                    <div className="text-[#121212]">{jobDetail.companyWorkOvertime}</div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
