import { NextFunction, Response } from "express";
import jwt from "jsonwebtoken";
import AccountUser from "../models/account-user.model";
import AccountCompany from "../models/account-company.model";
import AccountAdmin from "../models/account-admin.model";
import { AccountRequest } from "../interfaces/request.interface";
import { getCookieOptions, getJwtSecret } from "../helpers/generate.helper";

const clearTokenCookie = (res: Response) => {
  res.clearCookie("token", getCookieOptions());
};

const clearResetTokenCookie = (res: Response) => {
  res.clearCookie("resetToken", getCookieOptions());
};

export const verifyTokenUser = async (req: AccountRequest, res: Response, next: NextFunction) => {
  try {
    const token = req.cookies.token;

    if (!token) {
      res.json({
        code: "error",
        message: "Vui lòng đăng nhập tài khoản ứng viên!"
      });
      return;
    }

    const decoded = jwt.verify(token, getJwtSecret()) as jwt.JwtPayload;
    const { id, email, accountType, purpose } = decoded;

    if (purpose === "password_reset" || (accountType && accountType !== "user")) {
      res.json({
        code: "error",
        message: "Bạn không có quyền truy cập chức năng của ứng viên!"
      });
      return;
    }

    const existAccount = await AccountUser.findOne({
      _id: id,
      email: email,
      deleted: { $ne: true }
    });

    if (!existAccount) {
      if (!accountType) {
        res.json({
          code: "error",
          message: "Bạn không có quyền truy cập chức năng của ứng viên!"
        });
      } else {
        clearTokenCookie(res);
        res.json({
          code: "error",
          message: "Token không hợp lệ!"
        });
      }
      return;
    }

    if (existAccount.status === "inactive") {
      clearTokenCookie(res);
      res.json({
        code: "error",
        message: "Tài khoản của bạn đã bị khóa!"
      });
      return;
    }

    req.account = existAccount;
    req.accountType = "user";
    next();
  } catch (error) {
    clearTokenCookie(res);
    res.json({
      code: "error",
      message: "Token không hợp lệ!"
    });
  }
};

export const verifyResetTokenUser = async (req: AccountRequest, res: Response, next: NextFunction) => {
  try {
    const resetToken = req.cookies.resetToken;

    if (!resetToken) {
      res.json({
        code: "error",
        message: "Phiên đặt lại mật khẩu không hợp lệ hoặc đã hết hạn!"
      });
      return;
    }

    const decoded = jwt.verify(resetToken, getJwtSecret()) as jwt.JwtPayload;
    const { id, email, accountType, purpose } = decoded;

    if (purpose !== "password_reset" || accountType !== "user") {
      clearResetTokenCookie(res);
      res.json({
        code: "error",
        message: "Phiên đặt lại mật khẩu không hợp lệ!"
      });
      return;
    }

    const existAccount = await AccountUser.findOne({
      _id: id,
      email: email,
      deleted: { $ne: true },
      status: { $ne: "inactive" }
    });

    if (!existAccount) {
      clearResetTokenCookie(res);
      res.json({
        code: "error",
        message: "Tài khoản không tồn tại hoặc đã bị khóa!"
      });
      return;
    }

    req.account = existAccount;
    req.accountType = "user";
    next();
  } catch (error) {
    clearResetTokenCookie(res);
    res.json({
      code: "error",
      message: "Phiên đặt lại mật khẩu đã hết hạn, vui lòng xác thực OTP lại!"
    });
  }
};

export const verifyTokenCompany = async (req: AccountRequest, res: Response, next: NextFunction) => {
  try {
    const token = req.cookies.token;

    if (!token) {
      res.json({
        code: "error",
        message: "Vui lòng đăng nhập tài khoản nhà tuyển dụng!"
      });
      return;
    }

    const decoded = jwt.verify(token, getJwtSecret()) as jwt.JwtPayload;
    const { id, email, accountType, purpose } = decoded;

    if (purpose === "password_reset" || (accountType && accountType !== "company")) {
      res.json({
        code: "error",
        message: "Bạn không có quyền truy cập chức năng của nhà tuyển dụng!"
      });
      return;
    }

    const existAccount = await AccountCompany.findOne({
      _id: id,
      email: email,
      deleted: { $ne: true }
    });

    if (!existAccount) {
      if (!accountType) {
        res.json({
          code: "error",
          message: "Bạn không có quyền truy cập chức năng của nhà tuyển dụng!"
        });
      } else {
        clearTokenCookie(res);
        res.json({
          code: "error",
          message: "Token không hợp lệ!"
        });
      }
      return;
    }

    if (existAccount.status === "inactive") {
      clearTokenCookie(res);
      res.json({
        code: "error",
        message: "Tài khoản công ty của bạn đã bị khóa!"
      });
      return;
    }

    req.account = existAccount;
    req.accountType = "company";
    next();
  } catch (error) {
    clearTokenCookie(res);
    res.json({
      code: "error",
      message: "Token không hợp lệ!"
    });
  }
};

