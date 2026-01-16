/* eslint-disable @typescript-eslint/no-require-imports */
const { execSync } = require("child_process");
const { existsSync, unlinkSync, writeFileSync } = require("fs");
const path = require("path");

if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = "file:./dev.db";
}

if (!process.env.DATABASE_URL.startsWith("file:")) {
  throw new Error("DATABASE_URL must use sqlite file: protocol for tests.");
}

const dbPath = process.env.DATABASE_URL.replace("file:", "");
const resolvedPath = path.resolve(process.cwd(), dbPath);
process.env.DATABASE_URL = `file:${resolvedPath}`;

if (existsSync(resolvedPath)) {
  unlinkSync(resolvedPath);
}

const schemaSql = execSync(
  "npx prisma migrate diff --from-empty --to-schema-datamodel prisma/schema.prisma --script",
  { env: process.env },
).toString();

const schemaPath = path.join(process.cwd(), ".tmp-schema.sql");
writeFileSync(schemaPath, schemaSql);

execSync(`sqlite3 \"${resolvedPath}\" < \"${schemaPath}\"`, {
  stdio: "inherit",
});

execSync("node prisma/seed.js", {
  stdio: "inherit",
  env: process.env,
});
