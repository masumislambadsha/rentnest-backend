import { Router } from "express";
import { auth } from "../../middlewares/auth";
import { validateRequest } from "../../utils/validateRequest";
import { authController } from "./auth.controller";
import { authValidation } from "./auth.validation";

const router = Router();

router.post("/register", validateRequest(authValidation.registerSchema), authController.registerUser);
router.post("/login", validateRequest(authValidation.loginSchema), authController.loginUser);
router.post("/refresh-token", authController.refreshToken);
router.get("/me", auth(), authController.getMe);

export const authRoutes = router;
