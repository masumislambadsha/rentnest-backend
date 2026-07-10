import { z } from "zod";

const createPaymentSchema = z.object({
    body: z.object({
        rentalRequestId: z.string({ required_error: "Rental request id is required" }),
    }),
});

export const paymentValidation = {
    createPaymentSchema,
};
