import { Router } from "express";
import { Role } from "../../../generated/prisma";
import { auth } from "../../middlewares/auth";
import { validateRequest } from "../../utils/validateRequest";
import { rentalController } from "./rental.controller";
import { rentalValidation } from "./rental.validation";

const router = Router();

router.post(
    "/",
    auth(Role.TENANT),
    validateRequest(rentalValidation.createRentalSchema),
    rentalController.createRentalRequest
);

router.get("/", auth(Role.TENANT), rentalController.getMyRentalRequests);

router.get("/:rentalId", auth(), rentalController.getRentalRequestById);

export const rentalRoutes = router;

const landlordRouter = Router();

landlordRouter.get("/", auth(Role.LANDLORD), rentalController.getRequestsForLandlord);

landlordRouter.patch(
    "/:rentalId",
    auth(Role.LANDLORD),
    validateRequest(rentalValidation.updateRentalStatusSchema),
    rentalController.updateRentalRequestStatus
);

export const landlordRentalRoutes = landlordRouter;
