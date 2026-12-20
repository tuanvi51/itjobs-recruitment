import { Request, Response, NextFunction } from "express";
import Joi from "joi";

const phoneRegex = /^(0[35789]|(\+?84)[35789])[0-9]{8}$/;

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
    "any.required": "Vui lòng nhập mật khẩu!",
    "string.empty": "Vui lòng nhập mật khẩu!",
    "string.min": "Mật khẩu phải chứa ít nhất 8 ký tự!",
    "password.uppercase": "Mật khẩu phải chứa ít nhất một chữ cái in hoa!",
    "password.lowercase": "Mật khẩu phải chứa ít nhất một chữ cái thường!",
    "password.number": "Mật khẩu phải chứa ít nhất một chữ số!",
    "password.special": "Mật khẩu phải chứa ít nhất một ký tự đặc biệt (@$!%*?&)!",
  });

const validateBody = (schema: Joi.ObjectSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const { error } = schema.validate(req.body || {}, { allowUnknown: true });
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
  fullName: Joi.string()
    .required()
    .trim()
    .min(3)
    .max(50)
    .messages({
      "any.required": "Vui lòng nhập họ tên!",
      "string.empty": "Vui lòng nhập họ tên!",
      "string.min": "Họ tên phải có ít nhất 3 ký tự!",
      "string.max": "Họ tên không được vượt quá 50 ký tự!"
    }),
  email: Joi.string()
    .required()
    .trim()
    .email()
    .messages({
      "any.required": "Vui lòng nhập email của bạn!",
      "string.empty": "Vui lòng nhập email của bạn!",
      "string.email": "Email không đúng định dạng!"
    }),
  password: passwordRule,
}));

export const loginPost = validateBody(Joi.object({
  email: Joi.string()
    .required()
    .trim()
    .email()
    .messages({
      "any.required": "Vui lòng nhập email của bạn!",
      "string.empty": "Vui lòng nhập email của bạn!",
      "string.email": "Email không đúng định dạng!"
    }),
  password: Joi.string()
    .required()
    .messages({
      "any.required": "Vui lòng nhập mật khẩu!",
      "string.empty": "Vui lòng nhập mật khẩu!"
    }),
}));

export const profilePatch = validateBody(Joi.object({
  fullName: Joi.string()
    .required()
    .trim()
    .min(3)
    .max(50)
    .messages({
      "any.required": "Vui lòng nhập họ tên!",
      "string.empty": "Vui lòng nhập họ tên!",
      "string.min": "Họ tên phải có ít nhất 3 ký tự!",
      "string.max": "Họ tên không được vượt quá 50 ký tự!"
    }),
  email: Joi.string()
    .required()
    .trim()
    .email()
    .messages({
      "any.required": "Vui lòng nhập email!",
      "string.empty": "Vui lòng nhập email!",
      "string.email": "Email không đúng định dạng!"
    }),
  phone: Joi.string()
    .allow("", null)
    .trim()
    .custom((value, helpers) => {
      if (value && !phoneRegex.test(value)) {
        return helpers.error("phone.invalid");
      }
      return value;
    })
    .messages({
      "phone.invalid": "Số điện thoại không đúng định dạng!"
    }),
  avatar: Joi.string().allow("", null)
}));

export const changePasswordPatch = validateBody(Joi.object({
  oldPassword: Joi.string().required().messages({
    "any.required": "Vui lòng nhập mật khẩu hiện tại!",
    "string.empty": "Vui lòng nhập mật khẩu hiện tại!"
  }),
  newPassword: passwordRule
}));

export const forgotPasswordPost = validateBody(Joi.object({
  email: Joi.string().required().trim().email().messages({
    "any.required": "Vui lòng nhập email!",
    "string.empty": "Vui lòng nhập email!",
    "string.email": "Email không đúng định dạng!"
  })
}));

export const otpPasswordPost = validateBody(Joi.object({
  email: Joi.string().required().trim().email().messages({
    "any.required": "Vui lòng nhập email!",
    "string.empty": "Vui lòng nhập email!",
    "string.email": "Email không đúng định dạng!"
  }),
  otp: Joi.string().required().trim().pattern(/^\d{6}$/).messages({
    "any.required": "Vui lòng nhập mã OTP!",
    "string.empty": "Vui lòng nhập mã OTP!",
    "string.pattern.base": "Mã OTP phải gồm 6 chữ số!"
  })
}));

export const resetPasswordPost = validateBody(Joi.object({
  password: passwordRule
}));

export const toggleSavedJobPost = validateBody(Joi.object({
  jobId: Joi.string().required().trim().messages({
    "any.required": "Thiếu mã công việc!",
    "string.empty": "Thiếu mã công việc!"
  })
}));
