import { z } from "zod";

const createRentalSchema = z.object({
    body: z.object({
        propertyId: z.string({ required_error: "Property id is required" }),
        moveInDate: z.string({ required_error: "Move-in date is required" }),
        message: z.string().optional(),
    }),
});

const updateRentalStatusSchema = z.object({
    body: z.object({
        status: z.enum(["APPROVED", "REJECTED"], {
            required_error: "Status is required (APPROVED or REJECTED)",
        }),
    }),
});

export const rentalValidation = {
    createRentalSchema,
    updateRentalStatusSchema,
};
