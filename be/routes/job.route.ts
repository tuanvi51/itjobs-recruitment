import { Router } from "express";
import * as jobController from "../controllers/job.controller";
import * as jobValidate from "../validates/job.validate";
import * as authMiddleware from "../middlewares/auth.middleware";
import { uploadPDF } from "../helpers/upload.helper";

const router = Router();

router.get('/detail/:id', jobController.detail);

router.post(
  '/apply',
  authMiddleware.optionalAuthUser,
  uploadPDF.single("fileCV"),
  jobValidate.applyPost,
  jobController.applyPost
);

export default router;
