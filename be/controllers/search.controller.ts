import { Request, Response } from "express";
import Job from "../models/job.model";
import AccountCompany from "../models/account-company.model";
import City from "../models/city.model";
import { escapeRegex } from "../helpers/generate.helper";

export const search = async (req: Request, res: Response) => {
  try {
    const dataFinal: any[] = [];
    const find: any = {
      deleted: { $ne: true }
    };

    // Lấy danh sách công ty đang hoạt động
    const activeCompanies = await AccountCompany.find({
      deleted: { $ne: true },
      status: { $ne: "inactive" }
    });
    const companyMap = new Map<string, any>();
    for (const c of activeCompanies) {
      companyMap.set(c.id, c);
    }

    let allowedCompanyIds: string[] = activeCompanies.map((c) => c.id);

    // Language
    if (req.query.language) {
      const langRegex = new RegExp(`^${escapeRegex(`${req.query.language}`.trim())}$`, "i");
      find.technologies = langRegex;
    }

    // City
    if (req.query.city) {
      const city = await City.findOne({
        name: new RegExp(`^${escapeRegex(`${req.query.city}`.trim())}$`, "i")
      });

      if (!city) {
        allowedCompanyIds = [];
      } else {
        allowedCompanyIds = allowedCompanyIds.filter((cid) => companyMap.get(cid)?.city === city.id);
      }
    }

    // Company
    if (req.query.company) {
      const companyRegex = new RegExp(escapeRegex(`${req.query.company}`.trim()), "i");
      allowedCompanyIds = allowedCompanyIds.filter((cid) =>
        companyRegex.test(companyMap.get(cid)?.companyName || "")
      );
    }

    find.companyId = { $in: allowedCompanyIds };

    // Keyword
    if (req.query.keyword) {
      const keywordRegex = new RegExp(escapeRegex(`${req.query.keyword}`.trim()), "i");
      find["$or"] = [
        { title: keywordRegex },
        { technologies: keywordRegex }
      ];
    }

    // Position
    if (req.query.position) {
      find.position = `${req.query.position}`;
    }

    // Working Form
    if (req.query.workingForm) {
      find.workingForm = `${req.query.workingForm}`;
    }

    // Salary range
    if (req.query.salaryMin) {
      const sMin = parseInt(`${req.query.salaryMin}`);
      if (!isNaN(sMin) && sMin > 0) {
        find.salaryMax = { ...(find.salaryMax || {}), $gte: sMin };
      }
    }
    if (req.query.salaryMax) {
      const sMax = parseInt(`${req.query.salaryMax}`);
      if (!isNaN(sMax) && sMax > 0) {
        const salaryMaxOr = [
          { salaryMin: { $gt: 0, $lte: sMax } },
          { salaryMin: 0, salaryMax: { $gt: 0, $lte: sMax } }
        ];
        find.$and = [...(find.$and || []), { $or: salaryMaxOr }];
      }
    }

    // Sort
    let sortObj: any = { createdAt: "desc" };
    if (req.query.sort === "salary-desc") {
      sortObj = { salaryMax: "desc", createdAt: "desc" };
    } else if (req.query.sort === "salary-asc") {
      sortObj = { salaryMin: "asc", createdAt: "desc" };
    } else if (req.query.sort === "views-desc") {
      sortObj = { views: "desc", createdAt: "desc" };
    }

    // Phân trang
    let limitItems = 6;
    if (req.query.limitItems) {
      const parsedLimit = parseInt(`${req.query.limitItems}`);
      if (!isNaN(parsedLimit) && parsedLimit > 0 && parsedLimit <= 50) {
        limitItems = parsedLimit;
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
      .sort(sortObj)
      .limit(limitItems)
      .skip(skip);

    const cities = await City.find({});
    const cityMap = new Map<string, string>();
    for (const c of cities) {
      cityMap.set(c.id, c.name || "");
    }

    for (const item of jobs) {
      const companyInfo = companyMap.get(item.companyId || "");
      dataFinal.push({
        id: item.id,
        companyLogo: companyInfo?.logo || "",
        title: item.title || "",
        companyName: companyInfo?.companyName || "",
        salaryMin: item.salaryMin || 0,
        salaryMax: item.salaryMax || 0,
        position: item.position || "",
        workingForm: item.workingForm || "",
        companyCity: companyInfo?.city ? (cityMap.get(companyInfo.city) || "") : "",
        technologies: item.technologies || [],
        views: item.views || 0
      });
    }

    res.json({
      code: "success",
      message: "Thành công!",
      jobs: dataFinal,
      totalPage: totalPage,
      totalRecord: totalRecord,
      currentPage: page
    });
  } catch (error) {
    console.log(error);
    res.json({
      code: "error",
      message: "Lỗi khi tìm kiếm việc làm!"
    });
  }
};
