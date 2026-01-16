import { defineConfig } from "@playwright/test";
import path from "path";

export default defineConfig({
  testDir: "./tests",
  timeout: 60000,
  use: {
    baseURL: "http://localhost:3000",
    headless: true,
  },
  webServer: {
    command: "npm run dev -- --port 3000",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
    env: {
      DATABASE_URL:
        process.env.DATABASE_URL ??
        `file:${path.resolve(process.cwd(), "dev.db")}`,
      NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET ?? "dev-secret",
      NEXTAUTH_URL: "http://localhost:3000",
      DEV_LOGIN_EMAIL:
        process.env.DEV_LOGIN_EMAIL ?? "admin@lucien.ai,user@civic.example",
      ADMIN_EMAIL: process.env.ADMIN_EMAIL ?? "admin@lucien.ai",
      EMAIL_FROM: process.env.EMAIL_FROM ?? "contact@lucien.ai",
    },
  },
});
