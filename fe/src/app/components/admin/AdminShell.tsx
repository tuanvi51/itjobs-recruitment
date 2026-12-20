"use client";
import { useAuth } from "@/hooks/useAuth";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";

const navItems = [
  { label: "Tổng quan", href: "/admin/dashboard" },
  { label: "Quản lý Công ty", href: "/admin/companies" },
  { label: "Quản lý Ứng viên", href: "/admin/users" },
  { label: "Quản lý Việc làm", href: "/admin/jobs" },
  { label: "Quản lý Thành phố", href: "/admin/cities" },
];

export const AdminShell = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname();
  const router = useRouter();
  const { infoAdmin, refreshAuth } = useAuth();

  const handleLogout = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
      const data = await res.json();
      if (data.code === "success") {
        await refreshAuth();
        toast.success("Đã đăng xuất quản trị!");
        router.push("/admin/login");
      } else {
        toast.error(data.message || "Đăng xuất thất bại!");
      }
    } catch {
      toast.error("Đăng xuất thất bại!");
    }
  };

  return (
    <div className="min-h-screen flex bg-[#F5F7FA]">
      <aside className="w-[240px] bg-[#000071] text-white flex flex-col shrink-0">
        <div className="p-[20px] border-b border-white/15">
          <Link href="/admin/dashboard" className="text-[22px] font-[800] block">
            ITJobs Admin
          </Link>
          <div className="text-[12px] text-white/70 mt-[4px]">
            {infoAdmin?.fullName || "Quản trị viên"}
          </div>
        </div>

        <nav className="flex-1 p-[12px] space-y-[6px]">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={
                  "block px-[14px] py-[10px] rounded-[6px] text-[14px] font-[600] " +
                  (active ? "bg-[#0088FF] text-white" : "text-white/85 hover:bg-white/10")
                }
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-[12px] border-t border-white/15 space-y-[6px]">
          <Link
            href="/"
            className="block px-[14px] py-[8px] rounded-[6px] text-[14px] text-white/80 hover:bg-white/10"
          >
            ← Về trang chủ
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full text-left px-[14px] py-[8px] rounded-[6px] text-[14px] text-[#FF8A8A] hover:bg-white/10 cursor-pointer"
          >
            Đăng xuất
          </button>
        </div>
      </aside>

      <div className="flex-1 p-[28px] overflow-x-auto">{children}</div>
    </div>
  );
};
