import type { NextFunction, Response, Request } from "express";
import type {
    TenantCreateRequest,
    TenantData,
    TenantIdRequest,
    TenantUpdateRequest,
} from "../types/index";
import { TenantService } from "./../services/TenantService";
import type { Logger } from "winston";
import { validationResult } from "express-validator";
import createHttpError from "http-errors";

export class TenantController {
    constructor(
        private tenantService: TenantService,
        private logger: Logger,
    ) {}
    async create(req: TenantCreateRequest, res: Response, next: NextFunction) {
        const result = validationResult(req);
        if (!result.isEmpty()) {
            return res.status(400).json({ errors: result.array() });
        }
        const { name, address } = req.body;
        this.logger.debug("new request to create a tenant", {
            name,
            address,
        });
        try {
            const tenant = await this.tenantService.create({
                name,
                address,
            });
            this.logger.info("tenant has been ceated", { id: tenant.id });
            res.status(201).json({
                message: "Tenant created successfully",
                id: tenant.id,
            });
        } catch (err) {
            next(err);
        }
    }

    async getTenants(req: Request, res: Response, next: NextFunction) {
        try {
            const tenants = await this.tenantService.findAll();
            res.status(200).json({ data: tenants });
        } catch (err) {
            next(err);
        }
    }

    async getTenantById(
        req: TenantIdRequest,
        res: Response,
        next: NextFunction,
    ) {
        try {
            const { id } = req.body;

            if (typeof id !== "number" || !Number.isInteger(id) || id <= 0) {
                throw createHttpError(400, "Invalid tenant ID");
            }

            const tenant = await this.tenantService.findTenantById(Number(id));

            res.status(200).json(tenant);
        } catch (err) {
            next(err);
        }
    }

    async updateTenant(
        req: TenantUpdateRequest,
        res: Response,
        next: NextFunction,
    ) {
        try {
            const { id, name, address } = req.body;

            if (typeof id !== "number" || !Number.isInteger(id) || id <= 0) {
                throw createHttpError(400, "Invalid tenant ID");
            }

            if (name === undefined && address === undefined) {
                throw createHttpError(400, "No fields provided to update");
            }

            if (name !== undefined && typeof name !== "string") {
                throw createHttpError(400, "Invalid tenant name");
            }

            if (address !== undefined && typeof address !== "string") {
                throw createHttpError(400, "Invalid tenant address");
            }

            const updateData: Partial<TenantData> = {};

            if (name !== undefined) {
                updateData.name = name;
            }

            if (address !== undefined) {
                updateData.address = address;
            }

            const tenant = await this.tenantService.updateTenant(
                id,
                updateData,
            );

            res.status(200).json({
                message: "Tenant updated successfully",
                data: tenant,
            });
        } catch (err) {
            next(err);
        }
    }

    async deleteTenantById(
        req: TenantIdRequest,
        res: Response,
        next: NextFunction,
    ) {
        try {
            const id = req.body.id;

            if (typeof id !== "number" || !Number.isInteger(id) || id <= 0) {
                throw createHttpError(400, "Invalid tenant ID");
            }

            await this.tenantService.deleteTenant(id);

            res.status(200).json({
                message: "Tenant deleted successfully",
                id,
            });
        } catch (err) {
            next(err);
        }
    }
}