export const verifyResetTokenCompany = async (req: AccountRequest, res: Response, next: NextFunction) => {
  try {
    const resetToken = req.cookies.resetToken;

    if (!resetToken) {
      res.json({
        code: "error",
        message: "Phiên đặt lại mật khẩu không hợp lệ hoặc đã hết hạn!"
      });
      return;
    }

    const decoded = jwt.verify(resetToken, getJwtSecret()) as jwt.JwtPayload;
    const { id, email, accountType, purpose } = decoded;

    if (purpose !== "password_reset" || accountType !== "company") {
      clearResetTokenCookie(res);
      res.json({
        code: "error",
        message: "Phiên đặt lại mật khẩu không hợp lệ!"
      });
      return;
    }

    const existAccount = await AccountCompany.findOne({
      _id: id,
      email: email,
      deleted: { $ne: true },
      status: { $ne: "inactive" }
    });

    if (!existAccount) {
      clearResetTokenCookie(res);
      res.json({
        code: "error",
        message: "Tài khoản công ty không tồn tại hoặc đã bị khóa!"
      });
      return;
    }

    req.account = existAccount;
    req.accountType = "company";
    next();
  } catch (error) {
    clearResetTokenCookie(res);
    res.json({
      code: "error",
      message: "Phiên đặt lại mật khẩu đã hết hạn, vui lòng xác thực OTP lại!"
    });
  }
};

export const verifyTokenAdmin = async (req: AccountRequest, res: Response, next: NextFunction) => {
  try {
    const token = req.cookies.token;

    if (!token) {
      res.json({
        code: "error",
        message: "Vui lòng đăng nhập tài khoản quản trị!"
      });
      return;
    }

    const decoded = jwt.verify(token, getJwtSecret()) as jwt.JwtPayload;
    const { id, email, accountType, purpose } = decoded;

    if (purpose === "password_reset" || accountType !== "admin") {
      res.json({
        code: "error",
        message: "Bạn không có quyền truy cập trang quản trị!"
      });
      return;
    }

    const existAccount = await AccountAdmin.findOne({
      _id: id,
      email: email,
      deleted: { $ne: true },
      status: "active"
    });

    if (!existAccount) {
      clearTokenCookie(res);
      res.json({
        code: "error",
        message: "Token quản trị không hợp lệ!"
      });
      return;
    }

    req.account = existAccount;
    req.accountType = "admin";
    next();
  } catch (error) {
    clearTokenCookie(res);
    res.json({
      code: "error",
      message: "Token không hợp lệ!"
    });
  }
};

export const verifyTokenAny = async (req: AccountRequest, res: Response, next: NextFunction) => {
  try {
    const token = req.cookies.token;

    if (!token) {
      res.json({
        code: "error",
        message: "Vui lòng đăng nhập để thực hiện thao tác này!"
      });
      return;
    }

    const decoded = jwt.verify(token, getJwtSecret()) as jwt.JwtPayload;
    const { id, email, accountType, purpose } = decoded;

    if (purpose === "password_reset") {
      clearTokenCookie(res);
      res.json({
        code: "error",
        message: "Token không hợp lệ!"
      });
      return;
    }

    if (accountType === "user" || !accountType) {
      const user = await AccountUser.findOne({ _id: id, email, deleted: { $ne: true }, status: { $ne: "inactive" } });
      if (user) {
        req.account = user;
        req.accountType = "user";
        next();
        return;
      }
    }

    if (accountType === "company" || !accountType) {
      const company = await AccountCompany.findOne({ _id: id, email, deleted: { $ne: true }, status: { $ne: "inactive" } });
      if (company) {
        req.account = company;
        req.accountType = "company";
        next();
        return;
      }
    }

    if (accountType === "admin") {
      const admin = await AccountAdmin.findOne({ _id: id, email, deleted: { $ne: true }, status: "active" });
      if (admin) {
        req.account = admin;
        req.accountType = "admin";
        next();
        return;
      }
    }

    clearTokenCookie(res);
    res.json({
      code: "error",
      message: "Token không hợp lệ!"
    });
  } catch (error) {
    clearTokenCookie(res);
    res.json({
      code: "error",
      message: "Token không hợp lệ!"
    });
  }
};

export const optionalAuthUser = async (req: AccountRequest, res: Response, next: NextFunction) => {
  try {
    const token = req.cookies.token;
    if (token) {
      const decoded = jwt.verify(token, getJwtSecret()) as jwt.JwtPayload;
      const { id, email, accountType, purpose } = decoded;
      if (purpose !== "password_reset" && (!accountType || accountType === "user")) {
        const existUser = await AccountUser.findOne({
          _id: id,
          email: email,
          deleted: { $ne: true },
          status: { $ne: "inactive" }
        });
        if (existUser) {
          req.account = existUser;
          req.accountType = "user";
        }
      }
    }
  } catch (error) {
    // Bỏ qua nếu token không hợp lệ ở route công khai
  }
  next();
};
