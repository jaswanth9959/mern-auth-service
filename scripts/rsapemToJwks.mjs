import fs from "node:fs";
import rsaPemToJwk from "rsa-pem-to-jwk";

const pem = fs.readFileSync("./certs/privatekey.pem");

const jwk = rsaPemToJwk(pem, { use: "sig" }, "public");

console.log(JSON.stringify(jwk));
