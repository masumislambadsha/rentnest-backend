import { Role } from "../../../generated/prisma";

export interface IRegisterPayload {
    name: string;
    email: string;
    password: string;
    phone?: string;
    role: Role; 
}

export interface ILoginPayload {
    email: string;
    password: string;
}
