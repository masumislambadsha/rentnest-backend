import { randomUUID } from "crypto";
import httpStatus from "http-status";
import Stripe from "stripe";
import { PaymentStatus, RentalStatus } from "../../../generated/prisma";
import config from "../../config";
import { prisma } from "../../lib/prisma";
import { stripe } from "../../lib/stripe";
import { AppError } from "../../utils/AppError";

const createPaymentSession = async (
  rentalRequestId: string,
  tenantId: string,
) => {
  const rentalRequest = await prisma.rentalRequest.findUnique({
    where: { id: rentalRequestId },
    include: { property: true, payment: true },
  });

  if (!rentalRequest) {
    throw new AppError(httpStatus.NOT_FOUND, "Rental request not found");
  }

  if (rentalRequest.tenantId !== tenantId) {
    throw new AppError(httpStatus.FORBIDDEN, "This is not your rental request");
  }

  if (rentalRequest.status !== RentalStatus.APPROVED) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "Payment can only be made for approved rental requests",
    );
  }

  if (
    rentalRequest.payment &&
    rentalRequest.payment.status === PaymentStatus.COMPLETED
  ) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "This rental request has already been paid for",
    );
  }

  const transactionId = `RENT-${randomUUID()}`;

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    payment_method_types: ["card"],
    line_items: [
      {
        price_data: {
          currency: "usd",
          product_data: {
            name: rentalRequest.property.title,
            description: `Rent payment for ${rentalRequest.property.address}, ${rentalRequest.property.city}`,
          },
          unit_amount: Math.round(rentalRequest.property.price * 100),
        },
        quantity: 1,
      },
    ],
    customer_email: undefined,
    success_url: `${config.frontend_url}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${config.frontend_url}/payment/cancel`,
    metadata: {
      rentalRequestId,
      tenantId,
      transactionId,
    },
  });

  await prisma.payment.upsert({
    where: { rentalRequestId },
    create: {
      transactionId,
      amount: rentalRequest.property.price,
      provider: "STRIPE",
      status: PaymentStatus.PENDING,
      stripeSessionId: session.id,
      tenantId,
      rentalRequestId,
    },
    update: {
      transactionId,
      stripeSessionId: session.id,
      status: PaymentStatus.PENDING,
    },
  });

  return { paymentUrl: session.url, transactionId };
};

const handleWebhook = async (payload: Buffer, signature: string) => {
  const event = stripe.webhooks.constructEvent(
    payload,
    signature,
    config.stripe_webhook_secret,
  );

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const { rentalRequestId } = session.metadata || {};

    if (!rentalRequestId) {
      console.log("Webhook: missing rentalRequestId in session metadata");
      return;
    }

    await prisma.$transaction(async (tx) => {
      await tx.payment.update({
        where: { rentalRequestId },
        data: { status: PaymentStatus.COMPLETED, paidAt: new Date() },
      });

      await tx.rentalRequest.update({
        where: { id: rentalRequestId },
        data: { status: RentalStatus.ACTIVE },
      });

      await tx.property.update({
        where: {
          id: (await tx.rentalRequest.findUnique({
            where: { id: rentalRequestId },
          }))!.propertyId,
        },
        data: { status: "RENTED" },
      });
    });
  } else if (event.type === "checkout.session.expired") {
    const session = event.data.object as Stripe.Checkout.Session;
    const { rentalRequestId } = session.metadata || {};

    if (rentalRequestId) {
      await prisma.payment.update({
        where: { rentalRequestId },
        data: { status: PaymentStatus.FAILED },
      });
    }
  } else {
    console.log(`Unhandled Stripe event type: ${event.type}`);
  }
};

const confirmPayment = async (sessionId: string, tenantId: string) => {
  const session = await stripe.checkout.sessions.retrieve(sessionId);

  if (session.payment_status !== "paid") {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "Payment has not been completed yet",
    );
  }

  const rentalRequestId = session.metadata?.rentalRequestId;

  if (!rentalRequestId) {
    throw new AppError(httpStatus.BAD_REQUEST, "Invalid payment session");
  }

  const payment = await prisma.payment.findUnique({
    where: { rentalRequestId },
  });

  if (!payment || payment.tenantId !== tenantId) {
    throw new AppError(
      httpStatus.FORBIDDEN,
      "This payment does not belong to you",
    );
  }

  if (payment.status !== PaymentStatus.COMPLETED) {
    await prisma.$transaction(async (tx) => {
      await tx.payment.update({
        where: { rentalRequestId },
        data: { status: PaymentStatus.COMPLETED, paidAt: new Date() },
      });

      const rentalRequest = await tx.rentalRequest.update({
        where: { id: rentalRequestId },
        data: { status: RentalStatus.ACTIVE },
      });

      await tx.property.update({
        where: { id: rentalRequest.propertyId },
        data: { status: "RENTED" },
      });
    });
  }

  const updatedPayment = await prisma.payment.findUnique({
    where: { rentalRequestId },
  });

  return updatedPayment;
};

const getMyPayments = async (tenantId: string) => {
  const result = await prisma.payment.findMany({
    where: { tenantId },
    include: { rentalRequest: { include: { property: true } } },
    orderBy: { createdAt: "desc" },
  });

  return result;
};

const getPaymentById = async (id: string, userId: string, role: string) => {
  const payment = await prisma.payment.findUnique({
    where: { id },
    include: { rentalRequest: { include: { property: true } } },
  });

  if (!payment) {
    throw new AppError(httpStatus.NOT_FOUND, "Payment not found");
  }

  if (role !== "ADMIN" && payment.tenantId !== userId) {
    throw new AppError(
      httpStatus.FORBIDDEN,
      "You don't have permission to view this payment",
    );
  }

  return payment;
};

export const paymentService = {
  createPaymentSession,
  handleWebhook,
  confirmPayment,
  getMyPayments,
  getPaymentById,
};
