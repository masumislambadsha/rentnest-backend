import httpStatus from "http-status";
import { RentalStatus } from "../../../generated/prisma";
import { prisma } from "../../lib/prisma";
import { AppError } from "../../utils/AppError";

const createReview = async (
  payload: { rentalRequestId: string; rating: number; comment: string },
  tenantId: string,
) => {
  const rentalRequest = await prisma.rentalRequest.findUnique({
    where: { id: payload.rentalRequestId },
    include: { review: true },
  });

  if (!rentalRequest) {
    throw new AppError(httpStatus.NOT_FOUND, "Rental request not found");
  }

  if (rentalRequest.tenantId !== tenantId) {
    throw new AppError(httpStatus.FORBIDDEN, "This is not your rental request");
  }

  if (
    !([RentalStatus.ACTIVE, RentalStatus.COMPLETED] as string[]).includes(
      rentalRequest.status,
    )
  ) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "You can only review a completed or active rental",
    );
  }

  if (rentalRequest.review) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "You have already reviewed this rental",
    );
  }

  const result = await prisma.review.create({
    data: {
      rating: payload.rating,
      comment: payload.comment,
      tenantId,
      propertyId: rentalRequest.propertyId,
      rentalRequestId: rentalRequest.id,
    },
  });

  return result;
};

export const reviewService = {
  createReview,
};
