import type { Repository } from "typeorm";
import { User } from "../entities/User";
import type { LimitedUserData, Userdata } from "../types/index";
import createHttpError from "http-errors";
import bcrypt from "bcrypt";

export class UserService {
    constructor(private userRepository: Repository<User>) {}

    async create({
        firstName,
        lastName,
        email,
        password,
        role,
        tenantId,
    }: Userdata) {
        const user = await this.userRepository.findOne({
            where: { email: email },
        });

        if (user) {
            const err = createHttpError(400, "Email already exists");
            throw err;
        }
        try {
            const saltRounds = 10;
            const hashedPassword = await bcrypt.hash(password, saltRounds);
            const user = await this.userRepository.save({
                firstName,
                lastName,
                email,
                password: hashedPassword,
                role,
                ...(tenantId ? { tenant: { id: tenantId } } : {}),
            });

            return user;
        } catch (err) {
            console.error("Database error:", err);
            throw createHttpError(500, "Unable to save user data");
        }
    }

    async findAll() {
        return await this.userRepository.find();
    }

    async findUserByEmailWithPassword(email: string) {
        return await this.userRepository.findOne({
            where: {
                email,
            },
            select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                role: true,
                password: true,
            },
            relations: {
                tenant: true,
            },
        });
    }

    async findUserById(id: number) {
        const user = await this.userRepository.findOne({
            where: { id },
            relations: {
                tenant: true,
            },
        });

        if (!user) {
            throw createHttpError(404, "Tenant not found");
        }

        return user;
    }

    async updateUser(
        userId: number,
        { firstName, lastName, role, email, tenantId }: LimitedUserData,
    ) {
        try {
            return await this.userRepository.update(userId, {
                firstName,
                lastName,
                role,
                email,
                tenant: tenantId ? { id: tenantId } : null,
            });
        } catch {
            const error = createHttpError(
                500,
                "Failed to update the user in the database",
            );
            throw error;
        }
    }

    async deleteUser(id: number) {
        const result = await this.userRepository.delete(id);

        if (result.affected === 0) {
            throw createHttpError(404, "user not found");
        }

        return result;
    }
}
