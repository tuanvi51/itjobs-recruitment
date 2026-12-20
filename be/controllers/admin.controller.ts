import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import AccountAdmin from "../models/account-admin.model";
import AccountUser from "../models/account-user.model";
import AccountCompany from "../models/account-company.model";
import Job from "../models/job.model";
import CV from "../models/cv.model";
import City from "../models/city.model";
import SavedJob from "../models/saved-job.model";
import { AccountRequest } from "../interfaces/request.interface";
import { escapeRegex, getCookieOptions, getJwtSecret, isValidObjectId } from "../helpers/generate.helper";

export const loginPost = async (req: Request, res: Response) => {
  try {
    const email = `${req.body.email || ""}`.trim().toLowerCase();
    const password = `${req.body.password || ""}`;

    const existAdmin = await AccountAdmin.findOne({
      email: email,
      deleted: { $ne: true }
    });

    if (!existAdmin) {
      res.json({ code: "error", message: "Email quản trị không tồn tại!" });
      return;
    }

    if (existAdmin.status !== "active") {
      res.json({ code: "error", message: "Tài khoản quản trị đã bị khóa!" });
      return;
    }

    const isValid = await bcrypt.compare(password, `${existAdmin.password}`);
    if (!isValid) {
      res.json({ code: "error", message: "Mật khẩu không đúng!" });
      return;
    }

    const token = jwt.sign(
      {
        id: existAdmin.id,
        email: existAdmin.email,
        accountType: "admin"
      },
      getJwtSecret(),
      { expiresIn: "1d" }
    );

    res.cookie("token", token, {
      ...getCookieOptions(),
      maxAge: 24 * 60 * 60 * 1000
    });
    res.clearCookie("resetToken", getCookieOptions());

    res.json({
      code: "success",
      message: "Đăng nhập quản trị thành công!"
    });
  } catch (error) {
    console.log(error);
    res.json({ code: "error", message: "Đăng nhập thất bại!" });
  }
};

export const dashboard = async (req: AccountRequest, res: Response) => {
  try {
    const [totalUsers, totalCompanies, activeCompanies, totalJobs, totalCVs, totalCities] = await Promise.all([
      AccountUser.countDocuments({ deleted: { $ne: true } }),
      AccountCompany.countDocuments({ deleted: { $ne: true } }),
      AccountCompany.countDocuments({ deleted: { $ne: true }, status: { $ne: "inactive" } }),
      Job.countDocuments({ deleted: { $ne: true } }),
      CV.countDocuments({ deleted: { $ne: true }, deletedByCompany: { $ne: true } }),
      City.countDocuments({})
    ]);

    const recentCompanies = await AccountCompany.find({ deleted: { $ne: true } })
      .sort({ createdAt: "desc" })
      .limit(5)
      .select("companyName email status createdAt logo");

    const recentJobs = await Job.find({ deleted: { $ne: true } })
      .sort({ createdAt: "desc" })
      .limit(5);

    const companyIds = recentJobs
      .map((j) => j.companyId)
      .filter((id): id is string => isValidObjectId(id || ""));
    const companies = await AccountCompany.find({ _id: { $in: companyIds } }).select("companyName");
    const cMap = new Map<string, string>();
    for (const c of companies) cMap.set(c.id, c.companyName || "");

    res.json({
      code: "success",
      message: "Lấy thống kê thành công!",
      stats: {
        totalUsers,
        totalCompanies,
        activeCompanies,
        totalJobs,
        totalCVs,
        totalCities
      },
      recentCompanies: recentCompanies.map((c) => ({
        id: c.id,
        companyName: c.companyName || "",
        email: c.email || "",
        status: c.status || "active",
        logo: c.logo || "",
        createdAt: c.createdAt
      })),
      recentJobs: recentJobs.map((j) => ({
        id: j.id,
        title: j.title || "",
        companyName: cMap.get(j.companyId || "") || "",
        salaryMin: j.salaryMin || 0,
        salaryMax: j.salaryMax || 0,
        position: j.position || "",
        createdAt: j.createdAt
      }))
    });
  } catch (error) {
    console.log(error);
    res.json({ code: "error", message: "Không thể lấy thống kê hệ thống!" });
  }
};

