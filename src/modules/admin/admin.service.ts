import httpStatus from "http-status";
import { ActiveStatus, Role } from "../../../generated/prisma";
import { prisma } from "../../lib/prisma";
import { AppError } from "../../utils/AppError";

const getAllUsers = async () => {
    const result = await prisma.user.findMany({
        where: { role: { not: Role.ADMIN } },
        omit: { password: true },
        orderBy: { createdAt: "desc" },
    });

    return result;
};

const updateUserStatus = async (userId: string, activeStatus: ActiveStatus) => {
    const user = await prisma.user.findUnique({ where: { id: userId } });

    if (!user) {
        throw new AppError(httpStatus.NOT_FOUND, "User not found");
    }

    if (user.role === Role.ADMIN) {
        throw new AppError(httpStatus.FORBIDDEN, "You cannot change the status of another admin");
    }

    const result = await prisma.user.update({
        where: { id: userId },
        data: { activeStatus },
        omit: { password: true },
    });

    return result;
};

const getAllProperties = async () => {
    const result = await prisma.property.findMany({
        include: { landlord: { select: { id: true, name: true, email: true } }, category: true },
        orderBy: { createdAt: "desc" },
    });

    return result;
};

const getAllRentalRequests = async () => {
    const result = await prisma.rentalRequest.findMany({
        include: {
            tenant: { select: { id: true, name: true, email: true } },
            property: { include: { landlord: { select: { id: true, name: true, email: true } } } },
            payment: true,
        },
        orderBy: { createdAt: "desc" },
    });

    return result;
};

export const adminService = {
    getAllUsers,
    updateUserStatus,
    getAllProperties,
    getAllRentalRequests,
};
