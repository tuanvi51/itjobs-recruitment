import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-[100px] px-[16px] text-center">
      <div className="text-[72px] font-[800] text-[#000071] leading-none">404</div>
      <h1 className="mt-[16px] text-[24px] font-[700] text-[#121212]">
        Không tìm thấy trang bạn yêu cầu
      </h1>
      <p className="mt-[8px] text-[15px] text-[#666]">
        Đường dẫn có thể đã thay đổi hoặc nội dung không còn tồn tại.
      </p>
      <div className="mt-[24px] flex justify-center gap-[12px]">
        <Link
          href="/"
          className="bg-[#0088FF] hover:bg-[#0070d6] text-white font-[600] text-[15px] px-[24px] py-[10px] rounded-[6px]"
        >
          Về Trang Chủ
        </Link>
        <Link
          href="/search"
          className="border border-[#0088FF] text-[#0088FF] hover:bg-[#f0f7ff] font-[600] text-[15px] px-[24px] py-[10px] rounded-[6px]"
        >
          Tìm Việc Làm IT
        </Link>
      </div>
    </div>
  );
}
