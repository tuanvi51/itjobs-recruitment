/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @next/next/no-img-element */
import { CardJobItem } from "@/app/components/card/CardJobItem";
import { sanitizeHtml } from "@/helpers/sanitize";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { FaLocationDot } from "react-icons/fa6";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/company/detail/${slug}`, { cache: "no-store" });
    const data = await res.json();
    if (data.code === "success" && data.companyDetail) {
      return {
        title: `${data.companyDetail.companyName} | ITJobs`,
        description: `Thông tin tuyển dụng của ${data.companyDetail.companyName}`,
      };
    }
  } catch {
    // ignore
  }
  return { title: "Chi tiết công ty | ITJobs" };
}

export default async function CompanyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let data: any = null;
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/company/detail/${slug}`, {
      cache: "no-store",
    });
    if (res.ok) {
      data = await res.json();
    }
  } catch {
    data = null;
  }

  if (!data || data.code !== "success" || !data.companyDetail) {
    notFound();
  }

  const companyDetail = data.companyDetail;
  const jobList = data.jobList || [];

  return (
    <div className="pt-[30px] pb-[60px]">
      <div className="container mx-auto px-[16px]">
        <div className="border border-[#DEDEDE] rounded-[8px] p-[20px]">
          <div className="flex flex-wrap items-center gap-[16px]">
            <div className="w-[100px] h-[100px] border border-[#eee] rounded-[4px] p-[6px] flex items-center justify-center bg-white">
              {companyDetail.logo ? (
                <img
                  src={companyDetail.logo}
                  alt={companyDetail.companyName}
                  className="w-full h-full object-contain"
                />
              ) : (
                <span className="font-[800] text-[24px] text-[#000071]">
                  {(companyDetail.companyName || "IT").slice(0, 2).toUpperCase()}
                </span>
              )}
            </div>
            <div className="sm:flex-1">
              <h1 className="font-[700] text-[28px] text-[#121212] mb-[10px]">
                {companyDetail.companyName}
              </h1>
              {(companyDetail.address || companyDetail.cityName) && (
                <div className="flex items-center gap-[8px] font-[400] text-[14px] text-[#121212]">
                  <FaLocationDot className="text-[16px]" />{" "}
                  {companyDetail.address && companyDetail.cityName && !companyDetail.address.toLowerCase().includes(companyDetail.cityName.toLowerCase())
                    ? `${companyDetail.address}, ${companyDetail.cityName}`
                    : (companyDetail.address || companyDetail.cityName)}
                </div>
              )}
            </div>
          </div>
          <div className="mt-[20px] flex flex-col gap-[10px]">
            {companyDetail.companyModel && (
              <div className="font-[400] text-[16px] text-[#A6A6A6]">
                Mô hình công ty: <span className="text-[#121212]">{companyDetail.companyModel}</span>
              </div>
            )}
            {companyDetail.companyEmployees && (
              <div className="font-[400] text-[16px] text-[#A6A6A6]">
                Quy mô công ty: <span className="text-[#121212]">{companyDetail.companyEmployees}</span>
              </div>
            )}
            {companyDetail.workingTime && (
              <div className="font-[400] text-[16px] text-[#A6A6A6]">
                Thời gian làm việc: <span className="text-[#121212]">{companyDetail.workingTime}</span>
              </div>
            )}
            {companyDetail.workOvertime && (
              <div className="font-[400] text-[16px] text-[#A6A6A6]">
                Làm việc ngoài giờ: <span className="text-[#121212]">{companyDetail.workOvertime}</span>
              </div>
            )}
          </div>
        </div>

        <div className="border border-[#DEDEDE] rounded-[8px] p-[20px] mt-[20px]">
          <h2 className="font-[700] text-[20px] text-[#121212] mb-[12px]">Giới thiệu công ty</h2>
          <div
            className="text-[15px] leading-relaxed text-[#333] space-y-2"
            dangerouslySetInnerHTML={{ __html: sanitizeHtml(companyDetail.description || "<p>Chưa có mô tả chi tiết.</p>") }}
          />
        </div>

        <div className="mt-[30px]">
          <h2 className="font-[700] text-[28px] text-[#121212] mb-[20px]">
            Công ty có {jobList.length} việc làm
          </h2>
          {jobList.length === 0 ? (
            <div className="text-center text-[#666] py-[32px] border border-dashed border-[#DEDEDE] rounded-[8px]">
              Hiện tại công ty chưa có tin tuyển dụng nào.
            </div>
          ) : (
            <div className="grid lg:grid-cols-3 sm:grid-cols-2 grid-cols-1 gap-[20px]">
              {jobList.map((item: any) => (
                <CardJobItem key={item.id} item={item} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
