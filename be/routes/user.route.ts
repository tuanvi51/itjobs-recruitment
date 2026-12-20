import { Router } from "express";
import * as userController from "../controllers/user.controller";
import * as userValidate from "../validates/user.validate";
import * as authMiddleware from "../middlewares/auth.middleware";
import { uploadImage } from "../helpers/upload.helper";

const router = Router();

router.post(
  '/register',
  userValidate.registerPost,
  userController.registerPost
);

router.post(
  '/login',
  userValidate.loginPost,
  userController.loginPost
);

router.post(
  '/forgot-password',
  userValidate.forgotPasswordPost,
  userController.forgotPasswordPost
);

router.post(
  '/otp-password',
  userValidate.otpPasswordPost,
  userController.otpPasswordPost
);

router.post(
  '/reset-password',
  authMiddleware.verifyResetTokenUser,
  userValidate.resetPasswordPost,
  userController.resetPasswordPost
);

router.patch(
  '/profile',
  authMiddleware.verifyTokenUser,
  uploadImage.single("avatar"),
  userValidate.profilePatch,
  userController.profilePatch
);

router.patch(
  '/change-password',
  authMiddleware.verifyTokenUser,
  userValidate.changePasswordPatch,
  userController.changePasswordPatch
);

router.get(
  '/cv/list',
  authMiddleware.verifyTokenUser,
  userController.listCV
);

router.get(
  '/cv/detail/:id',
  authMiddleware.verifyTokenUser,
  userController.detailCV
);

router.delete(
  '/cv/delete/:id',
  authMiddleware.verifyTokenUser,
  userController.deleteCVDel
);

// Phase 5A: Saved Jobs
router.post(
  '/saved-job/toggle',
  authMiddleware.verifyTokenUser,
  userValidate.toggleSavedJobPost,
  userController.toggleSavedJobPost
);

router.get(
  '/saved-job/list',
  authMiddleware.verifyTokenUser,
  userController.listSavedJobs
);

export default router;
