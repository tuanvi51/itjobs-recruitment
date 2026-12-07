import Link from "next/link";

export const Footer = () => {
  return (
    <footer className="bg-[#000065] py-[36px] text-white">
      <div className="container mx-auto px-[16px]">
        <div className="grid md:grid-cols-4 sm:grid-cols-2 grid-cols-1 gap-[24px] pb-[24px] border-b border-white/15">
          <div>
            <div className="text-white font-[800] text-[26px] mb-[10px]">
              28.ITJobs
            </div>
            <p className="text-[#C7C7D8] text-[14px] leading-relaxed">
              Nền tảng tuyển dụng IT chất lượng cao, kết nối lập trình viên với các công ty công nghệ hàng đầu Việt Nam.
            </p>
          </div>
          <div>
            <div className="font-[700] text-[16px] mb-[12px]">Việc Làm IT</div>
            <ul className="space-y-[8px] text-[14px] text-[#C7C7D8]">
              <li><Link href="/search" className="hover:text-white">Tất cả việc làm</Link></li>
              <li><Link href="/search?language=ReactJS" className="hover:text-white">Việc làm ReactJS</Link></li>
              <li><Link href="/search?language=NodeJS" className="hover:text-white">Việc làm NodeJS</Link></li>
              <li><Link href="/company/list" className="hover:text-white">Top công ty IT</Link></li>
            </ul>
          </div>
          <div>
            <div className="font-[700] text-[16px] mb-[12px]">Ứng Viên</div>
            <ul className="space-y-[8px] text-[14px] text-[#C7C7D8]">
              <li><Link href="/user/login" className="hover:text-white">Đăng nhập ứng viên</Link></li>
              <li><Link href="/user/register" className="hover:text-white">Đăng ký tài khoản</Link></li>
              <li><Link href="/user-manage/saved-jobs" prefetch={false} className="hover:text-white">Việc làm đã lưu</Link></li>
              <li><Link href="/user-manage/cv/list" prefetch={false} className="hover:text-white">Quản lý CV đã gửi</Link></li>
            </ul>
          </div>
          <div>
            <div className="font-[700] text-[16px] mb-[12px]">Nhà Tuyển Dụng & Hệ Thống</div>
            <ul className="space-y-[8px] text-[14px] text-[#C7C7D8]">
              <li><Link href="/company/login" className="hover:text-white">Đăng nhập công ty</Link></li>
              <li><Link href="/company/register" className="hover:text-white">Đăng ký tuyển dụng</Link></li>
              <li><Link href="/company-manage/dashboard" prefetch={false} className="hover:text-white">Dashboard tuyển dụng</Link></li>
              <li><Link href="/admin/login" className="hover:text-white">Quản trị hệ thống</Link></li>
            </ul>
          </div>
        </div>
        <div className="pt-[20px] text-[#A6A6A6] font-[400] text-[14px] text-center">
          Copyright © 2026 28.ITJobs. All rights reserved.
        </div>
      </div>
    </footer>
  );
};
