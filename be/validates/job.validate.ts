import { Request, Response, NextFunction } from "express";
import Joi from "joi";

const phoneRegex = /^(0[35789]|(\+?84)[35789])[0-9]{8}$/;

export const applyPost = (req: Request, res: Response, next: NextFunction) => {
  const schema = Joi.object({
    jobId: Joi.string()
      .required()
      .trim()
      .messages({
        "any.required": "Không tìm thấy công việc này!",
        "string.empty": "Không tìm thấy công việc này!"
      }),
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
      .required()
      .trim()
      .custom((value, helpers) => {
        if (!phoneRegex.test(value)) {
          return helpers.error("phone.invalid");
        }
        return value;
      })
      .messages({
        "any.required": "Vui lòng nhập số điện thoại!",
        "string.empty": "Vui lòng nhập số điện thoại!",
        "phone.invalid": "Số điện thoại không đúng định dạng!"
      }),
    fileCV: Joi.string().allow("", null)
  });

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
