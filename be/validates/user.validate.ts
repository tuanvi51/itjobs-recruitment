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
  fullName: Joi.string()
    .required()
    .min(5)
    .max(50)
    .messages({
      "string.empty": "Vui lòng nhập họ tên!",
      "string.min": "Họ tên phải có ít nhất 5 ký tự!",
      "string.max": "Họ tên không được vượt quá 50 ký tự!"
    }),
  email: Joi.string()
    .required()
    .email()
    .messages({
      "string.empty": "Vui lòng nhập email của bạn!",
      "string.email": "Email không đúng định dạng!"
    }),
  password: passwordRule,
}));

export const loginPost = validateBody(Joi.object({
  email: Joi.string()
    .required()
    .email()
    .messages({
      "string.empty": "Vui lòng nhập email của bạn!",
      "string.email": "Email không đúng định dạng!"
    }),
  password: Joi.string()
    .required()
    .messages({
      "string.empty": "Vui lòng nhập mật khẩu!"
    }),
}));

export const profilePatch = validateBody(Joi.object({
  fullName: Joi.string()
    .required()
    .min(3)
    .max(50)
    .messages({
      "string.empty": "Vui lòng nhập họ tên!",
      "string.min": "Họ tên phải có ít nhất 3 ký tự!",
      "string.max": "Họ tên không được vượt quá 50 ký tự!"
    }),
  email: Joi.string()
    .required()
    .email()
    .messages({
      "string.empty": "Vui lòng nhập email!",
      "string.email": "Email không đúng định dạng!"
    }),
  phone: Joi.string().allow("", null),
  avatar: Joi.string().allow("", null)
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
