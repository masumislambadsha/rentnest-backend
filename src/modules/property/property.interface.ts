import { PropertyStatus } from "../../../generated/prisma";

export interface ICreatePropertyPayload {
    title: string;
    description: string;
    address: string;
    city: string;
    price: number;
    bedrooms?: number;
    bathrooms?: number;
    sizeSqft?: number;
    amenities?: string[];
    images?: string[];
    categoryId?: string;
    status?: PropertyStatus;
}

export interface IUpdatePropertyPayload extends Partial<ICreatePropertyPayload> {}

export interface IPropertyQuery {
    searchTerm?: string;
    city?: string;
    categoryId?: string;
    minPrice?: string;
    maxPrice?: string;
    bedrooms?: string;
    status?: string;
    page?: string;
    limit?: string;
    sortBy?: string;
    sortOrder?: string;
}
