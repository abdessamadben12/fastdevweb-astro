// Sets the admin login stored in .env (no backend: only a salted hash is saved).
// Usage: npm run set-admin -- email@example.com "MyPassword"
import { pbkdf2Sync, randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

// Must match the values used in src/views/LoginPage.astro
const ITERATIONS = 150000;

const [email, password] = process.argv.slice(2);
if (!email || !password || password.length < 8) {
  console.error('Usage: npm run set-admin -- email@example.com "Password (8+ characters)"');
  process.exit(1);
}

const salt = randomBytes(16).toString("hex");
const hash = pbkdf2Sync(
  `${email.trim().toLowerCase()}:${password}`,
  salt,
  ITERATIONS,
  32,
  "sha256"
).toString("hex");

const values = {
  PUBLIC_ADMIN_EMAIL: email.trim().toLowerCase(),
  PUBLIC_ADMIN_SALT: salt,
  PUBLIC_ADMIN_HASH: hash,
};

let env = existsSync(".env") ? readFileSync(".env", "utf8") : "";
if (!env.includes("PUBLIC_ADMIN_HASH")) {
  env += "\n# Admin login (/login -> /admin). Change it with: npm run set-admin -- email password\n";
}
for (const [key, value] of Object.entries(values)) {
  const line = `${key}=${value}`;
  env = new RegExp(`^${key}=.*$`, "m").test(env)
    ? env.replace(new RegExp(`^${key}=.*$`, "m"), line)
    : `${env.trimEnd()}\n${line}\n`;
}
writeFileSync(".env", env);
console.log(`Admin login saved in .env for ${values.PUBLIC_ADMIN_EMAIL}. Restart "npm run dev".`);
