import { Request, Response, NextFunction } from "express";
import Joi from "joi";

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

export const loginPost = validateBody(Joi.object({
  email: Joi.string().required().trim().email().messages({
    "any.required": "Vui lòng nhập email!",
    "string.empty": "Vui lòng nhập email!",
    "string.email": "Email không đúng định dạng!"
  }),
  password: Joi.string().required().messages({
    "any.required": "Vui lòng nhập mật khẩu!",
    "string.empty": "Vui lòng nhập mật khẩu!"
  })
}));

export const changeStatusPatch = validateBody(Joi.object({
  status: Joi.string().required().valid("active", "inactive").messages({
    "any.required": "Vui lòng chọn trạng thái!",
    "any.only": "Trạng thái không hợp lệ!",
    "string.empty": "Vui lòng chọn trạng thái!"
  })
}));

export const cityPost = validateBody(Joi.object({
  name: Joi.string().required().trim().min(2).max(100).messages({
    "any.required": "Vui lòng nhập tên thành phố!",
    "string.empty": "Vui lòng nhập tên thành phố!",
    "string.min": "Tên thành phố tối thiểu 2 ký tự!",
    "string.max": "Tên thành phố tối đa 100 ký tự!"
  })
}));
