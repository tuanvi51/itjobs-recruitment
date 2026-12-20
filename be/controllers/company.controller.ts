import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { AccountRequest } from "../interfaces/request.interface";
import AccountCompany from "../models/account-company.model";
import Job from "../models/job.model";
import City from "../models/city.model";
import CV from "../models/cv.model";
import ForgotPassword from "../models/forgot-password.model";
import SavedJob from "../models/saved-job.model";
import { escapeHtml, escapeRegex, generateRandomNumber, getCookieOptions, getJwtSecret, isValidObjectId, sanitizeHtml } from "../helpers/generate.helper";
import { sendMail } from "../helpers/mail.helper";

const signTokenAndSetCookie = (res: Response, id: string, email: string) => {
  const token = jwt.sign(
    {
      id: id,
      email: email,
      accountType: "company"
    },
    getJwtSecret(),
    { expiresIn: "1d" }
  );

  res.cookie("token", token, {
    ...getCookieOptions(),
    maxAge: 24 * 60 * 60 * 1000
  });
};

const signResetTokenAndSetCookie = (res: Response, id: string, email: string) => {
  const resetToken = jwt.sign(
    {
      id: id,
      email: email,
      accountType: "company",
      purpose: "password_reset"
    },
    getJwtSecret(),
    { expiresIn: "10m" }
  );

  res.cookie("resetToken", resetToken, {
    ...getCookieOptions(),
    maxAge: 10 * 60 * 1000
  });
};