export const listCompany = async (req: AccountRequest, res: Response) => {
  try {
    const find: any = { deleted: { $ne: true } };
    if (req.query.keyword) {
      const regex = new RegExp(escapeRegex(`${req.query.keyword}`.trim()), "i");
      find.$or = [{ companyName: regex }, { email: regex }];
    }
    if (req.query.status) {
      find.status = `${req.query.status}`;
    }

    const companies = await AccountCompany.find(find).sort({ createdAt: "desc" });
    const cities = await City.find({});
    const cityMap = new Map<string, string>();
    for (const c of cities) cityMap.set(c.id, c.name || "");

    const dataFinal = [];
    for (const c of companies) {
      const totalJob = await Job.countDocuments({ companyId: c.id, deleted: { $ne: true } });
      dataFinal.push({
        id: c.id,
        companyName: c.companyName || "",
        email: c.email || "",
        phone: c.phone || "",
        logo: c.logo || "",
        cityName: c.city ? (cityMap.get(c.city) || "") : "",
        status: c.status || "active",
        totalJob,
        createdAt: c.createdAt
      });
    }

    res.json({
      code: "success",
      message: "Lấy danh sách công ty thành công!",
      companyList: dataFinal
    });
  } catch (error) {
    console.log(error);
    res.json({ code: "error", message: "Lỗi khi lấy danh sách công ty!" });
  }
};

export const changeStatusCompanyPatch = async (req: AccountRequest, res: Response) => {
  try {
    const id = `${req.params.id || ""}`;
    if (!isValidObjectId(id)) {
      res.json({ code: "error", message: "Mã công ty không hợp lệ!" });
      return;
    }
    const status = req.body.status;
    const result = await AccountCompany.updateOne({ _id: id, deleted: { $ne: true } }, { status });
    if (result.matchedCount === 0) {
      res.json({ code: "error", message: "Không tìm thấy công ty!" });
      return;
    }
    res.json({
      code: "success",
      message: status === "active" ? "Đã mở khóa công ty!" : "Đã khóa tài khoản công ty!"
    });
  } catch (error) {
    console.log(error);
    res.json({ code: "error", message: "Cập nhật trạng thái công ty thất bại!" });
  }
};

export const listUser = async (req: AccountRequest, res: Response) => {
  try {
    const find: any = { deleted: { $ne: true } };
    if (req.query.keyword) {
      const regex = new RegExp(escapeRegex(`${req.query.keyword}`.trim()), "i");
      find.$or = [{ fullName: regex }, { email: regex }];
    }
    if (req.query.status) {
      find.status = `${req.query.status}`;
    }

    const users = await AccountUser.find(find).sort({ createdAt: "desc" });
    const dataFinal = users.map((u) => ({
      id: u.id,
      fullName: u.fullName || "",
      email: u.email || "",
      phone: u.phone || "",
      avatar: u.avatar || "",
      status: u.status || "active",
      createdAt: u.createdAt
    }));

    res.json({
      code: "success",
      message: "Lấy danh sách ứng viên thành công!",
      userList: dataFinal
    });
  } catch (error) {
    console.log(error);
    res.json({ code: "error", message: "Lỗi khi lấy danh sách ứng viên!" });
  }
};

export const changeStatusUserPatch = async (req: AccountRequest, res: Response) => {
  try {
    const id = `${req.params.id || ""}`;
    if (!isValidObjectId(id)) {
      res.json({ code: "error", message: "Mã ứng viên không hợp lệ!" });
      return;
    }
    const status = req.body.status;
    const result = await AccountUser.updateOne({ _id: id, deleted: { $ne: true } }, { status });
    if (result.matchedCount === 0) {
      res.json({ code: "error", message: "Không tìm thấy ứng viên!" });
      return;
    }
    res.json({
      code: "success",
      message: status === "active" ? "Đã mở khóa tài khoản ứng viên!" : "Đã khóa tài khoản ứng viên!"
    });
  } catch (error) {
    console.log(error);
    res.json({ code: "error", message: "Cập nhật trạng thái ứng viên thất bại!" });
  }
};

