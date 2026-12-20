/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { toast } from "sonner";

interface AuthContextType {
  isLogin: boolean;
  isLoading: boolean;
  accountType: "user" | "company" | "admin" | null;
  infoUser: any;
  infoCompany: any;
  infoAdmin: any;
  savedJobIds: string[];
  refreshAuth: () => Promise<void>;
  toggleSavedJob: (jobId: string) => Promise<void>;
  syncSavedJobIds: (ids: string[]) => void;
}

const AuthContext = createContext<AuthContextType>({
  isLogin: false,
  isLoading: true,
  accountType: null,
  infoUser: null,
  infoCompany: null,
  infoAdmin: null,
  savedJobIds: [],
  refreshAuth: async () => {},
  toggleSavedJob: async () => {},
  syncSavedJobIds: () => {},
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [isLogin, setIsLogin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [accountType, setAccountType] = useState<"user" | "company" | "admin" | null>(null);
  const [infoUser, setInfoUser] = useState<any>(null);
  const [infoCompany, setInfoCompany] = useState<any>(null);
  const [infoAdmin, setInfoAdmin] = useState<any>(null);
  const [savedJobIds, setSavedJobIds] = useState<string[]>([]);

  const refreshAuth = useCallback(async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/check`, {
        credentials: "include",
      });
      const data = await res.json();

      if (data.code === "success") {
        setIsLogin(true);
        if (data.infoUser) {
          setAccountType("user");
          setInfoUser(data.infoUser);
          setInfoCompany(null);
          setInfoAdmin(null);

          // Load saved job IDs cho ứng viên
          try {
            const savedRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/user/saved-job/list`, {
              credentials: "include",
            });
            const savedData = await savedRes.json();
            if (savedData.code === "success" && Array.isArray(savedData.savedJobIds)) {
              setSavedJobIds(savedData.savedJobIds);
            }
          } catch {
            // ignore
          }
        } else if (data.infoCompany) {
          setAccountType("company");
          setInfoCompany(data.infoCompany);
          setInfoUser(null);
          setInfoAdmin(null);
          setSavedJobIds([]);
        } else if (data.infoAdmin) {
          setAccountType("admin");
          setInfoAdmin(data.infoAdmin);
          setInfoUser(null);
          setInfoCompany(null);
          setSavedJobIds([]);
        }
      } else {
        setIsLogin(false);
        setAccountType(null);
        setInfoUser(null);
        setInfoCompany(null);
        setInfoAdmin(null);
        setSavedJobIds([]);
      }
    } catch {
      setIsLogin(false);
      setAccountType(null);
      setInfoUser(null);
      setInfoCompany(null);
      setInfoAdmin(null);
      setSavedJobIds([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAuth();
  }, [refreshAuth]);

  const toggleSavedJob = useCallback(async (jobId: string) => {
    if (!isLogin || accountType !== "user") {
      toast.info("Vui lòng đăng nhập tài khoản Ứng viên để lưu việc làm!");
      return;
    }
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/user/saved-job/toggle`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId }),
        credentials: "include",
      });
      const data = await res.json();
      if (data.code === "success") {
        toast.success(data.message);
        if (data.saved) {
          setSavedJobIds((prev) => Array.from(new Set([...prev, jobId])));
        } else {
          setSavedJobIds((prev) => prev.filter((id) => id !== jobId));
        }
      } else {
        toast.error(data.message || "Không thể lưu việc làm!");
      }
    } catch {
      toast.error("Lỗi kết nối máy chủ!");
    }
  }, [isLogin, accountType]);

  const syncSavedJobIds = useCallback((ids: string[]) => {
    setSavedJobIds(Array.isArray(ids) ? ids : []);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        isLogin,
        isLoading,
        accountType,
        infoUser,
        infoCompany,
        infoAdmin,
        savedJobIds,
        refreshAuth,
        toggleSavedJob,
        syncSavedJobIds,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuthContext = () => useContext(AuthContext);
