import { NextFunction, Request, Response } from "express";
import httpStatus from "http-status";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { propertyService } from "./property.service";

const createProperty = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const landlordId = req.user?.id as string;
    const result = await propertyService.createProperty(req.body, landlordId);

    sendResponse(res, {
        success: true,
        statusCode: httpStatus.CREATED,
        message: "Property listing created successfully",
        data: result,
    });
});

const getAllProperties = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const result = await propertyService.getAllProperties(req.query);

    sendResponse(res, {
        success: true,
        statusCode: httpStatus.OK,
        message: "Properties retrieved successfully",
        data: result.data,
        meta: result.meta,
    });
});

const getPropertyById = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const { propertyId } = req.params;
    const result = await propertyService.getPropertyById(propertyId as string);

    sendResponse(res, {
        success: true,
        statusCode: httpStatus.OK,
        message: "Property retrieved successfully",
        data: result,
    });
});

const getMyProperties = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const landlordId = req.user?.id as string;
    const result = await propertyService.getMyProperties(landlordId);

    sendResponse(res, {
        success: true,
        statusCode: httpStatus.OK,
        message: "Your properties retrieved successfully",
        data: result,
    });
});

const updateProperty = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const landlordId = req.user?.id as string;
    const { propertyId } = req.params;
    const result = await propertyService.updateProperty(propertyId as string, landlordId, req.body);

    sendResponse(res, {
        success: true,
        statusCode: httpStatus.OK,
        message: "Property updated successfully",
        data: result,
    });
});

const deleteProperty = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const landlordId = req.user?.id as string;
    const { propertyId } = req.params;
    await propertyService.deleteProperty(propertyId as string, landlordId);

    sendResponse(res, {
        success: true,
        statusCode: httpStatus.OK,
        message: "Property deleted successfully",
        data: null,
    });
});

export const propertyController = {
    createProperty,
    getAllProperties,
    getPropertyById,
    getMyProperties,
    updateProperty,
    deleteProperty,
};
