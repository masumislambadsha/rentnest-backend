import { NextFunction, Request, Response } from "express";
import httpStatus from "http-status";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { paymentService } from "./payment.service";

const createPaymentSession = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const tenantId = req.user?.id as string;
    const { rentalRequestId } = req.body;

    const result = await paymentService.createPaymentSession(rentalRequestId, tenantId);

    sendResponse(res, {
        success: true,
        statusCode: httpStatus.OK,
        message: "Payment session created successfully",
        data: result,
    });
});

// Stripe webhook endpoint
const handleWebhook = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const signature = req.headers["stripe-signature"] as string;

    await paymentService.handleWebhook(req.body as Buffer, signature);

    res.status(httpStatus.OK).json({ received: true });
});

const confirmPayment = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const tenantId = req.user?.id as string;
    const { sessionId } = req.body;

    const result = await paymentService.confirmPayment(sessionId, tenantId);

    sendResponse(res, {
        success: true,
        statusCode: httpStatus.OK,
        message: "Payment confirmed successfully",
        data: result,
    });
});

const getMyPayments = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const tenantId = req.user?.id as string;
    const result = await paymentService.getMyPayments(tenantId);

    sendResponse(res, {
        success: true,
        statusCode: httpStatus.OK,
        message: "Payment history retrieved successfully",
        data: result,
    });
});

const getPaymentById = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const { paymentId } = req.params;
    const userId = req.user?.id as string;
    const role = req.user?.role as string;

    const result = await paymentService.getPaymentById(paymentId as string, userId, role);

    sendResponse(res, {
        success: true,
        statusCode: httpStatus.OK,
        message: "Payment details retrieved successfully",
        data: result,
    });
});

export const paymentController = {
    createPaymentSession,
    handleWebhook,
    confirmPayment,
    getMyPayments,
    getPaymentById,
};
