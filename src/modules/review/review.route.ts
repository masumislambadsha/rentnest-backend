import { Router } from "express";
import { Role } from "../../../generated/prisma";
import { auth } from "../../middlewares/auth";
import { validateRequest } from "../../utils/validateRequest";
import { reviewController } from "./review.controller";
import { reviewValidation } from "./review.validation";

const router = Router();

router.post(
    "/",
    auth(Role.TENANT),
    validateRequest(reviewValidation.createReviewSchema),
    reviewController.createReview
);

export const reviewRoutes = router;
