/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FaMagnifyingGlass } from "react-icons/fa6";

export const Section1 = () => {
  const router = useRouter();
  const [cityList, setCityList] = useState<any[]>([]);
  const [totalJobs, setTotalJobs] = useState<number>(0);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/city/list`)
      .then((res) => res.json())
      .then((data) => {
        if (data.code === "success") setCityList(data.cityList || []);
      })
      .catch(() => {});

    fetch(`${process.env.NEXT_PUBLIC_API_URL}/search?limitItems=1`)
      .then((res) => res.json())
      .then((data) => {
        if (data.code === "success") setTotalJobs(data.totalRecord || 0);
      })
      .catch(() => {});
  }, []);

  const handleSearch = (event: any) => {
    event.preventDefault();
    const city = event.target.city.value;
    const keyword = event.target.keyword.value.trim();

    const params = new URLSearchParams();
    if (city) params.set("city", city);
    if (keyword) params.set("keyword", keyword);
    router.push(`/search${params.toString() ? `?${params.toString()}` : ""}`);
  };

  return (
    <div className="bg-[#000065] py-[60px]">
      <div className="container mx-auto px-[16px]">
        <h1 className="text-white font-[700] text-[28px] text-center mb-[30px]">
          {totalJobs > 0 ? `${totalJobs} Việc làm IT cho Developer "Chất"` : 'Việc làm IT cho Developer "Chất"'}
        </h1>
        <form
          onSubmit={handleSearch}
          className="flex flex-wrap gap-x-[15px] gap-y-[12px] mb-[30px]"
        >
          <select
            name="city"
            className="bg-white md:w-[240px] w-[100%] h-[56px] rounded-[4px] px-[20px] font-[500] text-[16px] text-[#121212]"
          >
            <option value="">Tất cả thành phố</option>
            {cityList.map((c) => (
              <option key={c._id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
          <input
            type="text"
            name="keyword"
            placeholder="Nhập từ khoá (VD: ReactJS, NodeJS, Java...)"
            className="md:flex-1 flex-none w-[100%] bg-white h-[56px] rounded-[4px] px-[20px] font-[500] text-[16px]"
          />
          <button className="bg-[#0088FF] hover:bg-[#0070d6] md:w-[240px] w-[100%] h-[56px] rounded-[4px] font-[500] text-[16px] text-white inline-flex items-center justify-center gap-[10px] cursor-pointer">
            <FaMagnifyingGlass className="text-[20px]" /> Tìm Kiếm
          </button>
        </form>
        <div className="flex flex-wrap gap-x-[12px] gap-y-[15px] items-center">
          <div className="text-[#DEDEDE] font-[500] text-[16px]">
            Mọi người đang tìm kiếm:
          </div>
          <div className="flex flex-wrap gap-[10px]">
            {["ReactJS", "NodeJS", "TypeScript", "Javascript", "Java", "Python"].map((tech) => (
              <Link
                key={tech}
                href={`/search?language=${encodeURIComponent(tech)}`}
                className="border border-[#414042] bg-[#121212] hover:bg-[#414042] rounded-[20px] inline-block text-[#DEDEDE] hover:text-white font-[500] text-[16px] py-[8px] px-[22px]"
              >
                {tech}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
