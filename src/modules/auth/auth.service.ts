import bcrypt from "bcryptjs";
import httpStatus from "http-status";
import { JwtPayload, SignOptions } from "jsonwebtoken";
import { ActiveStatus, Role } from "../../../generated/prisma";
import config from "../../config";
import { prisma } from "../../lib/prisma";
import { AppError } from "../../utils/AppError";
import { jwtUtils } from "../../utils/jwt";
import { ILoginPayload, IRegisterPayload } from "./auth.interface";

const registerUser = async (payload: IRegisterPayload) => {
    const { name, email, password, phone, role } = payload;

    if (role === Role.ADMIN) {
        throw new AppError(httpStatus.FORBIDDEN, "You cannot register as an admin");
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });

    if (existingUser) {
        throw new AppError(httpStatus.BAD_REQUEST, "A user with this email already exists");
    }

    const hashedPassword = await bcrypt.hash(password, Number(config.bcrypt_salt_rounds));

    const user = await prisma.user.create({
        data: { name, email, password: hashedPassword, phone, role },
        omit: { password: true },
    });

    return user;
};

const loginUser = async (payload: ILoginPayload) => {
    const { email, password } = payload;

    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
        throw new AppError(httpStatus.NOT_FOUND, "No user found with this email");
    }

    if (user.activeStatus === ActiveStatus.BLOCKED) {
        throw new AppError(httpStatus.FORBIDDEN, "Your account has been blocked. Please contact support.");
    }

    const isPasswordMatched = await bcrypt.compare(password, user.password);

    if (!isPasswordMatched) {
        throw new AppError(httpStatus.UNAUTHORIZED, "Incorrect password");
    }

    const jwtPayload = { id: user.id, name: user.name, email: user.email, role: user.role };

    const accessToken = jwtUtils.createToken(
        jwtPayload,
        config.jwt_access_secret,
        config.jwt_access_expires_in as SignOptions["expiresIn"]
    );

    const refreshToken = jwtUtils.createToken(
        jwtPayload,
        config.jwt_refresh_secret,
        config.jwt_refresh_expires_in as SignOptions["expiresIn"]
    );

    const { password: _pw, ...userWithoutPassword } = user;

    return { accessToken, refreshToken, user: userWithoutPassword };
};

const refreshToken = async (token: string) => {
    if (!token) {
        throw new AppError(httpStatus.UNAUTHORIZED, "Refresh token is required");
    }

    const verified = jwtUtils.verifyToken(token, config.jwt_refresh_secret);

    if (!verified.success) {
        throw new AppError(httpStatus.UNAUTHORIZED, verified.error as string);
    }

    const { id } = verified.data as JwtPayload;

    const user = await prisma.user.findUniqueOrThrow({ where: { id } });

    if (user.activeStatus === ActiveStatus.BLOCKED) {
        throw new AppError(httpStatus.FORBIDDEN, "Your account has been blocked. Please contact support.");
    }

    const jwtPayload = { id: user.id, name: user.name, email: user.email, role: user.role };

    const accessToken = jwtUtils.createToken(
        jwtPayload,
        config.jwt_access_secret,
        config.jwt_access_expires_in as SignOptions["expiresIn"]
    );

    return { accessToken };
};

const getMe = async (userId: string) => {
    const user = await prisma.user.findUniqueOrThrow({
        where: { id: userId },
        omit: { password: true },
    });

    return user;
};

export const authService = {
    registerUser,
    loginUser,
    refreshToken,
    getMe,
};
