import type { Request } from "express";
export interface Userdata {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    role: string;
}

export interface TenantData {
    name: string;
    address: string;
}

export interface RegisterRequest extends Request {
    body: Userdata;
}

export interface AuthRequest extends Request {
    auth: {
        sub: string;
        role: string;
        id?: number;
    };
}

export type AuthCookie = {
    accessToken: string;
    refreshToken: string;
};

export interface IRefreshTokenPayload {
    id: string;
}

export interface TenantRequest extends Request {
    body: TenantData;
}
