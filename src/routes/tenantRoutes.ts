import express, {
    type NextFunction,
    type Request,
    type Response,
} from "express";
// controller
import { TenantController } from "../controllers/TenantController";
// services
import { TenantService } from "../services/TenantService";
//entity
import { Tenant } from "../entities/Tenant";
//database connection
import { AppDataSource } from "../config/data-source";
//logger
import logger from "../config/logger";
import authenticate from "../middlewares/authenticate";
import {
    TenantCreateRequest,
    TenantIdRequest,
    TenantUpdateRequest,
} from "../types/index";
import tenantCreationValidator from "../validators/tenant-creation-validator";
import { canAccess } from "../middlewares/canAccess";
import { ROLES } from "../constants/index";

const router = express.Router();
//tables in db
const tenantRepository = AppDataSource.getRepository(Tenant);
// instance of the class
const tenantService = new TenantService(tenantRepository);
const tenantController = new TenantController(tenantService, logger);

router.post(
    "/",
    tenantCreationValidator,
    authenticate,
    canAccess([ROLES.ADMIN]),
    (req: Request, res: Response, next: NextFunction) =>
        tenantController.create(req as TenantCreateRequest, res, next),
);

router.get(
    "/",
    authenticate,
    (req: Request, res: Response, next: NextFunction) =>
        tenantController.getTenants(req, res, next),
);

router.get(
    "/tenant",
    authenticate,
    (req: Request, res: Response, next: NextFunction) =>
        tenantController.getTenantById(req as TenantIdRequest, res, next),
);

router.patch(
    "/",
    authenticate,
    canAccess([ROLES.ADMIN]),
    tenantCreationValidator,
    (req: Request, res: Response, next: NextFunction) =>
        tenantController.updateTenant(req as TenantUpdateRequest, res, next),
);

router.delete(
    "/",
    authenticate,
    (req: Request, res: Response, next: NextFunction) =>
        tenantController.deleteTenantById(req as TenantIdRequest, res, next),
);

export default router;
