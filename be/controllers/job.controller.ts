import { Request, Response } from "express";
import Job from "../models/job.model";
import AccountCompany from "../models/account-company.model";
import CV from "../models/cv.model";
import { AccountRequest } from "../interfaces/request.interface";
import { sendMail } from "../helpers/mail.helper";

export const detail = async (req: Request, res: Response) => {
  try {
    const id = req.params.id;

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

    // Tăng lượt xem
    await Job.updateOne({ _id: id }, { $inc: { views: 1 } });

    const jobDetail = {
      id: record.id,
      title: record.title || "",
      companyName: "",
      salaryMin: record.salaryMin || 0,
      salaryMax: record.salaryMax || 0,
      images: record.images || [],
      position: record.position || "",
      workingForm: record.workingForm || "",
      companyAddress: "",
      technologies: record.technologies || [],
      description: record.description || "",
      companyLogo: "",
      companyId: record.companyId || "",
      companyModel: "",
      companyEmployees: "",
      companyWorkingTime: "",
      companyWorkOvertime: "",
      views: (record.views || 0) + 1
    };

    const companyInfo = await AccountCompany.findOne({
      _id: record.companyId,
      deleted: { $ne: true }
    });

    if (companyInfo) {
      jobDetail.companyName = companyInfo.companyName || "";
      jobDetail.companyAddress = companyInfo.address || "";
      jobDetail.companyLogo = companyInfo.logo || "";
      jobDetail.companyModel = companyInfo.companyModel || "";
      jobDetail.companyEmployees = companyInfo.companyEmployees || "";
      jobDetail.companyWorkingTime = companyInfo.workingTime || "";
      jobDetail.companyWorkOvertime = companyInfo.workOvertime || "";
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

export const applyPost = async (req: AccountRequest, res: Response) => {
  try {
    const jobId = `${req.body.jobId || ""}`.trim();
    const fullName = `${req.body.fullName || ""}`.trim();
    const email = `${req.body.email || ""}`.trim().toLowerCase();
    const phone = `${req.body.phone || ""}`.trim();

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

    // Chống nộp trùng CV cho cùng 1 công việc (nếu CV cũ chưa bị từ chối)
    const existCV = await CV.findOne({
      jobId: jobId,
      email: email,
      deleted: { $ne: true },
      status: { $ne: "rejected" }
    });

    if (existCV) {
      res.json({
        code: "error",
        message: "Bạn đã nộp CV cho công việc này rồi!"
      });
      return;
    }

    const newRecord = new CV({
      jobId: jobId,
      userId: req.accountType === "user" && req.account ? req.account.id : "",
      fullName: fullName,
      email: email,
      phone: phone,
      fileCV: req.file.path,
      viewed: false,
      status: "initial"
    });
    await newRecord.save();

    // Phase 5B: Gửi email thông báo tự động cho Ứng viên & Công ty
    const companyInfo = await AccountCompany.findOne({ _id: existJob.companyId });
    const companyName = companyInfo?.companyName || "Nhà tuyển dụng";

    sendMail(
      email,
      `[28.ITJobs] Xác nhận ứng tuyển: ${existJob.title}`,
      `<p>Xin chào <b>${fullName}</b>,</p>
       <p>Bạn đã nộp CV thành công cho vị trí <b>${existJob.title}</b> tại <b>${companyName}</b>.</p>
       <p>Nhà tuyển dụng sẽ sớm xem xét hồ sơ của bạn. Chúc bạn may mắn!</p>`
    );

    if (companyInfo?.email) {
      sendMail(
        companyInfo.email,
        `[28.ITJobs] Có ứng viên mới cho vị trí: ${existJob.title}`,
        `<p>Xin chào <b>${companyName}</b>,</p>
         <p>Ứng viên <b>${fullName}</b> (${email} - ${phone}) vừa nộp CV cho vị trí <b>${existJob.title}</b>.</p>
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
