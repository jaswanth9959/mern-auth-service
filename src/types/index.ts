import type { Request } from "express";

export interface Userdata {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    role: string;
    tenantId?: number | undefined;
}

export interface RegisterUserRequest extends Request {
    body: Userdata;
}

export interface AuthRequest extends Request {
    auth: {
        sub: string;
        role: string;
        id?: number;
        tenant: string;
        firstName: string;
        lastName: string;
        email: string;
    };
}

export type AuthCookie = {
    accessToken: string;
    refreshToken: string;
};

export interface IRefreshTokenPayload {
    id: string;
}

export interface TenantData {
    name: string;
    address: string;
}

export interface TenantCreateRequest extends Request {
    body: TenantData;
}

export interface TenantUpdateRequest extends Request {
    body: {
        id: unknown;
        name?: string;
        address?: string;
    };
}

export interface TenantIdRequest extends Request {
    body: {
        id: unknown;
    };
}

export interface UserCreateRequest extends Request {
    body: Userdata;
}

export interface UserUpdateRequest extends Request {
    body: {
        id: unknown;
        firstName: string;
        lastName: string;
        email: string;
        password: string;
        role: string;
        tenantId: number;
    };
}

export interface UserIdRequest extends Request {
    body: {
        id: unknown;
    };
}

export interface LimitedUserData {
    firstName: string;
    lastName: string;
    role: string;
    email: string;
    tenantId: number;
}