export const listJob = async (req: AccountRequest, res: Response) => {
  try {
    const find: any = { deleted: { $ne: true } };
    if (req.query.keyword) {
      find.title = new RegExp(escapeRegex(`${req.query.keyword}`.trim()), "i");
    }

    const jobs = await Job.find(find).sort({ createdAt: "desc" });
    const companies = await AccountCompany.find({}).select("companyName");
    const cMap = new Map<string, string>();
    for (const c of companies) cMap.set(c.id, c.companyName || "");

    const dataFinal = jobs.map((j) => ({
      id: j.id,
      title: j.title || "",
      companyName: cMap.get(j.companyId || "") || "",
      salaryMin: j.salaryMin || 0,
      salaryMax: j.salaryMax || 0,
      position: j.position || "",
      workingForm: j.workingForm || "",
      views: j.views || 0,
      createdAt: j.createdAt
    }));

    res.json({
      code: "success",
      message: "Lấy danh sách việc làm thành công!",
      jobList: dataFinal
    });
  } catch (error) {
    console.log(error);
    res.json({ code: "error", message: "Lỗi khi lấy danh sách việc làm!" });
  }
};

export const deleteJobDel = async (req: AccountRequest, res: Response) => {
  try {
    const id = `${req.params.id || ""}`;
    if (!isValidObjectId(id)) {
      res.json({ code: "error", message: "Mã tin tuyển dụng không hợp lệ!" });
      return;
    }
    const result = await Job.updateOne(
      { _id: id, deleted: { $ne: true } },
      { deleted: true, deletedBy: "admin", deletedAt: new Date() }
    );
    if (result.matchedCount === 0) {
      res.json({ code: "error", message: "Không tìm thấy tin tuyển dụng!" });
      return;
    }
    await SavedJob.deleteMany({ jobId: id });
    res.json({ code: "success", message: "Đã ẩn/xóa tin tuyển dụng!" });
  } catch (error) {
    console.log(error);
    res.json({ code: "error", message: "Xóa tin tuyển dụng thất bại!" });
  }
};

export const listCity = async (req: AccountRequest, res: Response) => {
  try {
    const cityList = await City.find({}).sort({ name: 1 });
    res.json({ code: "success", message: "Thành công!", cityList });
  } catch (error) {
    console.log(error);
    res.json({ code: "error", message: "Lỗi lấy danh sách thành phố!" });
  }
};

export const createCityPost = async (req: AccountRequest, res: Response) => {
  try {
    const name = `${req.body.name || ""}`.trim();
    const exist = await City.findOne({ name: new RegExp(`^${escapeRegex(name)}$`, "i") });
    if (exist) {
      res.json({ code: "error", message: "Thành phố này đã tồn tại!" });
      return;
    }
    await City.create({ name });
    res.json({ code: "success", message: "Thêm thành phố thành công!" });
  } catch (error) {
    console.log(error);
    res.json({ code: "error", message: "Thêm thành phố thất bại!" });
  }
};

export const editCityPatch = async (req: AccountRequest, res: Response) => {
  try {
    const id = `${req.params.id || ""}`;
    if (!isValidObjectId(id)) {
      res.json({ code: "error", message: "Mã thành phố không hợp lệ!" });
      return;
    }
    const name = `${req.body.name || ""}`.trim();
    const duplicate = await City.findOne({
      _id: { $ne: id },
      name: new RegExp(`^${escapeRegex(name)}$`, "i")
    });
    if (duplicate) {
      res.json({ code: "error", message: "Thành phố này đã tồn tại!" });
      return;
    }
    const result = await City.updateOne({ _id: id }, { name });
    if (result.matchedCount === 0) {
      res.json({ code: "error", message: "Không tìm thấy thành phố!" });
      return;
    }
    res.json({ code: "success", message: "Cập nhật thành phố thành công!" });
  } catch (error) {
    console.log(error);
    res.json({ code: "error", message: "Cập nhật thành phố thất bại!" });
  }
};

export const deleteCityDel = async (req: AccountRequest, res: Response) => {
  try {
    const id = `${req.params.id || ""}`;
    if (!isValidObjectId(id)) {
      res.json({ code: "error", message: "Mã thành phố không hợp lệ!" });
      return;
    }
    const inUse = await AccountCompany.findOne({ city: id, deleted: { $ne: true } }).select("_id");
    if (inUse) {
      res.json({ code: "error", message: "Không thể xóa thành phố đang có công ty sử dụng!" });
      return;
    }
    const result = await City.deleteOne({ _id: id });
    if (result.deletedCount === 0) {
      res.json({ code: "error", message: "Không tìm thấy thành phố!" });
      return;
    }
    res.json({ code: "success", message: "Xóa thành phố thành công!" });
  } catch (error) {
    console.log(error);
    res.json({ code: "error", message: "Xóa thành phố thất bại!" });
  }
};
