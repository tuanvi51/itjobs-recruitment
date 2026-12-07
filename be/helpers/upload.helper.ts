import multer from "multer";
import { storage } from "./cloudinary.helper";

const allowedImageTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml"
];

export const uploadImage = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB
  },
  fileFilter: (req, file, cb) => {
    if (!allowedImageTypes.includes(file.mimetype)) {
      cb(new Error("Chỉ chấp nhận file ảnh (JPG, PNG, WEBP, GIF, SVG)!"));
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
      cb(new Error("File CV phải có định dạng PDF!"));
      return;
    }
    cb(null, true);
  }
});
