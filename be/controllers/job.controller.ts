import { Request, Response } from "express";
import Job from "../models/job.model";
import AccountCompany from "../models/account-company.model";
import City from "../models/city.model";
import CV from "../models/cv.model";
import { AccountRequest } from "../interfaces/request.interface";
import { sendMail } from "../helpers/mail.helper";
import { escapeHtml, isValidObjectId } from "../helpers/generate.helper";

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

    const record = await Job.findOne({
      _id: id,
      deleted: { $ne: true }
    });

    if (!record) {
      res.json({
        code: "error",
        message: "Không tìm thấy công việc!"
      });
      return;
    }

    const companyInfo = isValidObjectId(record.companyId || "")
      ? await AccountCompany.findOne({
          _id: record.companyId,
          deleted: { $ne: true },
          status: { $ne: "inactive" }
        })
      : null;

    if (!companyInfo) {
      res.json({
        code: "error",
        message: "Không tìm thấy công việc!"
      });
      return;
    }

    // Tăng lượt xem
    await Job.updateOne({ _id: id }, { $inc: { views: 1 } });

    const cityInfo = isValidObjectId(companyInfo.city || "")
      ? await City.findOne({ _id: companyInfo.city })
      : null;

    const jobDetail = {
      id: record.id,
      title: record.title || "",
      companyName: companyInfo.companyName || "",
      salaryMin: record.salaryMin || 0,
      salaryMax: record.salaryMax || 0,
      images: record.images || [],
      position: record.position || "",
      workingForm: record.workingForm || "",
      companyAddress: companyInfo.address || "",
      cityName: cityInfo?.name || "",
      technologies: record.technologies || [],
      description: record.description || "",
      companyLogo: companyInfo.logo || "",
      companyId: record.companyId || "",
      companyModel: companyInfo.companyModel || "",
      companyEmployees: companyInfo.companyEmployees || "",
      companyWorkingTime: companyInfo.workingTime || "",
      companyWorkOvertime: companyInfo.workOvertime || "",
      views: (record.views || 0) + 1
    };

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

export const applyPost = async (req: AccountRequest, res: Response) => {
  try {
    const jobId = `${req.body.jobId || ""}`.trim();
    const fullName = `${req.body.fullName || ""}`.trim();
    const email = `${req.body.email || ""}`.trim().toLowerCase();
    const phone = `${req.body.phone || ""}`.trim();

    if (!isValidObjectId(jobId)) {
      res.json({
        code: "error",
        message: "Công việc không tồn tại hoặc đã đóng tuyển dụng!"
      });
      return;
    }

    if (!req.file || !req.file.path) {
      res.json({
        code: "error",
        message: "Vui lòng tải lên file CV định dạng PDF!"
      });
      return;
    }

    const existJob = await Job.findOne({
      _id: jobId,
      deleted: { $ne: true }
    });

    if (!existJob) {
      res.json({
        code: "error",
        message: "Công việc không tồn tại hoặc đã đóng tuyển dụng!"
      });
      return;
    }

    const companyInfo = isValidObjectId(existJob.companyId || "")
      ? await AccountCompany.findOne({
          _id: existJob.companyId,
          deleted: { $ne: true },
          status: { $ne: "inactive" }
        })
      : null;

    if (!companyInfo) {
      res.json({
        code: "error",
        message: "Công việc không tồn tại hoặc đã đóng tuyển dụng!"
      });
      return;
    }

    const userId = req.accountType === "user" && req.account ? req.account.id : "";

    // Chống nộp trùng CV cho cùng 1 công việc (nếu CV cũ chưa bị từ chối và chưa rút)
    // Đã đăng nhập -> check theo userId (tránh kẹt nếu trước đó từng nộp vãng lai); khách -> check theo email
    const duplicateQuery: any = {
      jobId: jobId,
      deleted: { $ne: true },
      status: { $ne: "rejected" }
    };
    if (userId) {
      duplicateQuery.userId = userId;
    } else {
      duplicateQuery.email = email;
    }

    const existCV = await CV.findOne(duplicateQuery);

    if (existCV) {
      res.json({
        code: "error",
        message: "Bạn đã nộp CV cho công việc này rồi!"
      });
      return;
    }

    const newRecord = new CV({
      jobId: jobId,
      userId: userId,
      fullName: fullName,
      email: email,
      phone: phone,
      fileCV: req.file.path,
      viewed: false,
      status: "initial",
      deletedByUser: false,
      deletedByCompany: false
    });
    await newRecord.save();

    // Gửi email thông báo tự động cho Ứng viên & Công ty
    const companyName = companyInfo.companyName || "Nhà tuyển dụng";
    const safeFullName = escapeHtml(fullName);
    const safeEmail = escapeHtml(email);
    const safePhone = escapeHtml(phone);
    const safeJobTitle = escapeHtml(existJob.title || "");
    const safeCompanyName = escapeHtml(companyName);

    sendMail(
      email,
      `[ITJobs] Xác nhận ứng tuyển: ${existJob.title}`,
      `<p>Xin chào <b>${safeFullName}</b>,</p>
       <p>Bạn đã nộp CV thành công cho vị trí <b>${safeJobTitle}</b> tại <b>${safeCompanyName}</b>.</p>
       <p>Nhà tuyển dụng sẽ sớm xem xét hồ sơ của bạn. Chúc bạn may mắn!</p>`
    );

    if (companyInfo.email) {
      sendMail(
        companyInfo.email,
        `[ITJobs] Có ứng viên mới cho vị trí: ${existJob.title}`,
        `<p>Xin chào <b>${safeCompanyName}</b>,</p>
         <p>Ứng viên <b>${safeFullName}</b> (${safeEmail} - ${safePhone}) vừa nộp CV cho vị trí <b>${safeJobTitle}</b>.</p>
         <p>Vui lòng đăng nhập hệ thống quản lý CV để xem chi tiết.</p>`
      );
    }

    res.json({
      code: "success",
      message: "Đã gửi CV thành công!"
    });
  } catch (error) {
    console.log(error);
    res.json({
      code: "error",
      message: "Gửi CV thất bại, vui lòng thử lại!"
    });
  }
};
