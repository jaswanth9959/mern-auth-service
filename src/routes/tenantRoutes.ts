import express, {
    type NextFunction,
    type Request,
    type Response,
} from "express";
// controller
import { TenantController } from "../controllers/TenantController.ts";
// services
import { TenantService } from "../services/TenantService.ts";
//entity
import { Tenant } from "../entities/Tenant.ts";
//database connection
import { AppDataSource } from "../config/data-source.ts";
//logger
import logger from "../config/logger.ts";
import authenticate from "../middlewares/authenticate.ts";
import { TenantRequest } from "../types/index.ts";
import tenantCreationValidator from "../validators/tenant-creation-validator.ts";
import { canAccess } from "../middlewares/canAccess.ts";
import { ROLES } from "../constants/index.ts";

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
        tenantController.create(req as TenantRequest, res, next),
);

export default router;
