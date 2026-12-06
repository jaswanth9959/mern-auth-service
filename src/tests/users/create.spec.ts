import { DataSource } from "typeorm";
import { AppDataSource } from "../../config/data-source";
import app from "../../app";
import request from "supertest";
import { RefreshToken } from "../../entities/RefreshToken";
import { User } from "../../entities/User";
import { Tenant } from "../../entities/Tenant";
import createJWKSMock from "mock-jwks";
import { ROLES } from "../../constants";

describe("POST /users", () => {
    let connection: DataSource;
    let jwks: ReturnType<typeof createJWKSMock>;

    const createUserData = () => ({
        firstName: "jay",
        lastName: "Reddy",
        email: "jay@gmail.com",
        password: "secret123",
        tenantId: 1,
        role: ROLES.MANAGER,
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

        // Delete parent records next
        await connection.createQueryBuilder().delete().from(User).execute();
        await connection.createQueryBuilder().delete().from(Tenant).execute();
    });

    afterEach(() => {
        jwks.stop();
    });

    afterAll(async () => {
        if (connection?.isInitialized) {
            await connection.destroy();
        }
    });

    describe("Given all fields", () => {
        it("should return 201 and persist user in db", async () => {
            const tenantRepository = connection.getRepository(Tenant);

            const tenant = await tenantRepository.save({
                name: "Test Tenant",
                address: "Test Address",
            });
            const adminToken = jwks.token({
                sub: "1",
                role: ROLES.ADMIN,
            });

            const response = await request(app)
                .post("/users")
                .set("Cookie", [`accessToken=${adminToken};`])
                .send({ ...createUserData(), tenantId: tenant.id });

            expect(response.statusCode).toBe(201);
            expect(response.headers["content-type"]).toContain("json");
            const users = await connection.getRepository(User).find();
            expect(users).toHaveLength(1);
            expect(users[0]?.role).toBe(ROLES.MANAGER);
        });

        it("should return 403 if non admin user tries to create a user", async () => {
            const managerToken = jwks.token({
                sub: "1",
                role: ROLES.MANAGER,
            });

            const response = await request(app)
                .post("/users")
                .set("Cookie", [`accessToken=${managerToken};`])
                .send(createUserData());

            expect(response.statusCode).toBe(403);
            const users = await connection.getRepository(User).find();
            expect(users).toHaveLength(0);
        });
    });
});
