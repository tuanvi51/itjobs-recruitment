import { Router } from "express";
import * as adminController from "../controllers/admin.controller";
import * as adminValidate from "../validates/admin.validate";
import * as authMiddleware from "../middlewares/auth.middleware";

const router = Router();

router.post("/login", adminValidate.loginPost, adminController.loginPost);

router.get("/dashboard", authMiddleware.verifyTokenAdmin, adminController.dashboard);

router.get("/company/list", authMiddleware.verifyTokenAdmin, adminController.listCompany);
router.patch(
  "/company/change-status/:id",
  authMiddleware.verifyTokenAdmin,
  adminValidate.changeStatusPatch,
  adminController.changeStatusCompanyPatch
);

router.get("/user/list", authMiddleware.verifyTokenAdmin, adminController.listUser);
router.patch(
  "/user/change-status/:id",
  authMiddleware.verifyTokenAdmin,
  adminValidate.changeStatusPatch,
  adminController.changeStatusUserPatch
);

router.get("/job/list", authMiddleware.verifyTokenAdmin, adminController.listJob);
router.delete("/job/delete/:id", authMiddleware.verifyTokenAdmin, adminController.deleteJobDel);

router.get("/city/list", authMiddleware.verifyTokenAdmin, adminController.listCity);
router.post("/city/create", authMiddleware.verifyTokenAdmin, adminValidate.cityPost, adminController.createCityPost);
router.patch("/city/edit/:id", authMiddleware.verifyTokenAdmin, adminValidate.cityPost, adminController.editCityPatch);
router.delete("/city/delete/:id", authMiddleware.verifyTokenAdmin, adminController.deleteCityDel);

export default router;
