import type { Repository } from "typeorm";
import { Tenant } from "../entities/Tenant.ts";
import type { TenantData } from "../types/index.ts";
import createHttpError from "http-errors";

export class TenantService {
    constructor(private tenantRepository: Repository<Tenant>) {}

    async create({ name, address }: TenantData) {
        const tenant = await this.tenantRepository.findOne({
            where: { name: name },
        });

        if (tenant) {
            const err = createHttpError(400, "tenant already exists");
            throw err;
        }
        try {
            const tenant = await this.tenantRepository.save({
                name,
                address,
            });

            return tenant;
        } catch (err) {
            console.error("Database error:", err);
            throw createHttpError(500, "Unable to save tenant data");
        }
    }
}
