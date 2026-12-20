import { Router } from "express";
import * as companyController from "../controllers/company.controller";
import * as companyValidate from "../validates/company.validate";
import * as authMiddleware from "../middlewares/auth.middleware";
import { uploadImage } from "../helpers/upload.helper";

const router = Router();

router.post(
  '/register',
  companyValidate.registerPost,
  companyController.registerPost
);

router.post(
  '/login',
  companyValidate.loginPost,
  companyController.loginPost
);

router.post(
  '/forgot-password',
  companyValidate.forgotPasswordPost,
  companyController.forgotPasswordPost
);

router.post(
  '/otp-password',
  companyValidate.otpPasswordPost,
  companyController.otpPasswordPost
);

router.post(
  '/reset-password',
  authMiddleware.verifyResetTokenCompany,
  companyValidate.resetPasswordPost,
  companyController.resetPasswordPost
);

router.get(
  '/dashboard',
  authMiddleware.verifyTokenCompany,
  companyController.dashboard
);

router.patch(
  '/profile',
  authMiddleware.verifyTokenCompany,
  uploadImage.single("logo"),
  companyValidate.profilePatch,
  companyController.profilePatch
);

router.patch(
  '/change-password',
  authMiddleware.verifyTokenCompany,
  companyValidate.changePasswordPatch,
  companyController.changePasswordPatch
);

router.post(
  '/job/create',
  authMiddleware.verifyTokenCompany,
  uploadImage.array('images', 8),
  companyValidate.createJobPost,
  companyController.createJobPost
);

router.get(
  '/job/list',
  authMiddleware.verifyTokenCompany,
  companyController.listJob
);

router.get(
  '/job/trash',
  authMiddleware.verifyTokenCompany,
  companyController.trashJobList
);

router.patch(
  '/job/undo/:id',
  authMiddleware.verifyTokenCompany,
  companyController.undoJobPatch
);

router.delete(
  '/job/delete-destroy/:id',
  authMiddleware.verifyTokenCompany,
  companyController.destroyJobDel
);

router.get(
  '/job/edit/:id',
  authMiddleware.verifyTokenCompany,
  companyController.editJob
);

router.patch(
  '/job/edit/:id',
  authMiddleware.verifyTokenCompany,
  uploadImage.array('images', 8),
  companyValidate.editJobPatch,
  companyController.editJobPatch
);

router.delete(
  '/job/delete/:id',
  authMiddleware.verifyTokenCompany,
  companyController.deleteJobDel
);

router.get(
  '/list',
  companyController.list
);

router.get(
  '/detail/:id',
  companyController.detail
);

router.get(
  '/cv/list',
  authMiddleware.verifyTokenCompany,
  companyController.listCV
);

router.get(
  '/cv/detail/:id',
  authMiddleware.verifyTokenCompany,
  companyController.detailCV
);

router.patch(
  '/cv/change-status',
  authMiddleware.verifyTokenCompany,
  companyValidate.changeStatusCVPatch,
  companyController.changeStatusCVPatch
);

router.delete(
  '/cv/delete/:id',
  authMiddleware.verifyTokenCompany,
  companyController.deleteCVDel
);

export default router;
