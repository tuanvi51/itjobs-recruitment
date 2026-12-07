import { Request, Response } from "express";

export const imagePost = async (req: Request, res: Response) => {
  try {
    if (!req.file || !req.file.path) {
      res.status(400).json({
        code: "error",
        message: "Vui lòng chọn file ảnh hợp lệ!"
      });
      return;
    }

    res.json({
      location: req.file.path
    });
  } catch (error) {
    res.status(500).json({
      code: "error",
      message: "Upload ảnh thất bại!"
    });
  }
};
