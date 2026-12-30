import { createApp } from "./app.js";
import { env } from "./config/env.js";
import { prisma } from "./config/database.js";

const app = createApp();
const server = app.listen(env.PORT, "127.0.0.1", () => {
  console.log(`COMEX Academy API escuchando en http://127.0.0.1:${env.PORT}`);
});

async function shutdown(signal: string) {
  console.log(`Cerrando API por ${signal}`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on("SIGINT", () => void shutdown("SIGINT"));
process.on("SIGTERM", () => void shutdown("SIGTERM"));
