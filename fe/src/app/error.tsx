"use client";
import Link from "next/link";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="py-[100px] px-[16px] text-center">
      <h1 className="text-[28px] font-[700] text-[#121212]">
        Đã có lỗi xảy ra!
      </h1>
      <p className="mt-[8px] text-[15px] text-[#666]">
        Vui lòng thử tải lại trang hoặc quay về trang chủ.
      </p>
      <div className="mt-[24px] flex justify-center gap-[12px]">
        <button
          onClick={() => reset()}
          className="bg-[#0088FF] text-white font-[600] text-[15px] px-[24px] py-[10px] rounded-[6px]"
        >
          Thử lại
        </button>
        <Link
          href="/"
          className="border border-[#DEDEDE] text-[#121212] font-[600] text-[15px] px-[24px] py-[10px] rounded-[6px]"
        >
          Về Trang Chủ
        </Link>
      </div>
    </div>
  );
}
