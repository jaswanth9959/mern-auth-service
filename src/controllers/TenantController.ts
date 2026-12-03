import type { NextFunction, Response } from "express";
import type { TenantRequest } from "../types/index.ts";
import { TenantService } from "./../services/TenantService.ts";
import type { Logger } from "winston";
import { validationResult } from "express-validator";

export class TenantController {
    constructor(
        private tenantService: TenantService,
        private logger: Logger,
    ) {}
    async create(req: TenantRequest, res: Response, next: NextFunction) {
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
}
