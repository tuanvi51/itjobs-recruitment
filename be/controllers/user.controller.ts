import { Request, Response } from "express";
import AccountUser from "../models/account-user.model";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { AccountRequest } from "../interfaces/request.interface";
import CV from "../models/cv.model";
import Job from "../models/job.model";
import AccountCompany from "../models/account-company.model";
import City from "../models/city.model";
import ForgotPassword from "../models/forgot-password.model";
import SavedJob from "../models/saved-job.model";
import { generateRandomNumber, getCookieOptions, getJwtSecret, isValidObjectId } from "../helpers/generate.helper";
import { sendMail } from "../helpers/mail.helper";

const signTokenAndSetCookie = (res: Response, id: string, email: string) => {
  const token = jwt.sign(
    {
      id: id,
      email: email,
      accountType: "user"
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
      accountType: "user",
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
    const fullName = `${req.body.fullName || ""}`.trim();
    const email = `${req.body.email || ""}`.trim().toLowerCase();
    const password = `${req.body.password || ""}`;

    const existAccount = await AccountUser.findOne({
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

    const newAccount = new AccountUser({
      fullName: fullName,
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

    const existAccount = await AccountUser.findOne({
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
        message: "Tài khoản của bạn đã bị khóa!"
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
      const existEmail = await AccountUser.findOne({
        email: email,
        _id: { $ne: req.account.id },
        deleted: { $ne: true }
      });
      if (existEmail) {
        res.json({
          code: "error",
          message: "Email này đã được sử dụng bởi tài khoản khác!"
        });
        return;
      }
    }

    const updateData: any = {
      fullName: `${req.body.fullName || ""}`.trim(),
      email: email,
      phone: `${req.body.phone || ""}`.trim()
    };

    if (req.file && req.file.path) {
      updateData.avatar = req.file.path;
    } else if (req.body.avatar === "" || req.body.avatar === "null") {
      updateData.avatar = "";
    }

    await AccountUser.updateOne({ _id: req.account.id }, updateData);

    // Nếu đổi email thì cấp lại token mới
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

    await AccountUser.updateOne({ _id: req.account.id }, { password: hashedPassword });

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

    const existAccount = await AccountUser.findOne({
      email: email,
      deleted: { $ne: true },
      status: { $ne: "inactive" }
    });

    if (!existAccount) {
      res.json({
        code: "error",
        message: "Email không tồn tại trong hệ thống!"
      });
      return;
    }

    const existEmailInForgot = await ForgotPassword.findOne({
      email: email,
      accountType: "user",
      expireAt: { $gt: new Date() }
    });

    if (existEmailInForgot) {
      res.json({
        code: "error",
        message: "Vui lòng gửi lại yêu cầu sau 5 phút!"
      });
      return;
    }

    await ForgotPassword.deleteMany({ email: email, accountType: "user" });

    const otp = generateRandomNumber(6);
    const newRecord = new ForgotPassword({
      email: email,
      otp: otp,
      accountType: "user",
      attempts: 0,
      expireAt: new Date(Date.now() + 5 * 60 * 1000)
    });
    await newRecord.save();

    const mailSent = await sendMail(
      email,
      "[ITJobs] Mã OTP lấy lại mật khẩu",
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
      message: "Đã gửi mã OTP qua email của bạn!"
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
      accountType: "user",
      attempts: { $lt: 5 },
      expireAt: { $gt: now }
    });

    if (!consumedRecord) {
      const updated = await ForgotPassword.findOneAndUpdate(
        { email: email, accountType: "user", expireAt: { $gt: now } },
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

    const account = await AccountUser.findOne({
      email: email,
      deleted: { $ne: true },
      status: { $ne: "inactive" }
    });

    if (!account) {
      res.json({
        code: "error",
        message: "Tài khoản không tồn tại hoặc đã bị khóa!"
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

    await AccountUser.updateOne({ _id: req.account.id }, { password: hashedPassword });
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

export const listCV = async (req: AccountRequest, res: Response) => {
  try {
    const userId = req.account.id;

    const find: any = {
      deleted: { $ne: true },
      deletedByUser: { $ne: true },
      userId: userId
    };

    if (req.query.status) {
      find.status = `${req.query.status}`;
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

    const dataFinal = [];

    for (const item of listCV) {
      const dataItemFinal = {
        id: item.id,
        jobId: item.jobId || "",
        jobTitle: "Tin tuyển dụng đã bị xóa",
        companyName: "",
        jobSalaryMin: 0,
        jobSalaryMax: 0,
        jobPosition: "",
        jobWorkingForm: "",
        fileCV: item.fileCV || "",
        status: item.status || "initial",
        viewed: item.viewed || false,
        createdAt: item.createdAt
      };

      const infoJob = isValidObjectId(item.jobId || "")
        ? await Job.findOne({ _id: item.jobId })
        : null;

      if (infoJob) {
        dataItemFinal.jobTitle = infoJob.title || "";
        dataItemFinal.jobSalaryMin = infoJob.salaryMin || 0;
        dataItemFinal.jobSalaryMax = infoJob.salaryMax || 0;
        dataItemFinal.jobPosition = infoJob.position || "";
        dataItemFinal.jobWorkingForm = infoJob.workingForm || "";

        const infoCompany = isValidObjectId(infoJob.companyId || "")
          ? await AccountCompany.findOne({ _id: infoJob.companyId })
          : null;
        if (infoCompany) {
          dataItemFinal.companyName = infoCompany.companyName || "";
        }
      }

      dataFinal.push(dataItemFinal);
    }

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
    const id = `${req.params.id || ""}`;
    if (!isValidObjectId(id)) {
      res.json({
        code: "error",
        message: "Id không hợp lệ!"
      });
      return;
    }

    const cv = await CV.findOne({
      _id: id,
      deleted: { $ne: true },
      deletedByUser: { $ne: true },
      userId: req.account.id
    });

    if (!cv) {
      res.json({
        code: "error",
        message: "Không tìm thấy CV!"
      });
      return;
    }

    const infoJob = isValidObjectId(cv.jobId || "")
      ? await Job.findOne({ _id: cv.jobId })
      : null;
    const infoCompany = infoJob && isValidObjectId(infoJob.companyId || "")
      ? await AccountCompany.findOne({ _id: infoJob.companyId })
      : null;

    res.json({
      code: "success",
      message: "Lấy chi tiết CV thành công!",
      infoCV: {
        id: cv.id,
        fullName: cv.fullName || "",
        email: cv.email || "",
        phone: cv.phone || "",
        fileCV: cv.fileCV || "",
        status: cv.status || "initial",
        viewed: cv.viewed || false,
        createdAt: cv.createdAt
      },
      infoJob: infoJob ? {
        id: infoJob.id,
        title: infoJob.title || "",
        salaryMin: infoJob.salaryMin || 0,
        salaryMax: infoJob.salaryMax || 0,
        position: infoJob.position || "",
        workingForm: infoJob.workingForm || "",
        technologies: infoJob.technologies || [],
        companyName: infoCompany?.companyName || ""
      } : null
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
    const id = `${req.params.id || ""}`;
    if (!isValidObjectId(id)) {
      res.json({
        code: "error",
        message: "Id không hợp lệ!"
      });
      return;
    }

    const existCV = await CV.findOne({
      _id: id,
      deleted: { $ne: true },
      deletedByUser: { $ne: true },
      userId: req.account.id
    });

    if (!existCV) {
      res.json({
        code: "error",
        message: "Không tìm thấy CV để xóa!"
      });
      return;
    }

    const isDecided = existCV.status === "approved" || existCV.status === "rejected";
    if (isDecided) {
      await CV.updateOne({ _id: id }, { deletedByUser: true });
    } else {
      await CV.updateOne({ _id: id }, { deleted: true, deletedByUser: true, deletedAt: new Date() });
    }

    res.json({
      code: "success",
      message: isDecided ? "Đã ẩn CV khỏi danh sách!" : "Đã rút hồ sơ thành công!"
    });
  } catch (error) {
    console.log(error);
    res.json({
      code: "error",
      message: "Xóa CV thất bại!"
    });
  }
};

// Phase 5A: Saved Jobs
export const toggleSavedJobPost = async (req: AccountRequest, res: Response) => {
  try {
    const jobId = `${req.body.jobId || ""}`.trim();
    if (!isValidObjectId(jobId)) {
      res.json({ code: "error", message: "Mã công việc không hợp lệ!" });
      return;
    }

    const existSaved = await SavedJob.findOne({
      userId: req.account.id,
      jobId: jobId
    });

    if (existSaved) {
      await SavedJob.deleteOne({ _id: existSaved.id });
      res.json({
        code: "success",
        saved: false,
        message: "Đã bỏ lưu việc làm!"
      });
      return;
    }

    const existJob = await Job.findOne({ _id: jobId, deleted: { $ne: true } });
    const companyInfo = existJob && isValidObjectId(existJob.companyId || "")
      ? await AccountCompany.findOne({
          _id: existJob.companyId,
          deleted: { $ne: true },
          status: { $ne: "inactive" }
        })
      : null;

    if (!existJob || !companyInfo) {
      res.json({ code: "error", message: "Công việc không tồn tại!" });
      return;
    }

    await SavedJob.create({
      userId: req.account.id,
      jobId: jobId
    });

    res.json({
      code: "success",
      saved: true,
      message: "Đã lưu việc làm thành công!"
    });
  } catch (error) {
    console.log(error);
    res.json({
      code: "error",
      message: "Thao tác lưu việc làm thất bại!"
    });
  }
};

export const listSavedJobs = async (req: AccountRequest, res: Response) => {
  try {
    const savedRecords = await SavedJob.find({ userId: req.account.id }).sort({ createdAt: "desc" });
    const jobIds = savedRecords
      .map((item) => item.jobId)
      .filter((id): id is string => isValidObjectId(id || ""));

    const jobs = await Job.find({
      _id: { $in: jobIds },
      deleted: { $ne: true }
    });

    const jobMap = new Map<string, any>();
    for (const j of jobs) {
      jobMap.set(j.id, j);
    }

    const cities = await City.find({});
    const cityMap = new Map<string, string>();
    for (const c of cities) {
      cityMap.set(c.id, c.name || "");
    }

    const dataFinal = [];
    const activeSavedIds: string[] = [];
    for (const rec of savedRecords) {
      const job = jobMap.get(rec.jobId || "");
      if (!job) continue;

      const companyInfo = isValidObjectId(job.companyId || "")
        ? await AccountCompany.findOne({
            _id: job.companyId,
            deleted: { $ne: true },
            status: { $ne: "inactive" }
          })
        : null;
      if (!companyInfo) continue;

      activeSavedIds.push(job.id);
      dataFinal.push({
        id: job.id,
        companyLogo: companyInfo.logo || "",
        title: job.title || "",
        companyName: companyInfo.companyName || "",
        salaryMin: job.salaryMin || 0,
        salaryMax: job.salaryMax || 0,
        position: job.position || "",
        workingForm: job.workingForm || "",
        companyCity: companyInfo.city ? (cityMap.get(companyInfo.city) || "") : "",
        technologies: job.technologies || []
      });
    }

    res.json({
      code: "success",
      message: "Lấy danh sách việc làm đã lưu thành công!",
      jobs: dataFinal,
      savedJobIds: activeSavedIds
    });
  } catch (error) {
    console.log(error);
    res.json({
      code: "error",
      message: "Không thể lấy danh sách việc làm đã lưu!"
    });
  }
};
