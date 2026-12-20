import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import AccountUser from "../models/account-user.model";
import AccountCompany from "../models/account-company.model";
import AccountAdmin from "../models/account-admin.model";
import { getCookieOptions, getJwtSecret } from "../helpers/generate.helper";

export const check = async (req: Request, res: Response) => {
  try {
    const token = req.cookies.token;

    if (!token) {
      res.json({
        code: "error",
        message: "Token không hợp lệ!"
      });
      return;
    }

    const decoded = jwt.verify(token, getJwtSecret()) as jwt.JwtPayload;
    const { id, email, accountType, purpose } = decoded;

    if (purpose === "password_reset") {
      res.clearCookie("token", getCookieOptions());
      res.json({
        code: "error",
        message: "Token không hợp lệ!"
      });
      return;
    }

    // Kiểm tra Admin
    if (accountType === "admin") {
      const existAdmin = await AccountAdmin.findOne({
        _id: id,
        email: email,
        deleted: { $ne: true },
        status: "active"
      });

      if (existAdmin) {
        res.json({
          code: "success",
          message: "Token hợp lệ!",
          accountType: "admin",
          infoAdmin: {
            id: existAdmin.id,
            fullName: existAdmin.fullName || "",
            email: existAdmin.email || "",
            avatar: existAdmin.avatar || ""
          }
        });
        return;
      }
    }

    // Tìm user
    if (!accountType || accountType === "user") {
      const existAccountUser = await AccountUser.findOne({
        _id: id,
        email: email,
        deleted: { $ne: true },
        status: { $ne: "inactive" }
      });

      if (existAccountUser) {
        const infoUser = {
          id: existAccountUser.id,
          fullName: existAccountUser.fullName || "",
          email: existAccountUser.email || "",
          avatar: existAccountUser.avatar || "",
          phone: existAccountUser.phone || "",
        };

        res.json({
          code: "success",
          message: "Token hợp lệ!",
          accountType: "user",
          infoUser: infoUser
        });
        return;
      }
    }

    // Tìm company
    if (!accountType || accountType === "company") {
      const existAccountCompany = await AccountCompany.findOne({
        _id: id,
        email: email,
        deleted: { $ne: true },
        status: { $ne: "inactive" }
      });

      if (existAccountCompany) {
        const infoCompany = {
          id: existAccountCompany.id,
          companyName: existAccountCompany.companyName || "",
          email: existAccountCompany.email || "",
          city: existAccountCompany.city || "",
          address: existAccountCompany.address || "",
          companyModel: existAccountCompany.companyModel || "",
          companyEmployees: existAccountCompany.companyEmployees || "",
          workingTime: existAccountCompany.workingTime || "",
          workOvertime: existAccountCompany.workOvertime || "",
          description: existAccountCompany.description || "",
          logo: existAccountCompany.logo || "",
          phone: existAccountCompany.phone || "",
        };

        res.json({
          code: "success",
          message: "Token hợp lệ!",
          accountType: "company",
          infoCompany: infoCompany
        });
        return;
      }
    }

    res.clearCookie("token", getCookieOptions());
    res.json({
      code: "error",
      message: "Token không hợp lệ!"
    });
  } catch (error) {
    res.clearCookie("token", getCookieOptions());
    res.json({
      code: "error",
      message: "Token không hợp lệ!"
    });
  }
};

export const logout = async (req: Request, res: Response) => {
  const cookieOptions = getCookieOptions();
  res.clearCookie("token", cookieOptions);
  res.clearCookie("resetToken", cookieOptions);
  res.json({
    code: "success",
    message: "Đã đăng xuất!"
  });
};
