import type { Repository } from "typeorm";
import { Tenant } from "../entities/Tenant";
import type { TenantData } from "../types/index";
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

    async findAll() {
        return await this.tenantRepository.find();
    }

    async findTenantById(id: number) {
        const tenant = await this.tenantRepository.findOne({
            where: { id },
        });

        if (!tenant) {
            throw createHttpError(404, "Tenant not found");
        }

        return tenant;
    }

    async updateTenant(id: number, data: Partial<TenantData>) {
        const tenant = await this.findTenantById(id);

        Object.assign(tenant, data);

        return await this.tenantRepository.save(tenant);
    }

    async deleteTenant(id: number) {
        const result = await this.tenantRepository.delete(id);

        if (result.affected === 0) {
            throw createHttpError(404, "Tenant not found");
        }

        return result;
    }
}
