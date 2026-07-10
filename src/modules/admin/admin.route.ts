import { Router } from "express";
import { Role } from "../../../generated/prisma";
import { auth } from "../../middlewares/auth";
import { validateRequest } from "../../utils/validateRequest";
import { adminController } from "./admin.controller";
import { adminValidation } from "./admin.validation";

const router = Router();

router.get("/users", auth(Role.ADMIN), adminController.getAllUsers);

router.patch(
    "/users/:userId",
    auth(Role.ADMIN),
    validateRequest(adminValidation.updateUserStatusSchema),
    adminController.updateUserStatus
);

router.get("/properties", auth(Role.ADMIN), adminController.getAllProperties);

router.get("/rentals", auth(Role.ADMIN), adminController.getAllRentalRequests);

export const adminRoutes = router;
