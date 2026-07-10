import { NextFunction, Request, Response } from "express";
import httpStatus from "http-status";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { authService } from "./auth.service";

const cookieOptions = (maxAge: number) => ({
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "none" as const,
    maxAge,
});

const registerUser = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const user = await authService.registerUser(req.body);

    sendResponse(res, {
        success: true,
        statusCode: httpStatus.CREATED,
        message: "User registered successfully",
        data: user,
    });
});

const loginUser = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const { accessToken, refreshToken, user } = await authService.loginUser(req.body);

    res.cookie("accessToken", accessToken, cookieOptions(1000 * 60 * 60 * 24));
    res.cookie("refreshToken", refreshToken, cookieOptions(1000 * 60 * 60 * 24 * 7));

    sendResponse(res, {
        success: true,
        statusCode: httpStatus.OK,
        message: "Logged in successfully",
        data: { accessToken, refreshToken, user },
    });
});

const refreshToken = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const token = req.cookies?.refreshToken || req.body.refreshToken;

    const { accessToken } = await authService.refreshToken(token);

    res.cookie("accessToken", accessToken, cookieOptions(1000 * 60 * 60 * 24));

    sendResponse(res, {
        success: true,
        statusCode: httpStatus.OK,
        message: "Access token refreshed successfully",
        data: { accessToken },
    });
});

const getMe = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const user = await authService.getMe(req.user?.id as string);

    sendResponse(res, {
        success: true,
        statusCode: httpStatus.OK,
        message: "Current user retrieved successfully",
        data: user,
    });
});

export const authController = {
    registerUser,
    loginUser,
    refreshToken,
    getMe,
};
