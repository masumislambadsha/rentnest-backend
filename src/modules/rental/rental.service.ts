import httpStatus from "http-status";
import { RentalStatus } from "../../../generated/prisma";
import { prisma } from "../../lib/prisma";
import { AppError } from "../../utils/AppError";
import { ICreateRentalPayload } from "./rental.interface";

const createRentalRequest = async (payload: ICreateRentalPayload, tenantId: string) => {
    const property = await prisma.property.findUnique({ where: { id: payload.propertyId } });

    if (!property) {
        throw new AppError(httpStatus.NOT_FOUND, "Property not found");
    }

    if (property.status !== "AVAILABLE") {
        throw new AppError(httpStatus.BAD_REQUEST, "This property is not available for rent");
    }

    const existingPendingRequest = await prisma.rentalRequest.findFirst({
        where: {
            propertyId: payload.propertyId,
            tenantId,
            status: { in: [RentalStatus.PENDING, RentalStatus.APPROVED, RentalStatus.ACTIVE] },
        },
    });

    if (existingPendingRequest) {
        throw new AppError(httpStatus.BAD_REQUEST, "You already have an active or pending request for this property");
    }

    const result = await prisma.rentalRequest.create({
        data: {
            tenantId,
            propertyId: payload.propertyId,
            moveInDate: new Date(payload.moveInDate),
            message: payload.message,
        },
        include: { property: true },
    });

    return result;
};

const getMyRentalRequests = async (tenantId: string) => {
    const result = await prisma.rentalRequest.findMany({
        where: { tenantId },
        include: {
            property: { include: { landlord: { select: { id: true, name: true, email: true, phone: true } } } },
            payment: true,
        },
        orderBy: { createdAt: "desc" },
    });

    return result;
};

const getRentalRequestById = async (id: string, userId: string, role: string) => {
    const rentalRequest = await prisma.rentalRequest.findUnique({
        where: { id },
        include: {
            property: { include: { landlord: { select: { id: true, name: true, email: true, phone: true } } } },
            tenant: { select: { id: true, name: true, email: true, phone: true } },
            payment: true,
        },
    });

    if (!rentalRequest) {
        throw new AppError(httpStatus.NOT_FOUND, "Rental request not found");
    }

    const isOwnerTenant = rentalRequest.tenantId === userId;
    const isOwnerLandlord = rentalRequest.property.landlordId === userId;

    if (role !== "ADMIN" && !isOwnerTenant && !isOwnerLandlord) {
        throw new AppError(httpStatus.FORBIDDEN, "You don't have permission to view this rental request");
    }

    return rentalRequest;
};

const getRequestsForLandlord = async (landlordId: string) => {
    const result = await prisma.rentalRequest.findMany({
        where: { property: { landlordId } },
        include: {
            property: true,
            tenant: { select: { id: true, name: true, email: true, phone: true } },
            payment: true,
        },
        orderBy: { createdAt: "desc" },
    });

    return result;
};

const updateRentalRequestStatus = async (id: string, landlordId: string, status: "APPROVED" | "REJECTED") => {
    const rentalRequest = await prisma.rentalRequest.findUnique({
        where: { id },
        include: { property: true },
    });

    if (!rentalRequest) {
        throw new AppError(httpStatus.NOT_FOUND, "Rental request not found");
    }

    if (rentalRequest.property.landlordId !== landlordId) {
        throw new AppError(httpStatus.FORBIDDEN, "You don't own the property for this rental request");
    }

    if (rentalRequest.status !== RentalStatus.PENDING) {
        throw new AppError(httpStatus.BAD_REQUEST, "Only pending requests can be approved or rejected");
    }

    const result = await prisma.rentalRequest.update({
        where: { id },
        data: { status },
    });

    return result;
};

export const rentalService = {
    createRentalRequest,
    getMyRentalRequests,
    getRentalRequestById,
    getRequestsForLandlord,
    updateRentalRequestStatus,
};
