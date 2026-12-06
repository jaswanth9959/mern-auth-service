import type { NextFunction, Response, Request } from "express";
import type {
    UserCreateRequest,
    UserIdRequest,
    UserUpdateRequest,
} from "../types/index";
import { UserService } from "./../services/UserService";
import type { Logger } from "winston";
import { validationResult } from "express-validator";
import createHttpError from "http-errors";

export class UserController {
    constructor(
        private userService: UserService,
        private logger: Logger,
    ) {}
    async create(req: UserCreateRequest, res: Response, next: NextFunction) {
        const result = validationResult(req);
        if (!result.isEmpty()) {
            return res.status(400).json({ errors: result.array() });
        }
        const { firstName, lastName, email, password, tenantId, role } =
            req.body;
        this.logger.debug("new reqquest to register a user", {
            firstName,
            lastName,
            email,
        });
        try {
            const user = await this.userService.create({
                firstName,
                lastName,
                email,
                password,
                role,
                tenantId,
            });
            this.logger.info("User has been ceated", { id: user.id });
            res.status(201).json({
                message: "User created successfully",
                id: user.id,
            });
        } catch (err) {
            next(err);
        }
    }

    async getUsers(req: Request, res: Response, next: NextFunction) {
        try {
            const users = await this.userService.findAll();
            res.status(200).json({ data: users });
        } catch (err) {
            next(err);
        }
    }

    async getUserById(req: UserIdRequest, res: Response, next: NextFunction) {
        try {
            const { id } = req.body;

            if (typeof id !== "number" || !Number.isInteger(id) || id <= 0) {
                throw createHttpError(400, "Invalid tenant ID");
            }

            const user = await this.userService.findUserById(Number(id));

            res.status(200).json(user);
        } catch (err) {
            next(err);
        }
    }

    async updateUser(
        req: UserUpdateRequest,
        res: Response,
        next: NextFunction,
    ) {
        try {
            const { id, firstName, lastName, role, email, tenantId } = req.body;

            if (typeof id !== "number" || !Number.isInteger(id) || id <= 0) {
                throw createHttpError(400, "Invalid tenant ID");
            }

            if (
                firstName === undefined &&
                lastName === undefined &&
                email === undefined &&
                role === undefined &&
                tenantId === undefined
            ) {
                throw createHttpError(400, "No fields provided to update");
            }

            if (firstName !== undefined && typeof firstName !== "string") {
                throw createHttpError(400, "Invalid First name");
            }

            if (lastName !== undefined && typeof lastName !== "string") {
                throw createHttpError(400, "Invalid Last name");
            }

            if (email !== undefined && typeof email !== "string") {
                throw createHttpError(400, "Invalid email address");
            }

            if (role !== undefined && typeof role !== "string") {
                throw createHttpError(400, "Invalid role");
            }

            const user = await this.userService.updateUser(Number(id), {
                firstName,
                lastName,
                role,
                email,
                tenantId,
            });

            this.logger.info("User has been updated", { id: id });
            res.status(200).json({
                message: "User updated successfully",
                data: user,
            });
        } catch (err) {
            next(err);
        }
    }

    async deleteUserById(
        req: UserIdRequest,
        res: Response,
        next: NextFunction,
    ) {
        try {
            const id = req.body.id;

            if (typeof id !== "number" || !Number.isInteger(id) || id <= 0) {
                throw createHttpError(400, "Invalid tenant ID");
            }

            await this.userService.deleteUser(id);

            res.status(200).json({
                message: "Tenant deleted successfully",
                id,
            });
        } catch (err) {
            next(err);
        }
    }
}
