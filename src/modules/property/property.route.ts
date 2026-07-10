import { Router } from "express";
import { Role } from "../../../generated/prisma";
import { auth } from "../../middlewares/auth";
import { validateRequest } from "../../utils/validateRequest";
import { propertyController } from "./property.controller";
import { propertyValidation } from "./property.validation";

const router = Router();


router.get("/", propertyController.getAllProperties);
router.get("/:propertyId", propertyController.getPropertyById);

export const propertyRoutes = router;


const landlordRouter = Router();

landlordRouter.post(
    "/",
    auth(Role.LANDLORD),
    validateRequest(propertyValidation.createPropertySchema),
    propertyController.createProperty
);

landlordRouter.get("/", auth(Role.LANDLORD), propertyController.getMyProperties);

landlordRouter.put(
    "/:propertyId",
    auth(Role.LANDLORD),
    validateRequest(propertyValidation.updatePropertySchema),
    propertyController.updateProperty
);

landlordRouter.delete("/:propertyId", auth(Role.LANDLORD), propertyController.deleteProperty);

export const landlordPropertyRoutes = landlordRouter;
