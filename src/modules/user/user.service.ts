import { prisma } from "../../lib/prisma";
import { IUpdateProfilePayload } from "./user.interface";

const updateMyProfile = async (userId: string, payload: IUpdateProfilePayload) => {
    const updatedUser = await prisma.user.update({
        where: { id: userId },
        data: payload,
        omit: { password: true },
    });

    return updatedUser;
};

export const userService = {
    updateMyProfile,
};
