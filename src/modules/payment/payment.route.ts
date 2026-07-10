import { Router } from "express";
import { Role } from "../../../generated/prisma";
import { auth } from "../../middlewares/auth";
import { validateRequest } from "../../utils/validateRequest";
import { paymentController } from "./payment.controller";
import { paymentValidation } from "./payment.validation";

const router = Router();

router.post(
    "/create",
    auth(Role.TENANT),
    validateRequest(paymentValidation.createPaymentSchema),
    paymentController.createPaymentSession
);


router.post("/confirm", auth(Role.TENANT), paymentController.confirmPayment);

router.get("/", auth(Role.TENANT), paymentController.getMyPayments);

router.get("/:paymentId", auth(), paymentController.getPaymentById);

export const paymentRoutes = router;