export const registerPost = async (req: Request, res: Response) => {
  try {
    const companyName = `${req.body.companyName || ""}`.trim();
    const email = `${req.body.email || ""}`.trim().toLowerCase();
    const password = `${req.body.password || ""}`;

    const existAccount = await AccountCompany.findOne({
      email: email,
      deleted: { $ne: true }
    });

    if (existAccount) {
      res.json({
        code: "error",
        message: "Email đã tồn tại trong hệ thống!"
      });
      return;
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newAccount = new AccountCompany({
      companyName: companyName,
      email: email,
      password: hashedPassword,
      status: "active"
    });

    await newAccount.save();

    res.json({
      code: "success",
      message: "Đăng ký tài khoản thành công!"
    });
  } catch (error) {
    console.log(error);
    res.json({
      code: "error",
      message: "Đăng ký tài khoản thất bại!"
    });
  }
};

export const loginPost = async (req: Request, res: Response) => {
  try {
    const email = `${req.body.email || ""}`.trim().toLowerCase();
    const password = `${req.body.password || ""}`;

    const existAccount = await AccountCompany.findOne({
      email: email,
      deleted: { $ne: true }
    });

    if (!existAccount) {
      res.json({
        code: "error",
        message: "Email không tồn tại trong hệ thống!"
      });
      return;
    }

    if (existAccount.status === "inactive") {
      res.json({
        code: "error",
        message: "Tài khoản công ty của bạn đã bị khóa!"
      });
      return;
    }

    const isPasswordValid = await bcrypt.compare(password, `${existAccount.password}`);
    if (!isPasswordValid) {
      res.json({
        code: "error",
        message: "Mật khẩu không đúng!"
      });
      return;
    }

    signTokenAndSetCookie(res, existAccount.id, existAccount.email || email);
    res.clearCookie("resetToken", getCookieOptions());

    res.json({
      code: "success",
      message: "Đăng nhập thành công!",
    });
  } catch (error) {
    console.log(error);
    res.json({
      code: "error",
      message: "Đăng nhập thất bại!"
    });
  }
};

export const profilePatch = async (req: AccountRequest, res: Response) => {
  try {
    const email = `${req.body.email || ""}`.trim().toLowerCase();

    if (email !== req.account.email) {
      const existEmail = await AccountCompany.findOne({
        email: email,
        _id: { $ne: req.account.id },
        deleted: { $ne: true }
      });
      if (existEmail) {
        res.json({
          code: "error",
          message: "Email này đã được sử dụng bởi công ty khác!"
        });
        return;
      }
    }

    const cityId = `${req.body.city || ""}`.trim();
    if (cityId) {
      if (!isValidObjectId(cityId)) {
        res.json({
          code: "error",
          message: "Thành phố không hợp lệ!"
        });
        return;
      }
      const existCity = await City.findOne({ _id: cityId });
      if (!existCity) {
        res.json({
          code: "error",
          message: "Thành phố không tồn tại!"
        });
        return;
      }
    }

    const updateData: any = {
      companyName: `${req.body.companyName || ""}`.trim(),
      email: email,
      city: cityId,
      address: `${req.body.address || ""}`.trim(),
      companyModel: `${req.body.companyModel || ""}`.trim(),
      companyEmployees: `${req.body.companyEmployees || ""}`.trim(),
      workingTime: `${req.body.workingTime || ""}`.trim(),
      workOvertime: `${req.body.workOvertime || ""}`.trim(),
      description: sanitizeHtml(`${req.body.description || ""}`),
      phone: `${req.body.phone || ""}`.trim()
    };

    if (req.file && req.file.path) {
      updateData.logo = req.file.path;
    } else if (req.body.logo === "" || req.body.logo === "null") {
      updateData.logo = "";
    }

    await AccountCompany.updateOne({ _id: req.account.id }, updateData);

    if (email !== req.account.email) {
      signTokenAndSetCookie(res, req.account.id, email);
    }

    res.json({
      code: "success",
      message: "Cập nhật thành công!"
    });
  } catch (error) {
    console.log(error);
    res.json({
      code: "error",
      message: "Cập nhật thất bại!"
    });
  }
};

export const changePasswordPatch = async (req: AccountRequest, res: Response) => {
  try {
    const { oldPassword, newPassword } = req.body;

    const isPasswordValid = await bcrypt.compare(oldPassword, `${req.account.password}`);
    if (!isPasswordValid) {
      res.json({
        code: "error",
        message: "Mật khẩu hiện tại không đúng!"
      });
      return;
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    await AccountCompany.updateOne({ _id: req.account.id }, { password: hashedPassword });

    res.json({
      code: "success",
      message: "Đổi mật khẩu thành công!"
    });
  } catch (error) {
    console.log(error);
    res.json({
      code: "error",
      message: "Đổi mật khẩu thất bại!"
    });
  }
};

export const forgotPasswordPost = async (req: Request, res: Response) => {
  try {
    const email = `${req.body.email || ""}`.trim().toLowerCase();

    const existAccount = await AccountCompany.findOne({
      email: email,
      deleted: { $ne: true },
      status: { $ne: "inactive" }
    });

    if (!existAccount) {
      res.json({
        code: "error",
        message: "Email công ty không tồn tại trong hệ thống!"
      });
      return;
    }

    const existEmailInForgot = await ForgotPassword.findOne({
      email: email,
      accountType: "company",
      expireAt: { $gt: new Date() }
    });

    if (existEmailInForgot) {
      res.json({
        code: "error",
        message: "Vui lòng gửi lại yêu cầu sau 5 phút!"
      });
      return;
    }

    await ForgotPassword.deleteMany({ email: email, accountType: "company" });

    const otp = generateRandomNumber(6);
    const newRecord = new ForgotPassword({
      email: email,
      otp: otp,
      accountType: "company",
      attempts: 0,
      expireAt: new Date(Date.now() + 5 * 60 * 1000)
    });
    await newRecord.save();

    const mailSent = await sendMail(
      email,
      "[ITJobs] Mã OTP lấy lại mật khẩu nhà tuyển dụng",
      `<p>Mã OTP xác thực của bạn là: <b style="color: green; font-size: 20px;">${otp}</b></p>
       <p>Mã có hiệu lực trong 5 phút. Vui lòng không chia sẻ cho bất kỳ ai.</p>`
    );

    if (!mailSent) {
      await ForgotPassword.deleteOne({ _id: newRecord.id });
      res.json({
        code: "error",
        message: "Hệ thống chưa thể gửi email OTP lúc này, vui lòng thử lại sau!"
      });
      return;
    }

    res.json({
      code: "success",
      message: "Đã gửi mã OTP qua email của công ty!"
    });
  } catch (error) {
    console.log(error);
    res.json({
      code: "error",
      message: "Gửi yêu cầu thất bại!"
    });
  }
};

export const otpPasswordPost = async (req: Request, res: Response) => {
  try {
    const email = `${req.body.email || ""}`.trim().toLowerCase();
    const otp = `${req.body.otp || ""}`.trim();

    const now = new Date();
    const consumedRecord = await ForgotPassword.findOneAndDelete({
      email: email,
      otp: otp,
      accountType: "company",
      attempts: { $lt: 5 },
      expireAt: { $gt: now }
    });

    if (!consumedRecord) {
      const updated = await ForgotPassword.findOneAndUpdate(
        { email: email, accountType: "company", expireAt: { $gt: now } },
        { $inc: { attempts: 1 } },
        { new: true }
      );

      if (updated && (updated.attempts || 0) >= 5) {
        await ForgotPassword.deleteOne({ _id: updated.id });
        res.json({
          code: "error",
          message: "Bạn đã nhập sai OTP quá 5 lần. Vui lòng yêu cầu mã mới!"
        });
        return;
      }

      res.json({
        code: "error",
        message: "Mã OTP không chính xác hoặc đã hết hạn!"
      });
      return;
    }

    const account = await AccountCompany.findOne({
      email: email,
      deleted: { $ne: true },
      status: { $ne: "inactive" }
    });

    if (!account) {
      res.json({
        code: "error",
        message: "Tài khoản công ty không tồn tại hoặc đã bị khóa!"
      });
      return;
    }

    signResetTokenAndSetCookie(res, account.id, account.email || email);

    res.json({
      code: "success",
      message: "Xác thực OTP thành công!"
    });
  } catch (error) {
    console.log(error);
    res.json({
      code: "error",
      message: "Xác thực OTP thất bại!"
    });
  }
};

export const resetPasswordPost = async (req: AccountRequest, res: Response) => {
  try {
    const { password } = req.body;
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    await AccountCompany.updateOne({ _id: req.account.id }, { password: hashedPassword });
    res.clearCookie("resetToken", getCookieOptions());

    res.json({
      code: "success",
      message: "Đặt lại mật khẩu thành công!"
    });
  } catch (error) {
    console.log(error);
    res.json({
      code: "error",
      message: "Đặt lại mật khẩu thất bại!"
    });
  }
};

// Phase 4: Company Dashboard
export const dashboard = async (req: AccountRequest, res: Response) => {
  try {
    const companyId = req.account.id;

    const activeJobs = await Job.find({ companyId, deleted: { $ne: true } });
    const trashJobCount = await Job.countDocuments({ companyId, deleted: true, deletedBy: { $ne: "admin" } });
    const allJobs = await Job.find({ companyId });
    const allJobIds = allJobs.map((j) => j.id);

    const baseCvFilter = {
      jobId: { $in: allJobIds },
      deleted: { $ne: true },
      deletedByCompany: { $ne: true }
    };

    const [totalCV, unviewedCV, approvedCV, rejectedCV, recentCVRecords] = await Promise.all([
      CV.countDocuments(baseCvFilter),
      CV.countDocuments({ ...baseCvFilter, viewed: false }),
      CV.countDocuments({ ...baseCvFilter, status: "approved" }),
      CV.countDocuments({ ...baseCvFilter, status: "rejected" }),
      CV.find(baseCvFilter).sort({ createdAt: "desc" }).limit(5)
    ]);

    const jobTitleMap = new Map<string, string>();
    for (const j of allJobs) {
      jobTitleMap.set(j.id, j.title || "");
    }

    const recentCVs = recentCVRecords.map((cv) => ({
      id: cv.id,
      fullName: cv.fullName || "",
      email: cv.email || "",
      phone: cv.phone || "",
      jobTitle: jobTitleMap.get(cv.jobId || "") || "Tin đã xóa",
      viewed: cv.viewed || false,
      status: cv.status || "initial",
      createdAt: cv.createdAt
    }));

    const totalViews = activeJobs.reduce((sum, j) => sum + (j.views || 0), 0);

    res.json({
      code: "success",
      message: "Lấy thống kê thành công!",
      stats: {
        totalJobs: activeJobs.length,
        trashJobs: trashJobCount,
        totalViews: totalViews,
        totalCV: totalCV,
        unviewedCV: unviewedCV,
        approvedCV: approvedCV,
        rejectedCV: rejectedCV
      },
      recentCVs: recentCVs
    });
  } catch (error) {
    console.log(error);
    res.json({
      code: "error",
      message: "Không thể lấy thống kê dashboard!"
    });
  }
};

export const createJobPost = async (req: AccountRequest, res: Response) => {
  try {
    const technologies = req.body.technologies
      ? `${req.body.technologies}`.split(",").map((item: string) => item.trim()).filter(Boolean)
      : [];

    const images: string[] = [];
    if (req.files && Array.isArray(req.files)) {
      for (const file of req.files) {
        if (file.path) images.push(file.path);
      }
    }

    const newRecord = new Job({
      companyId: req.account.id,
      title: `${req.body.title || ""}`.trim(),
      salaryMin: req.body.salaryMin ? parseInt(`${req.body.salaryMin}`) || 0 : 0,
      salaryMax: req.body.salaryMax ? parseInt(`${req.body.salaryMax}`) || 0 : 0,
      position: `${req.body.position || ""}`.trim(),
      workingForm: `${req.body.workingForm || ""}`.trim(),
      technologies: technologies,
      description: sanitizeHtml(`${req.body.description || ""}`),
      images: images,
      deleted: false
    });
    await newRecord.save();

    res.json({
      code: "success",
      message: "Tạo công việc thành công!"
    });
  } catch (error) {
    console.log(error);
    res.json({
      code: "error",
      message: "Tạo công việc thất bại!"
    });
  }
};

export const listJob = async (req: AccountRequest, res: Response) => {
  try {
    const find: any = {
      companyId: req.account.id,
      deleted: { $ne: true }
    };

    if (req.query.keyword) {
      const regex = new RegExp(escapeRegex(`${req.query.keyword}`.trim()), "i");
      find.title = regex;
    }

    if (req.query.position) {
      find.position = `${req.query.position}`;
    }

    if (req.query.workingForm) {
      find.workingForm = `${req.query.workingForm}`;
    }

    let limitItems = 6;
    if (req.query.limitItems) {
      const parsed = parseInt(`${req.query.limitItems}`);
      if (!isNaN(parsed) && parsed > 0 && parsed <= 50) {
        limitItems = parsed;
      }
    }

    let page = 1;
    if (req.query.page) {
      const currentPage = parseInt(`${req.query.page}`);
      if (!isNaN(currentPage) && currentPage > 0) {
        page = currentPage;
      }
    }

    const totalRecord = await Job.countDocuments(find);
    const totalPage = Math.ceil(totalRecord / limitItems);
    if (page > totalPage && totalPage !== 0) {
      page = totalPage;
    }
    const skip = (page - 1) * limitItems;

    const jobs = await Job
      .find(find)
      .sort({ createdAt: "desc" })
      .limit(limitItems)
      .skip(skip);

    const city = isValidObjectId(req.account.city || "") ? await City.findOne({ _id: req.account.city }) : null;

    const dataFinal = [];
    for (const item of jobs) {
      const cvCount = await CV.countDocuments({
        jobId: item.id,
        deleted: { $ne: true },
        deletedByCompany: { $ne: true }
      });
      dataFinal.push({
        id: item.id,
        companyLogo: req.account.logo || "",
        title: item.title || "",
        companyName: req.account.companyName || "",
        salaryMin: item.salaryMin || 0,
        salaryMax: item.salaryMax || 0,
        position: item.position || "",
        workingForm: item.workingForm || "",
        companyCity: city?.name || "",
        technologies: item.technologies || [],
        views: item.views || 0,
        cvCount: cvCount
      });
    }

    res.json({
      code: "success",
      message: "Lấy danh sách công việc thành công!",
      jobs: dataFinal,
      totalPage: totalPage,
      totalRecord: totalRecord,
      currentPage: page
    });
  } catch (error) {
    console.log(error);
    res.json({
      code: "error",
      message: "Không thể lấy danh sách công việc!"
    });
  }
};

export const editJob = async (req: AccountRequest, res: Response) => {
  try {
    const id = `${req.params.id || ""}`;
    if (!isValidObjectId(id)) {
      res.json({
        code: "error",
        message: "Id không hợp lệ!"
      });
      return;
    }

    const jobDetail = await Job.findOne({
      _id: id,
      companyId: req.account.id,
      deleted: { $ne: true }
    });

    if (!jobDetail) {
      res.json({
        code: "error",
        message: "Id không hợp lệ!"
      });
      return;
    }

    res.json({
      code: "success",
      message: "Thành công!",
      jobDetail: jobDetail
    });
  } catch (error) {
    console.log(error);
    res.json({
      code: "error",
      message: "Id không hợp lệ!"
    });
  }
};

export const editJobPatch = async (req: AccountRequest, res: Response) => {
  try {
    const id = `${req.params.id || ""}`;
    if (!isValidObjectId(id)) {
      res.json({
        code: "error",
        message: "Id không hợp lệ!"
      });
      return;
    }

    const jobDetail = await Job.findOne({
      _id: id,
      companyId: req.account.id,
      deleted: { $ne: true }
    });

    if (!jobDetail) {
      res.json({
        code: "error",
        message: "Id không hợp lệ!"
      });
      return;
    }

    const technologies = req.body.technologies
      ? `${req.body.technologies}`.split(",").map((item: string) => item.trim()).filter(Boolean)
      : [];

    const updateData: any = {
      title: `${req.body.title || ""}`.trim(),
      salaryMin: req.body.salaryMin ? parseInt(`${req.body.salaryMin}`) || 0 : 0,
      salaryMax: req.body.salaryMax ? parseInt(`${req.body.salaryMax}`) || 0 : 0,
      position: `${req.body.position || ""}`.trim(),
      workingForm: `${req.body.workingForm || ""}`.trim(),
      technologies: technologies,
      description: sanitizeHtml(`${req.body.description || ""}`)
    };

    // Giữ lại ảnh cũ hợp lệ (thuộc tin hiện tại) và giới hạn tối đa 8 ảnh
    const newUploadedImages: string[] = [];
    if (req.files && Array.isArray(req.files) && req.files.length > 0) {
      for (const file of req.files) {
        if (file.path) newUploadedImages.push(file.path);
      }
    }

    if (req.body.keepImages !== undefined) {
      const existingSet = new Set(jobDetail.images || []);
      let kept: string[] = [];
      try {
        const parsed = JSON.parse(`${req.body.keepImages}`);
        if (Array.isArray(parsed)) {
          kept = Array.from(new Set(parsed.filter((x) => typeof x === "string" && existingSet.has(x))));
        } else {
          kept = jobDetail.images || [];
        }
      } catch {
        kept = jobDetail.images || [];
      }
      updateData.images = [...kept, ...newUploadedImages].slice(0, 8);
    } else if (newUploadedImages.length > 0) {
      updateData.images = newUploadedImages.slice(0, 8);
    }

    await Job.updateOne({
      _id: id,
      companyId: req.account.id
    }, updateData);

    res.json({
      code: "success",
      message: "Cập nhật thành công!"
    });
  } catch (error) {
    console.log(error);
    res.json({
      code: "error",
      message: "Id không hợp lệ!"
    });
  }
};

// Xóa mềm Job
export const deleteJobDel = async (req: AccountRequest, res: Response) => {
  try {
    const id = `${req.params.id || ""}`;
    if (!isValidObjectId(id)) {
      res.json({
        code: "error",
        message: "Id không hợp lệ!"
      });
      return;
    }

    const jobDetail = await Job.findOne({
      _id: id,
      companyId: req.account.id,
      deleted: { $ne: true }
    });

    if (!jobDetail) {
      res.json({
        code: "error",
        message: "Id không hợp lệ!"
      });
      return;
    }

    await Job.updateOne({
      _id: id,
      companyId: req.account.id
    }, {
      deleted: true,
      deletedBy: "company",
      deletedAt: new Date()
    });

    res.json({
      code: "success",
      message: "Đã chuyển công việc vào thùng rác!"
    });
  } catch (error) {
    console.log(error);
    res.json({
      code: "error",
      message: "Id không hợp lệ!"
    });
  }
};

// Thùng rác Job (giống Prj1)
export const trashJobList = async (req: AccountRequest, res: Response) => {
  try {
    const find = {
      companyId: req.account.id,
      deleted: true,
      deletedBy: { $ne: "admin" }
    };

    const jobs = await Job.find(find).sort({ deletedAt: "desc" });
    const city = isValidObjectId(req.account.city || "") ? await City.findOne({ _id: req.account.city }) : null;

    const dataFinal = jobs.map((item) => ({
      id: item.id,
      companyLogo: req.account.logo || "",
      title: item.title || "",
      companyName: req.account.companyName || "",
      salaryMin: item.salaryMin || 0,
      salaryMax: item.salaryMax || 0,
      position: item.position || "",
      workingForm: item.workingForm || "",
      companyCity: city?.name || "",
      technologies: item.technologies || [],
      deletedAt: item.deletedAt
    }));

    res.json({
      code: "success",
      message: "Lấy thùng rác việc làm thành công!",
      jobs: dataFinal
    });
  } catch (error) {
    console.log(error);
    res.json({
      code: "error",
      message: "Không thể lấy thùng rác việc làm!"
    });
  }
};

export const undoJobPatch = async (req: AccountRequest, res: Response) => {
  try {
    const id = `${req.params.id || ""}`;
    if (!isValidObjectId(id)) {
      res.json({ code: "error", message: "Id không hợp lệ!" });
      return;
    }
    const exist = await Job.findOne({
      _id: id,
      companyId: req.account.id,
      deleted: true,
      deletedBy: { $ne: "admin" }
    });
    if (!exist) {
      res.json({ code: "error", message: "Không tìm thấy công việc trong thùng rác!" });
      return;
    }

    await Job.updateOne({ _id: id, companyId: req.account.id }, { deleted: false, deletedBy: "", deletedAt: null });

    res.json({
      code: "success",
      message: "Khôi phục công việc thành công!"
    });
  } catch (error) {
    console.log(error);
    res.json({ code: "error", message: "Khôi phục công việc thất bại!" });
  }
};

export const destroyJobDel = async (req: AccountRequest, res: Response) => {
  try {
    const id = `${req.params.id || ""}`;
    if (!isValidObjectId(id)) {
      res.json({ code: "error", message: "Id không hợp lệ!" });
      return;
    }
    const exist = await Job.findOne({
      _id: id,
      companyId: req.account.id,
      deleted: true,
      deletedBy: { $ne: "admin" }
    });
    if (!exist) {
      res.json({ code: "error", message: "Không tìm thấy công việc trong thùng rác!" });
      return;
    }

    await Promise.all([
      Job.deleteOne({ _id: id, companyId: req.account.id }),
      SavedJob.deleteMany({ jobId: id }),
      CV.updateMany({ jobId: id }, { deletedByCompany: true })
    ]);

    res.json({
      code: "success",
      message: "Đã xóa vĩnh viễn công việc!"
    });
  } catch (error) {
    console.log(error);
    res.json({ code: "error", message: "Xóa vĩnh viễn thất bại!" });
  }
};

export const list = async (req: Request, res: Response) => {
  try {
    const find: any = {
      deleted: { $ne: true },
      status: { $ne: "inactive" }
    };

    if (req.query.keyword) {
      find.companyName = new RegExp(escapeRegex(`${req.query.keyword}`.trim()), "i");
    }

    if (req.query.city) {
      const city = await City.findOne({
        name: new RegExp(`^${escapeRegex(`${req.query.city}`.trim())}$`, "i")
      });
      if (city) {
        find.city = city.id;
      } else {
        find.city = "__NOT_FOUND__";
      }
    }

    let limitItems = 9;
    if (req.query.limitItems) {
      const parsed = parseInt(`${req.query.limitItems}`);
      if (!isNaN(parsed) && parsed > 0 && parsed <= 50) {
        limitItems = parsed;
      }
    }

    let page = 1;
    if (req.query.page) {
      const currentPage = parseInt(`${req.query.page}`);
      if (!isNaN(currentPage) && currentPage > 0) {
        page = currentPage;
      }
    }

    const totalRecord = await AccountCompany.countDocuments(find);
    const totalPage = Math.ceil(totalRecord / limitItems);
    if (page > totalPage && totalPage !== 0) {
      page = totalPage;
    }
    const skip = (page - 1) * limitItems;

    const companyList = await AccountCompany
      .find(find)
      .sort({ createdAt: "desc" })
      .limit(limitItems)
      .skip(skip);

    const cities = await City.find({});
    const cityMap = new Map<string, string>();
    for (const c of cities) {
      cityMap.set(c.id, c.name || "");
    }

    const companyListFinal = [];

    for (const item of companyList) {
      const totalJob = await Job.countDocuments({
        companyId: item.id,
        deleted: { $ne: true }
      });

      companyListFinal.push({
        id: item.id,
        logo: item.logo || "",
        companyName: item.companyName || "",
        cityName: item.city ? (cityMap.get(item.city) || "") : "",
        totalJob: totalJob
      });
    }

    res.json({
      code: "success",
      message: "Thành công!",
      companyList: companyListFinal,
      totalPage: totalPage,
      totalRecord: totalRecord,
      currentPage: page
    });
  } catch (error) {
    console.log(error);
    res.json({
      code: "error",
      message: "Không thể lấy danh sách công ty!"
    });
  }
};

export const detail = async (req: Request, res: Response) => {
  try {
    const id = `${req.params.id || ""}`;
    if (!isValidObjectId(id)) {
      res.json({
        code: "error",
        message: "Id không hợp lệ!"
      });
      return;
    }

    const record = await AccountCompany.findOne({
      _id: id,
      deleted: { $ne: true },
      status: { $ne: "inactive" }
    });

    if (!record) {
      res.json({
        code: "error",
        message: "Không tìm thấy công ty!"
      });
      return;
    }

    const city = isValidObjectId(record.city || "") ? await City.findOne({ _id: record.city }) : null;

    const companyDetail = {
      id: record.id,
      logo: record.logo || "",
      companyName: record.companyName || "",
      address: record.address || "",
      cityName: city?.name || "",
      companyModel: record.companyModel || "",
      companyEmployees: record.companyEmployees || "",
      workingTime: record.workingTime || "",
      workOvertime: record.workOvertime || "",
      description: record.description || "",
    };

    const jobList = await Job
      .find({
        companyId: record.id,
        deleted: { $ne: true }
      })
      .sort({ createdAt: "desc" });

    const dataFinal = jobList.map((item) => ({
      id: item.id,
      companyLogo: record.logo || "",
      title: item.title || "",
      companyName: record.companyName || "",
      salaryMin: item.salaryMin || 0,
      salaryMax: item.salaryMax || 0,
      position: item.position || "",
      workingForm: item.workingForm || "",
      companyCity: city?.name || "",
      technologies: item.technologies || [],
    }));

    res.json({
      code: "success",
      message: "Thành công!",
      companyDetail: companyDetail,
      jobList: dataFinal
    });
  } catch (error) {
    console.log(error);
    res.json({
      code: "error",
      message: "Id không hợp lệ!"
    });
  }
};

export const listCV = async (req: AccountRequest, res: Response) => {
  try {
    const companyId = req.account.id;

    const listJob = await Job.find({ companyId: companyId });
    const listJobId = listJob.map((item) => item.id);
    const jobMap = new Map<string, any>();
    for (const j of listJob) {
      jobMap.set(j.id, j);
    }

    const find: any = {
      jobId: { $in: listJobId },
      deleted: { $ne: true },
      deletedByCompany: { $ne: true }
    };

    if (req.query.jobId) {
      const requestedJobId = `${req.query.jobId}`.trim();
      if (listJobId.includes(requestedJobId)) {
        find.jobId = requestedJobId;
      } else {
        find.jobId = "__NOT_FOUND__";
      }
    }

    if (req.query.status) {
      find.status = `${req.query.status}`;
    }

    if (req.query.viewed === "true") {
      find.viewed = true;
    } else if (req.query.viewed === "false") {
      find.viewed = false;
    }

    if (req.query.keyword) {
      const regex = new RegExp(escapeRegex(`${req.query.keyword}`.trim()), "i");
      find.$or = [
        { fullName: regex },
        { email: regex },
        { phone: regex }
      ];
    }

    let limitItems = 6;
    if (req.query.limitItems) {
      const parsed = parseInt(`${req.query.limitItems}`);
      if (!isNaN(parsed) && parsed > 0 && parsed <= 50) {
        limitItems = parsed;
      }
    }

    let page = 1;
    if (req.query.page) {
      const currentPage = parseInt(`${req.query.page}`);
      if (!isNaN(currentPage) && currentPage > 0) {
        page = currentPage;
      }
    }

    const totalRecord = await CV.countDocuments(find);
    const totalPage = Math.ceil(totalRecord / limitItems);
    if (page > totalPage && totalPage !== 0) {
      page = totalPage;
    }
    const skip = (page - 1) * limitItems;

    const listCV = await CV
      .find(find)
      .sort({ createdAt: "desc" })
      .limit(limitItems)
      .skip(skip);

    const dataFinal = listCV.map((item) => {
      const infoJob = jobMap.get(item.jobId || "");
      return {
        id: item.id,
        jobId: item.jobId || "",
        jobTitle: infoJob?.title || "Tin đã xóa",
        fullName: item.fullName || "",
        email: item.email || "",
        phone: item.phone || "",
        jobSalaryMin: infoJob?.salaryMin || 0,
        jobSalaryMax: infoJob?.salaryMax || 0,
        jobPosition: infoJob?.position || "",
        jobWorkingForm: infoJob?.workingForm || "",
        viewed: item.viewed || false,
        status: item.status || "initial",
        createdAt: item.createdAt
      };
    });

    res.json({
      code: "success",
      message: "Lấy danh sách CV thành công!",
      listCV: dataFinal,
      totalPage: totalPage,
      totalRecord: totalRecord,
      currentPage: page
    });
  } catch (error) {
    console.log(error);
    res.json({
      code: "error",
      message: "Không thể lấy danh sách CV!"
    });
  }
};

export const detailCV = async (req: AccountRequest, res: Response) => {
  try {
    const companyId = req.account.id;
    const cvId = `${req.params.id || ""}`;
    if (!isValidObjectId(cvId)) {
      res.json({
        code: "error",
        message: "Id không hợp lệ!"
      });
      return;
    }

    const infoCV = await CV.findOne({
      _id: cvId,
      deleted: { $ne: true },
      deletedByCompany: { $ne: true }
    });

    if (!infoCV) {
      res.json({
        code: "error",
        message: "Id không hợp lệ!"
      });
      return;
    }

    const infoJob = isValidObjectId(infoCV.jobId || "")
      ? await Job.findOne({
          _id: infoCV.jobId,
          companyId: companyId
        })
      : null;

    if (!infoJob) {
      res.json({
        code: "error",
        message: "Không có quyền truy cập!"
      });
      return;
    }

    const nextStatus = infoCV.status === "initial" ? "viewed" : (infoCV.status || "viewed");

    const dataFinalCV = {
      id: infoCV.id,
      fullName: infoCV.fullName || "",
      email: infoCV.email || "",
      phone: infoCV.phone || "",
      fileCV: infoCV.fileCV || "",
      status: nextStatus,
      viewed: true
    };

    const dataFinalJob = {
      id: infoJob.id,
      title: infoJob.title || "",
      salaryMin: infoJob.salaryMin || 0,
      salaryMax: infoJob.salaryMax || 0,
      position: infoJob.position || "",
      workingForm: infoJob.workingForm || "",
      technologies: infoJob.technologies || [],
    };

    await CV.updateOne({ _id: cvId }, { viewed: true, status: nextStatus });

    res.json({
      code: "success",
      message: "Thành công!",
      infoCV: dataFinalCV,
      infoJob: dataFinalJob
    });
  } catch (error) {
    console.log(error);
    res.json({
      code: "error",
      message: "Id không hợp lệ!"
    });
  }
};

export const changeStatusCVPatch = async (req: AccountRequest, res: Response) => {
  try {
    const companyId = req.account.id;
    const status = req.body.action;
    const cvId = `${req.body.id || ""}`.trim();

    if (!isValidObjectId(cvId)) {
      res.json({
        code: "error",
        message: "Id không hợp lệ!"
      });
      return;
    }

    const infoCV = await CV.findOne({
      _id: cvId,
      deleted: { $ne: true },
      deletedByCompany: { $ne: true }
    });

    if (!infoCV) {
      res.json({
        code: "error",
        message: "Id không hợp lệ!"
      });
      return;
    }

    const infoJob = isValidObjectId(infoCV.jobId || "")
      ? await Job.findOne({
          _id: infoCV.jobId,
          companyId: companyId
        })
      : null;

    if (!infoJob) {
      res.json({
        code: "error",
        message: "Không có quyền truy cập!"
      });
      return;
    }

    const viewed = status !== "initial";
    await CV.updateOne({ _id: cvId }, { status: status, viewed: viewed });

    // Gửi email thông báo cho ứng viên khi duyệt hoặc từ chối
    if (infoCV.email && (status === "approved" || status === "rejected")) {
      const companyName = req.account.companyName || "Nhà tuyển dụng";
      const isApproved = status === "approved";
      const safeFullName = escapeHtml(infoCV.fullName || "");
      const safeJobTitle = escapeHtml(infoJob.title || "");
      const safeCompanyName = escapeHtml(companyName);
      sendMail(
        infoCV.email,
        isApproved
          ? `[ITJobs] Chúc mừng! CV của bạn đã được duyệt - ${infoJob.title}`
          : `[ITJobs] Cập nhật kết quả ứng tuyển - ${infoJob.title}`,
        isApproved
          ? `<p>Xin chào <b>${safeFullName}</b>,</p>
             <p>Chúc mừng! Hồ sơ của bạn cho vị trí <b>${safeJobTitle}</b> tại <b>${safeCompanyName}</b> đã được <b style="color: green;">DUYỆT</b>.</p>
             <p>Nhà tuyển dụng sẽ liên hệ với bạn sớm nhất qua số điện thoại hoặc email.</p>`
          : `<p>Xin chào <b>${safeFullName}</b>,</p>
             <p>Cảm ơn bạn đã ứng tuyển vị trí <b>${safeJobTitle}</b> tại <b>${safeCompanyName}</b>.</p>
             <p>Rất tiếc hồ sơ của bạn chưa phù hợp ở thời điểm hiện tại. Chúc bạn sớm tìm được cơ hội phù hợp trên ITJobs!</p>`
      );
    }

    res.json({
      code: "success",
      message: "Cập nhật trạng thái CV thành công!"
    });
  } catch (error) {
    console.log(error);
    res.json({
      code: "error",
      message: "Id không hợp lệ!"
    });
  }
};

export const deleteCVDel = async (req: AccountRequest, res: Response) => {
  try {
    const companyId = req.account.id;
    const cvId = `${req.params.id || ""}`;

    if (!isValidObjectId(cvId)) {
      res.json({
        code: "error",
        message: "Id không hợp lệ!"
      });
      return;
    }

    const infoCV = await CV.findOne({
      _id: cvId,
      deleted: { $ne: true },
      deletedByCompany: { $ne: true }
    });

    if (!infoCV) {
      res.json({
        code: "error",
        message: "Id không hợp lệ!"
      });
      return;
    }

    const infoJob = isValidObjectId(infoCV.jobId || "")
      ? await Job.findOne({
          _id: infoCV.jobId,
          companyId: companyId
        })
      : null;

    if (!infoJob) {
      res.json({
        code: "error",
        message: "Không có quyền truy cập!"
      });
      return;
    }

    await CV.updateOne({ _id: cvId }, { deletedByCompany: true });

    res.json({
      code: "success",
      message: "Đã xóa CV!"
    });
  } catch (error) {
    console.log(error);
    res.json({
      code: "error",
      message: "Id không hợp lệ!"
    });
  }
};
