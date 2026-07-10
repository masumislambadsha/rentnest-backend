import { Router } from "express";
import { auth } from "../../middlewares/auth";
import { validateRequest } from "../../utils/validateRequest";
import { userController } from "./user.controller";
import { userValidation } from "./user.validation";

const router = Router();

router.put("/my-profile", auth(), validateRequest(userValidation.updateProfileSchema), userController.updateMyProfile);

export const userRoutes = router;
