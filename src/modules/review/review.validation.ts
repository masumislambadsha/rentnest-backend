import { z } from "zod";

const createReviewSchema = z.object({
    body: z.object({
        rentalRequestId: z.string({ required_error: "Rental request id is required" }),
        rating: z.number({ required_error: "Rating is required" }).int().min(1).max(5),
        comment: z.string({ required_error: "Comment is required" }).min(3),
    }),
});

export const reviewValidation = {
    createReviewSchema,
};
