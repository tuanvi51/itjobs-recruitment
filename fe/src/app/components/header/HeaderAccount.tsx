"use client";
import { useAuth } from "@/hooks/useAuth";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export const HeaderAccount = () => {
  const { isLogin, infoUser, infoCompany, infoAdmin, refreshAuth } = useAuth();
  const router = useRouter();

  const handleLogout = async (linkRedirect: string) => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
      const data = await res.json();
      if (data.code === "success") {
        await refreshAuth();
        toast.success("Đã đăng xuất!");
        router.push(linkRedirect);
      }
    } catch {
      toast.error("Đăng xuất thất bại!");
    }
  };

  return (
    <div className="inline-flex items-center gap-x-[5px] text-white font-[600] sm:text-[16px] text-[12px] relative group/sub-1">
      {isLogin ? (
        <>
          {/* Đã đăng nhập user */}
          {infoUser && (
            <>
              <Link href="/user-manage/profile">{infoUser.fullName}</Link>
              <ul className="absolute top-[100%] right-[0px] w-[220px] bg-[#000065] hidden group-hover/sub-1:block z-[999] rounded-[4px] shadow-lg py-[4px]">
                <li className="py-[10px] px-[16px] hover:bg-[#000096]">
                  <Link href="/user-manage/profile" className="text-white font-[600] text-[15px] block">
                    Thông tin cá nhân
                  </Link>
                </li>
                <li className="py-[10px] px-[16px] hover:bg-[#000096]">
                  <Link href="/user-manage/saved-jobs" className="text-white font-[600] text-[15px] block">
                    Việc làm đã lưu
                  </Link>
                </li>
                <li className="py-[10px] px-[16px] hover:bg-[#000096]">
                  <Link href="/user-manage/cv/list" className="text-white font-[600] text-[15px] block">
                    Quản lý CV đã gửi
                  </Link>
                </li>
                <li className="py-[10px] px-[16px] hover:bg-[#000096]">
                  <Link href="/user-manage/change-password" className="text-white font-[600] text-[15px] block">
                    Đổi mật khẩu
                  </Link>
                </li>
                <li
                  className="py-[10px] px-[16px] hover:bg-[#000096] text-white font-[600] text-[15px] cursor-pointer"
                  onClick={() => handleLogout("/user/login")}
                >
                  Đăng xuất
                </li>
              </ul>
            </>
          )}

          {/* Đã đăng nhập company */}
          {infoCompany && (
            <>
              <Link href="/company-manage/dashboard">{infoCompany.companyName}</Link>
              <ul className="absolute top-[100%] right-[0px] w-[220px] bg-[#000065] hidden group-hover/sub-1:block z-[999] rounded-[4px] shadow-lg py-[4px]">
                <li className="py-[10px] px-[16px] hover:bg-[#000096]">
                  <Link href="/company-manage/dashboard" className="text-white font-[600] text-[15px] block">
                    Tổng quan (Dashboard)
                  </Link>
                </li>
                <li className="py-[10px] px-[16px] hover:bg-[#000096]">
                  <Link href="/company-manage/profile" className="text-white font-[600] text-[15px] block">
                    Thông tin công ty
                  </Link>
                </li>
                <li className="py-[10px] px-[16px] hover:bg-[#000096]">
                  <Link href="/company-manage/job/list" className="text-white font-[600] text-[15px] block">
                    Quản lý công việc
                  </Link>
                </li>
                <li className="py-[10px] px-[16px] hover:bg-[#000096]">
                  <Link href="/company-manage/job/trash" className="text-white font-[600] text-[15px] block">
                    Thùng rác việc làm
                  </Link>
                </li>
                <li className="py-[10px] px-[16px] hover:bg-[#000096]">
                  <Link href="/company-manage/cv/list" className="text-white font-[600] text-[15px] block">
                    Quản lý CV
                  </Link>
                </li>
                <li className="py-[10px] px-[16px] hover:bg-[#000096]">
                  <Link href="/company-manage/change-password" className="text-white font-[600] text-[15px] block">
                    Đổi mật khẩu
                  </Link>
                </li>
                <li
                  className="py-[10px] px-[16px] hover:bg-[#000096] text-white font-[600] text-[15px] cursor-pointer"
                  onClick={() => handleLogout("/company/login")}
                >
                  Đăng xuất
                </li>
              </ul>
            </>
          )}

          {/* Đã đăng nhập admin */}
          {infoAdmin && (
            <>
              <Link href="/admin/dashboard">{infoAdmin.fullName}</Link>
              <ul className="absolute top-[100%] right-[0px] w-[200px] bg-[#000065] hidden group-hover/sub-1:block z-[999] rounded-[4px] shadow-lg py-[4px]">
                <li className="py-[10px] px-[16px] hover:bg-[#000096]">
                  <Link href="/admin/dashboard" className="text-white font-[600] text-[15px] block">
                    Trang quản trị
                  </Link>
                </li>
                <li
                  className="py-[10px] px-[16px] hover:bg-[#000096] text-white font-[600] text-[15px] cursor-pointer"
                  onClick={() => handleLogout("/admin/login")}
                >
                  Đăng xuất
                </li>
              </ul>
            </>
          )}
        </>
      ) : (
        <>
          <Link href="/user/login">Đăng Nhập</Link>
          <span>/</span>
          <Link href="/user/register">Đăng Ký</Link>
        </>
      )}
    </div>
  );
};
