import { z } from "zod";

const createPropertySchema = z.object({
    body: z.object({
        title: z.string({ required_error: "Title is required" }).min(3),
        description: z.string({ required_error: "Description is required" }).min(10),
        address: z.string({ required_error: "Address is required" }),
        city: z.string({ required_error: "City is required" }),
        price: z.number({ required_error: "Price is required" }).positive(),
        bedrooms: z.number().int().positive().optional(),
        bathrooms: z.number().int().positive().optional(),
        sizeSqft: z.number().positive().optional(),
        amenities: z.array(z.string()).optional(),
        images: z.array(z.string()).optional(),
        categoryId: z.string().optional(),
    }),
});

const updatePropertySchema = z.object({
    body: z.object({
        title: z.string().min(3).optional(),
        description: z.string().min(10).optional(),
        address: z.string().optional(),
        city: z.string().optional(),
        price: z.number().positive().optional(),
        bedrooms: z.number().int().positive().optional(),
        bathrooms: z.number().int().positive().optional(),
        sizeSqft: z.number().positive().optional(),
        amenities: z.array(z.string()).optional(),
        images: z.array(z.string()).optional(),
        categoryId: z.string().optional(),
        status: z.enum(["AVAILABLE", "RENTED", "UNAVAILABLE"]).optional(),
    }),
});

export const propertyValidation = {
    createPropertySchema,
    updatePropertySchema,
};
