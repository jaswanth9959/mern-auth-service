import "reflect-metadata";
import express, {
    type NextFunction,
    type Request,
    type Response,
} from "express";
import type { HttpError } from "http-errors";
import logger from "./config/logger";
import authRoutes from "./routes/authRoutes";
import tenantRoutes from "./routes/tenantRoutes";
import userRoutes from "./routes/userRoutes";
import cookieParser from "cookie-parser";
import path from "node:path";
import fs from "node:fs";

const app = express();

// app.use(express.static(path.resolve(process.cwd(), "public")));
app.use(cookieParser());
app.use(express.json());

app.get("/", (req, res) => {
    res.send("Welcome");
});

const jwksPath = path.resolve(
    process.cwd(),
    "public",
    ".well-known",
    "jwks.json",
);

app.get("/.well-known/jwks.json", (_req, res) => {
    const jwks = fs.readFileSync(jwksPath, "utf-8");

    res.type("application/json").send(jwks);
});

app.use("/auth", authRoutes);
app.use("/tenants", tenantRoutes);
app.use("/users", userRoutes);

// global error handler

// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((err: HttpError, req: Request, res: Response, next: NextFunction) => {
    console.log(err);
    logger.error(err.message);
    const statusCode = err.statusCode || err.status || 500;
    res.status(statusCode).json({
        errors: [
            {
                type: err.name,
                message: err.message,
                path: "",
                location: "",
            },
        ],
    });
});

export default app;
