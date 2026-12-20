"use client";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { Header } from "./header/Header";
import { Footer } from "./footer/Footer";

export const LayoutShell = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname() || "";
  const router = useRouter();
  const { isLogin, isLoading, accountType } = useAuth();

  const isAdminRoute = pathname.startsWith("/admin");
  const isProtectedAdmin = isAdminRoute && pathname !== "/admin/login";
  const isProtectedCompany = pathname.startsWith("/company-manage");
  const isProtectedUser = pathname.startsWith("/user-manage");
  const isProtected = isProtectedAdmin || isProtectedCompany || isProtectedUser;

  const isAuthorized =
    !isProtected ||
    (isProtectedAdmin && isLogin && accountType === "admin") ||
    (isProtectedCompany && isLogin && accountType === "company") ||
    (isProtectedUser && isLogin && accountType === "user");

  useEffect(() => {
    if (!isProtected || isLoading || isAuthorized) return;
    if (isProtectedAdmin) {
      router.replace("/admin/login");
    } else if (isProtectedCompany) {
      router.replace("/company/login");
    } else if (isProtectedUser) {
      router.replace("/user/login");
    }
  }, [isProtected, isLoading, isAuthorized, isProtectedAdmin, isProtectedCompany, isProtectedUser, router]);

  if (isProtected && (isLoading || !isAuthorized)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F7FA] text-[#666] text-[14px]">
        Đang xác thực phiên đăng nhập...
      </div>
    );
  }

  if (isAdminRoute) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
};
