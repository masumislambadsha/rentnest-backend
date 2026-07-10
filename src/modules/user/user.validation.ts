import { z } from "zod";

const updateProfileSchema = z.object({
    body: z.object({
        name: z.string().min(2).optional(),
        phone: z.string().optional(),
    }),
});

export const userValidation = {
    updateProfileSchema,
};
