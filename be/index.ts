import express, { Request, Response, NextFunction } from 'express';
import cors from "cors";
import routes from "./routes/index.route";
import dotenv from "dotenv";
import { connectDB } from './config/database';
import cookieParser from 'cookie-parser';

// Load biến môi trường
dotenv.config();

const app = express();
const port = process.env.PORT || 4000;
const corsOrigin = process.env.CORS_ORIGIN || "http://localhost:3000";

// Kết nối DB
connectDB();

// Cấu hình CORS
app.use(cors({
  origin: corsOrigin.split(",").map((item) => item.trim()),
  methods: ["GET", "POST", "PATCH", "DELETE"],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true // Cho phép gửi cookie
}));

// Cho phép gửi data lên dạng json
app.use(express.json());

// Cấu hình lấy cookie
app.use(cookieParser());

// Thiết lập đường dẫn
app.use("/", routes);

// 404 JSON fallback
app.use((req: Request, res: Response) => {
  res.status(404).json({
    code: "error",
    message: "Không tìm thấy đường dẫn API!"
  });
});

// Global Error Middleware
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error("Server Error:", err);
  if (err && err.code === "LIMIT_FILE_SIZE") {
    res.json({
      code: "error",
      message: "Dung lượng file vượt quá giới hạn 5MB!"
    });
    return;
  }
  res.status(err?.status || 500).json({
    code: "error",
    message: err?.message || "Lỗi hệ thống, vui lòng thử lại sau!"
  });
});

app.listen(port, () => {
  console.log(`Website đang chạy trên cổng ${port}`);
});
