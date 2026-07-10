import { RentalStatus } from "../../../generated/prisma";

export interface ICreateRentalPayload {
    propertyId: string;
    moveInDate: string;
    message?: string;
}

export interface IUpdateRentalStatusPayload {
    status: RentalStatus;
}
