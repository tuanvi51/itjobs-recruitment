import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "sonner";
import { AuthProvider } from "@/context/AuthContext";
import { LayoutShell } from "./components/LayoutShell";

export const metadata: Metadata = {
  title: "28.ITJobs - Tuyển dụng IT hàng đầu",
  description: "Trang web tuyển dụng IT hàng đầu Việt Nam.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <body>
        <AuthProvider>
          <Toaster position="top-right" richColors />
          <LayoutShell>{children}</LayoutShell>
        </AuthProvider>
      </body>
    </html>
  );
}
