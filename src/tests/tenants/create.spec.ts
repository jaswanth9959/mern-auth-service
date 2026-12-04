import request from "supertest";
import app from "../../app.ts";
import type { DataSource } from "typeorm";
import { AppDataSource } from "../../config/data-source.ts";
import { User } from "../../entities/User.ts";
import { RefreshToken } from "./../../entities/RefreshToken.ts";
import { Tenant } from "../../entities/Tenant.ts";
import createJWKSMock from "mock-jwks";
import { ROLES } from "../../constants/index.ts";

describe("POST /tenant", () => {
    let connection: DataSource;
    let jwks: ReturnType<typeof createJWKSMock>;

    const createTenantData = () => ({
        name: "tenant name",
        address: "tenant address",
    });

    beforeAll(async () => {
        jwks = createJWKSMock("http://localhost:5501");
        connection = await AppDataSource.initialize();
    });

    beforeEach(async () => {
        jwks.start();
        // Delete child records first
        await connection
            .createQueryBuilder()
            .delete()
            .from(RefreshToken)
            .execute();

        // Delete tenant records
        await connection.createQueryBuilder().delete().from(Tenant).execute();

        // Delete parent records next
        await connection.createQueryBuilder().delete().from(User).execute();
    });

    afterEach(() => {
        jwks.stop();
    });

    afterAll(async () => {
        if (connection?.isInitialized) {
            await connection.destroy();
        }
    });

    describe("Successful tenant creation", () => {
        it("should return 201 and JSON response", async () => {
            const accessToken = jwks.token({
                sub: "1",
                role: ROLES.ADMIN,
            });
            const response = await request(app)
                .post("/tenant")
                .set("Cookie", [`accessToken=${accessToken};`])
                .send(createTenantData());

            expect(response.statusCode).toBe(201);
            expect(response.headers["content-type"]).toContain("json");
        });

        it("should return the newly created user ID", async () => {
            const accessToken = jwks.token({
                sub: "1",
                role: ROLES.ADMIN,
            });
            const response = await request(app)
                .post("/tenant")
                .set("Cookie", [`accessToken=${accessToken};`])
                .send(createTenantData());
            const responseBody = response.body as { id: string };
            expect(response.statusCode).toBe(201);
            expect(responseBody.id).toBeDefined();
        });

        it("should persist tenant data in the database", async () => {
            const accessToken = jwks.token({
                sub: "1",
                role: ROLES.ADMIN,
            });
            const tenantData = createTenantData();

            await request(app)
                .post("/tenant")
                .set("Cookie", [`accessToken=${accessToken};`])
                .send(tenantData);

            const tenantRepository = connection.getRepository(Tenant);
            const tenants = await tenantRepository.find();

            expect(tenants).toHaveLength(1);
            expect(tenants[0]?.name).toBe(tenantData.name);
            expect(tenants[0]?.address).toBe(tenantData.address);
        });

        it("should return 401 if user is not authenticated", async () => {
            const tenantData = createTenantData();

            const response = await request(app)
                .post("/tenant")
                .send(tenantData);
            expect(response.statusCode).toBe(401);
            const tenantRepository = connection.getRepository(Tenant);
            const tenants = await tenantRepository.find();

            expect(tenants).toHaveLength(0);
        });
        it("should return 403 if user is not ADMIN", async () => {
            const tenantData = createTenantData();
            const ManagerToken = jwks.token({
                sub: "1",
                role: ROLES.MANAGER,
            });

            const response = await request(app)
                .post("/tenant")
                .set("Cookie", [`accessToken=${ManagerToken};`])
                .send(tenantData);
            expect(response.statusCode).toBe(403);
            const tenantRepository = connection.getRepository(Tenant);
            const tenants = await tenantRepository.find();

            expect(tenants).toHaveLength(0);
        });
    });

    describe("Duplicate creation", () => {
        it("should return 400 and not create a duplicate user", async () => {
            const accessToken = jwks.token({
                sub: "1",
                role: ROLES.ADMIN,
            });
            const tenantData = createTenantData();
            const tenantRepository = connection.getRepository(Tenant);

            await tenantRepository.save({
                ...tenantData,
            });

            const response = await request(app)
                .post("/tenant")
                .set("Cookie", [`accessToken=${accessToken};`])
                .send(tenantData);

            const tenants = await tenantRepository.find();

            expect(response.statusCode).toBe(400);
            expect(tenants).toHaveLength(1);
        });
    });

    describe("Validation errors", () => {
        it.each([
            {
                field: "name",
                payload: { name: "" },
            },
            {
                field: "address",
                payload: { address: "" },
            },
        ])("should return 400 for $field", async ({ payload }) => {
            const accessToken = jwks.token({
                sub: "1",
                role: ROLES.ADMIN,
            });
            const tenantData = {
                ...createTenantData(),
                ...payload,
            };

            const response = await request(app)
                .post("/tenant")
                .set("Cookie", [`accessToken=${accessToken};`])
                .send(tenantData);

            expect(response.statusCode).toBe(400);
        });
    });
});
