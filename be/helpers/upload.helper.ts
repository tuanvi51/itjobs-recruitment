import multer from "multer";
import { storage } from "./cloudinary.helper";

const allowedImageTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif"
];

const createUploadError = (message: string) => {
  const err: any = new Error(message);
  err.status = 400;
  return err;
};

export const uploadImage = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB
  },
  fileFilter: (req, file, cb) => {
    if (!allowedImageTypes.includes(file.mimetype)) {
      cb(createUploadError("Chỉ chấp nhận file ảnh (JPG, PNG, WEBP, GIF)!"));
      return;
    }
    cb(null, true);
  }
});

export const uploadPDF = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype !== "application/pdf") {
      cb(createUploadError("File CV phải có định dạng PDF!"));
      return;
    }
    cb(null, true);
  }
});
