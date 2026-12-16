const { buildApp } = require('./app');
const { createPrisma } = require('./db');

// For runs outside Docker. In Docker the variable is already set.
try {
  process.loadEnvFile();
} catch (err) {
  if (err.code !== 'ENOENT') throw err;
}

async function main() {
  const prisma = createPrisma();
  const app = buildApp({ prisma, logger: true });

  // Without this, "docker compose stop" waits 10 seconds and then kills Node.
  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.once(signal, async () => {
      await app.close();
      await prisma.$disconnect();
    });
  }

  await app.listen({ host: '0.0.0.0', port: 8080 });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
