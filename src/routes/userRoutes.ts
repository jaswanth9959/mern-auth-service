import express, {
    type NextFunction,
    type Request,
    type Response,
} from "express";
// controller
import { UserController } from "../controllers/UserControllers";
// services
import { UserService } from "../services/UserService";
//entity
import { User } from "../entities/User";
//database connection
import { AppDataSource } from "../config/data-source";
//logger
import logger from "../config/logger";
import authenticate from "../middlewares/authenticate";
import {
    UserCreateRequest,
    UserIdRequest,
    UserUpdateRequest,
} from "../types/index";

import { canAccess } from "../middlewares/canAccess";
import { ROLES } from "../constants/index";
import userCreationValidator from "../validators/user-creation-validator";
import updateUserValidator from "../validators/update-user-validator";

const router = express.Router();
//tables in db
const userRepository = AppDataSource.getRepository(User);
// instance of the class
const userService = new UserService(userRepository);
const userController = new UserController(userService, logger);

router.post(
    "/",
    userCreationValidator,
    authenticate,
    canAccess([ROLES.ADMIN]),
    (req: Request, res: Response, next: NextFunction) =>
        userController.create(req as UserCreateRequest, res, next),
);

router.get(
    "/",
    authenticate,
    canAccess([ROLES.ADMIN]),
    (req: Request, res: Response, next: NextFunction) =>
        userController.getUsers(req, res, next),
);

router.get(
    "/user",
    authenticate,
    canAccess([ROLES.ADMIN]),
    (req: Request, res: Response, next: NextFunction) =>
        userController.getUserById(req as UserIdRequest, res, next),
);

router.patch(
    "/",
    authenticate,
    canAccess([ROLES.ADMIN]),
    updateUserValidator,
    (req: Request, res: Response, next: NextFunction) =>
        userController.updateUser(req as UserUpdateRequest, res, next),
);

router.delete(
    "/",
    authenticate,
    canAccess([ROLES.ADMIN]),
    (req: Request, res: Response, next: NextFunction) =>
        userController.deleteUserById(req as UserIdRequest, res, next),
);

export default router;
