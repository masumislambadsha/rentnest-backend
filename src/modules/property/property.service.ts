import httpStatus from "http-status";
import { Prisma, PropertyStatus } from "../../../generated/prisma";
import { prisma } from "../../lib/prisma";
import { AppError } from "../../utils/AppError";
import { ICreatePropertyPayload, IPropertyQuery, IUpdatePropertyPayload } from "./property.interface";

const createProperty = async (payload: ICreatePropertyPayload, landlordId: string) => {
    const result = await prisma.property.create({
        data: {
            ...payload,
            landlordId,
        },
    });

    return result;
};

const getAllProperties = async (query: IPropertyQuery) => {
    const limit = query.limit ? Number(query.limit) : 10;
    const page = query.page ? Number(query.page) : 1;
    const skip = (page - 1) * limit;
    const sortBy = query.sortBy || "createdAt";
    const sortOrder = query.sortOrder === "asc" ? "asc" : "desc";

    const andConditions: Prisma.PropertyWhereInput[] = [{ status: PropertyStatus.AVAILABLE }];

    if (query.searchTerm) {
        andConditions.push({
            OR: [
                { title: { contains: query.searchTerm, mode: "insensitive" } },
                { description: { contains: query.searchTerm, mode: "insensitive" } },
                { city: { contains: query.searchTerm, mode: "insensitive" } },
            ],
        });
    }

    if (query.city) {
        andConditions.push({ city: { equals: query.city, mode: "insensitive" } });
    }

    if (query.categoryId) {
        andConditions.push({ categoryId: query.categoryId });
    }

    if (query.bedrooms) {
        andConditions.push({ bedrooms: Number(query.bedrooms) });
    }

    if (query.minPrice || query.maxPrice) {
        andConditions.push({
            price: {
                ...(query.minPrice ? { gte: Number(query.minPrice) } : {}),
                ...(query.maxPrice ? { lte: Number(query.maxPrice) } : {}),
            },
        });
    }

    const properties = await prisma.property.findMany({
        where: { AND: andConditions },
        take: limit,
        skip,
        orderBy: { [sortBy]: sortOrder },
        include: {
            category: true,
            landlord: { omit: { password: true } },
        },
    });

    const total = await prisma.property.count({ where: { AND: andConditions } });

    return {
        data: properties,
        meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
};

const getPropertyById = async (id: string) => {
    const property = await prisma.property.findUnique({
        where: { id },
        include: {
            category: true,
            landlord: { omit: { password: true } },
            reviews: {
                include: { tenant: { select: { id: true, name: true } } },
                orderBy: { createdAt: "desc" },
            },
        },
    });

    if (!property) {
        throw new AppError(httpStatus.NOT_FOUND, "Property not found");
    }

    return property;
};

const getMyProperties = async (landlordId: string) => {
    const result = await prisma.property.findMany({
        where: { landlordId },
        include: { category: true, _count: { select: { rentalRequests: true, reviews: true } } },
        orderBy: { createdAt: "desc" },
    });

    return result;
};

const updateProperty = async (id: string, landlordId: string, payload: IUpdatePropertyPayload) => {
    const property = await prisma.property.findUnique({ where: { id } });

    if (!property) {
        throw new AppError(httpStatus.NOT_FOUND, "Property not found");
    }

    if (property.landlordId !== landlordId) {
        throw new AppError(httpStatus.FORBIDDEN, "You are not the owner of this property");
    }

    const result = await prisma.property.update({ where: { id }, data: payload });

    return result;
};

const deleteProperty = async (id: string, landlordId: string) => {
    const property = await prisma.property.findUnique({ where: { id } });

    if (!property) {
        throw new AppError(httpStatus.NOT_FOUND, "Property not found");
    }

    if (property.landlordId !== landlordId) {
        throw new AppError(httpStatus.FORBIDDEN, "You are not the owner of this property");
    }

    await prisma.property.delete({ where: { id } });
};

export const propertyService = {
    createProperty,
    getAllProperties,
    getPropertyById,
    getMyProperties,
    updateProperty,
    deleteProperty,
};
