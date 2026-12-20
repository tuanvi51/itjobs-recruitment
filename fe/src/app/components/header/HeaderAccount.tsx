"use client";
import { useAuth } from "@/hooks/useAuth";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { FaAngleDown } from "react-icons/fa6";
import { toast } from "sonner";

export const HeaderAccount = () => {
  const { isLogin, isLoading, infoUser, infoCompany, infoAdmin, refreshAuth } = useAuth();
  const router = useRouter();
  const [openMenu, setOpenMenu] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpenMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async (linkRedirect: string) => {
    setOpenMenu(false);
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
      } else {
        toast.error(data.message || "Đăng xuất thất bại!");
      }
    } catch {
      toast.error("Đăng xuất thất bại!");
    }
  };

  if (isLoading) {
    return <div className="w-[120px] h-[24px]" />;
  }

  const dropdownClass =
    "absolute top-[100%] right-[0px] w-[220px] bg-[#000065] z-[999] rounded-[4px] shadow-lg py-[4px] " +
    (openMenu ? "block" : "hidden lg:group-hover/sub-1:block");

  return (
    <div
      ref={containerRef}
      className="inline-flex items-center gap-x-[5px] text-white font-[600] sm:text-[16px] text-[12px] relative group/sub-1"
    >
      {isLogin ? (
        <>
          {/* Đã đăng nhập user */}
          {infoUser && (
            <>
              <button
                type="button"
                onClick={() => setOpenMenu((prev) => !prev)}
                className="inline-flex items-center gap-[6px] text-white cursor-pointer max-w-[160px] truncate"
              >
                <span className="truncate">{infoUser.fullName}</span>
                <FaAngleDown className="text-[13px] shrink-0" />
              </button>
              <ul className={dropdownClass} onClick={() => setOpenMenu(false)}>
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
              <button
                type="button"
                onClick={() => setOpenMenu((prev) => !prev)}
                className="inline-flex items-center gap-[6px] text-white cursor-pointer max-w-[160px] truncate"
              >
                <span className="truncate">{infoCompany.companyName}</span>
                <FaAngleDown className="text-[13px] shrink-0" />
              </button>
              <ul className={dropdownClass} onClick={() => setOpenMenu(false)}>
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
              <button
                type="button"
                onClick={() => setOpenMenu((prev) => !prev)}
                className="inline-flex items-center gap-[6px] text-white cursor-pointer max-w-[160px] truncate"
              >
                <span className="truncate">{infoAdmin.fullName}</span>
                <FaAngleDown className="text-[13px] shrink-0" />
              </button>
              <ul className={dropdownClass} onClick={() => setOpenMenu(false)}>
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
