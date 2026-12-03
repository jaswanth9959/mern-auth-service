// import { expressjwt, GetVerificationKey } from "express-jwt";
// import jwksClient from "jwks-rsa";
// import { Config } from "../config";
// import { Request } from "express";

// const getSecret =  jwksClient.expressJwtSecret({
//         jwksUri: Config.JWKS_URI!,
//         cache: true,
//         rateLimit: true,
//     })

// export default expressjwt({
//     secret: getSecret as GetVerificationKey,
//     algorithms: ["RS256"],
//     getToken(req: Request) {
//         const authHeader = req.headers.authorization;

//         if (authHeader && authHeader.split(" ")[1] !== "undefined") {
//             const token = authHeader.split(" ")[1];
//             if (token) {
//                 return token;
//             }
//         }

//         type AuthCookie = {
//             accessToken: string;
//         };

//         const { accessToken } = req.cookies as AuthCookie;

//         return accessToken;
//     },
// });

import { expressjwt, type GetVerificationKey } from "express-jwt";
import jwksClient from "jwks-rsa";
import { Config } from "../config";
import type { Request } from "express";
import { AuthCookie } from "../types";

const client = jwksClient({
    jwksUri: Config.JWKS_URI!,
    cache: true,
    rateLimit: true,
});

const getSecret: GetVerificationKey = async (_req, token) => {
    const kid = token?.header?.kid;

    if (!kid) {
        throw new Error("JWT is missing the key ID (kid)");
    }

    const signingKey = await client.getSigningKey(kid);

    return signingKey.getPublicKey();
};

export default expressjwt({
    secret: getSecret,
    algorithms: ["RS256"],

    getToken(req: Request) {
        const authHeader = req.headers.authorization;

        if (authHeader?.startsWith("Bearer ")) {
            return authHeader.split(" ")[1];
        }

        const cookies = req.cookies as AuthCookie | undefined;

        if (cookies?.accessToken) {
            return cookies.accessToken;
        }

        return undefined;
    },
});
