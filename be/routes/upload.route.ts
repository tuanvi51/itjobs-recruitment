import { Router } from "express";
import * as uploadController from "../controllers/upload.controller";
import * as authMiddleware from "../middlewares/auth.middleware";
import { uploadImage } from "../helpers/upload.helper";

const router = Router();

router.post(
  '/image',
  authMiddleware.verifyTokenAny,
  uploadImage.single("file"),
  uploadController.imagePost
);

export default router;
