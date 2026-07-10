import { z } from "zod";

const updateUserStatusSchema = z.object({
    body: z.object({
        activeStatus: z.enum(["ACTIVE", "BLOCKED"], {
            required_error: "activeStatus is required (ACTIVE or BLOCKED)",
        }),
    }),
});

export const adminValidation = {
    updateUserStatusSchema,
};
