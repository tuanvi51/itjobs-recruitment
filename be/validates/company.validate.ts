import { Request, Response, NextFunction } from "express";
import Joi from "joi";

const passwordRule = Joi.string()
  .required()
  .min(8)
  .custom((value, helpers) => {
    if (!/[A-Z]/.test(value)) return helpers.error("password.uppercase");
    if (!/[a-z]/.test(value)) return helpers.error("password.lowercase");
    if (!/\d/.test(value)) return helpers.error("password.number");
    if (!/[@$!%*?&]/.test(value)) return helpers.error("password.special");
    return value;
  })
  .messages({
    "string.empty": "Vui lòng nhập mật khẩu!",
    "string.min": "Mật khẩu phải chứa ít nhất 8 ký tự!",
    "password.uppercase": "Mật khẩu phải chứa ít nhất một chữ cái in hoa!",
    "password.lowercase": "Mật khẩu phải chứa ít nhất một chữ cái thường!",
    "password.number": "Mật khẩu phải chứa ít nhất một chữ số!",
    "password.special": "Mật khẩu phải chứa ít nhất một ký tự đặc biệt (@$!%*?&)!",
  });

const validateBody = (schema: Joi.ObjectSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const { error } = schema.validate(req.body, { allowUnknown: true });
    if (error) {
      res.json({
        code: "error",
        message: error.details[0].message
      });
      return;
    }
    next();
  };
};

export const registerPost = validateBody(Joi.object({
  companyName: Joi.string()
    .required()
    .max(200)
    .messages({
      "string.empty": "Vui lòng nhập tên công ty!",
      "string.max": "Tên công ty không được vượt quá 200 ký tự!"
    }),
  email: Joi.string()
    .required()
    .email()
    .messages({
      "string.empty": "Vui lòng nhập email!",
      "string.email": "Email không đúng định dạng!"
    }),
  password: passwordRule,
}));

export const loginPost = validateBody(Joi.object({
  email: Joi.string()
    .required()
    .email()
    .messages({
      "string.empty": "Vui lòng nhập email!",
      "string.email": "Email không đúng định dạng!"
    }),
  password: Joi.string()
    .required()
    .messages({
      "string.empty": "Vui lòng nhập mật khẩu!"
    }),
}));

export const profilePatch = validateBody(Joi.object({
  companyName: Joi.string()
    .required()
    .max(200)
    .messages({
      "string.empty": "Vui lòng nhập tên công ty!",
      "string.max": "Tên công ty không được vượt quá 200 ký tự!"
    }),
  email: Joi.string()
    .required()
    .email()
    .messages({
      "string.empty": "Vui lòng nhập email!",
      "string.email": "Email không đúng định dạng!"
    }),
  city: Joi.string().allow("", null),
  address: Joi.string().allow("", null),
  companyModel: Joi.string().allow("", null),
  companyEmployees: Joi.string().allow("", null),
  workingTime: Joi.string().allow("", null),
  workOvertime: Joi.string().allow("", null),
  description: Joi.string().allow("", null),
  phone: Joi.string().allow("", null),
  logo: Joi.string().allow("", null),
}));

export const createJobPost = validateBody(Joi.object({
  title: Joi.string()
    .required()
    .max(200)
    .messages({
      "string.empty": "Vui lòng nhập tên công việc!",
      "string.max": "Tên công việc không được vượt quá 200 ký tự!"
    }),
  salaryMin: Joi.number().min(0).allow("", null).messages({
    "number.base": "Mức lương tối thiểu phải là số!",
    "number.min": "Mức lương tối thiểu không được âm!"
  }),
  salaryMax: Joi.number().min(0).allow("", null).messages({
    "number.base": "Mức lương tối đa phải là số!",
    "number.min": "Mức lương tối đa không được âm!"
  }),
  position: Joi.string().required().messages({
    "string.empty": "Vui lòng chọn cấp bậc!"
  }),
  workingForm: Joi.string().required().messages({
    "string.empty": "Vui lòng chọn hình thức làm việc!"
  }),
  technologies: Joi.string().allow("", null),
  description: Joi.string().allow("", null),
}));

export const editJobPatch = createJobPost;

export const changeStatusCVPatch = validateBody(Joi.object({
  id: Joi.string().required().messages({
    "string.empty": "Thiếu mã CV!"
  }),
  action: Joi.string()
    .required()
    .valid("initial", "viewed", "approved", "rejected")
    .messages({
      "any.only": "Trạng thái CV không hợp lệ!",
      "string.empty": "Thiếu trạng thái cập nhật!"
    })
}));

export const changePasswordPatch = validateBody(Joi.object({
  oldPassword: Joi.string().required().messages({
    "string.empty": "Vui lòng nhập mật khẩu hiện tại!"
  }),
  newPassword: passwordRule
}));

export const forgotPasswordPost = validateBody(Joi.object({
  email: Joi.string().required().email().messages({
    "string.empty": "Vui lòng nhập email!",
    "string.email": "Email không đúng định dạng!"
  })
}));

export const otpPasswordPost = validateBody(Joi.object({
  email: Joi.string().required().email().messages({
    "string.empty": "Vui lòng nhập email!",
    "string.email": "Email không đúng định dạng!"
  }),
  otp: Joi.string().required().length(6).messages({
    "string.empty": "Vui lòng nhập mã OTP!",
    "string.length": "Mã OTP phải gồm 6 chữ số!"
  })
}));

export const resetPasswordPost = validateBody(Joi.object({
  password: passwordRule
}));
