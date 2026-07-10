import { z } from "zod";

const registerSchema = z.object({
    body: z.object({
        name: z.string({ required_error: "Name is required" }).min(2),
        email: z.string({ required_error: "Email is required" }).email("Invalid email address"),
        password: z.string({ required_error: "Password is required" }).min(6, "Password must be at least 6 characters"),
        phone: z.string().optional(),
        role: z.enum(["TENANT", "LANDLORD"], {
            required_error: "Role is required (TENANT or LANDLORD)",
        }),
    }),
});

const loginSchema = z.object({
    body: z.object({
        email: z.string({ required_error: "Email is required" }).email("Invalid email address"),
        password: z.string({ required_error: "Password is required" }),
    }),
});

export const authValidation = {
    registerSchema,
    loginSchema,
};
