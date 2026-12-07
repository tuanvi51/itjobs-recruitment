import { Request, Response } from "express";
import City from "../models/city.model";

export const list = async (req: Request, res: Response) => {
  try {
    const cityList = await City.find({}).sort({ name: 1 });

    res.json({
      code: "success",
      message: "Lấy danh sách thành phố thành công!",
      cityList: cityList
    });
  } catch (error) {
    res.json({
      code: "error",
      message: "Không thể lấy danh sách thành phố!"
    });
  }
};
