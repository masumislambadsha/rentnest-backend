import { NextFunction, Request, Response } from "express";
import httpStatus from "http-status";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { rentalService } from "./rental.service";

const createRentalRequest = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const tenantId = req.user?.id as string;
    const result = await rentalService.createRentalRequest(req.body, tenantId);

    sendResponse(res, {
        success: true,
        statusCode: httpStatus.CREATED,
        message: "Rental request submitted successfully",
        data: result,
    });
});

const getMyRentalRequests = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const tenantId = req.user?.id as string;
    const result = await rentalService.getMyRentalRequests(tenantId);

    sendResponse(res, {
        success: true,
        statusCode: httpStatus.OK,
        message: "Rental requests retrieved successfully",
        data: result,
    });
});

const getRentalRequestById = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const { rentalId } = req.params;
    const userId = req.user?.id as string;
    const role = req.user?.role as string;

    const result = await rentalService.getRentalRequestById(rentalId as string, userId, role);

    sendResponse(res, {
        success: true,
        statusCode: httpStatus.OK,
        message: "Rental request retrieved successfully",
        data: result,
    });
});

const getRequestsForLandlord = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const landlordId = req.user?.id as string;
    const result = await rentalService.getRequestsForLandlord(landlordId);

    sendResponse(res, {
        success: true,
        statusCode: httpStatus.OK,
        message: "Rental requests for your properties retrieved successfully",
        data: result,
    });
});

const updateRentalRequestStatus = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const landlordId = req.user?.id as string;
    const { rentalId } = req.params;
    const { status } = req.body;

    const result = await rentalService.updateRentalRequestStatus(rentalId as string, landlordId, status);

    sendResponse(res, {
        success: true,
        statusCode: httpStatus.OK,
        message: `Rental request ${status.toLowerCase()} successfully`,
        data: result,
    });
});

export const rentalController = {
    createRentalRequest,
    getMyRentalRequests,
    getRentalRequestById,
    getRequestsForLandlord,
    updateRentalRequestStatus,
};
