import Fastify from 'fastify';
import { env } from './utils/env.js';
import { todoRoutes } from './routes/todos.js';
import { swaggerPlugin } from './plugins/swagger.js';
import { authPlugin } from './plugins/auth.js';
import './types/fastify.js';

export async function buildApp() {
  const app = Fastify({
    logger: {
      transport: env.NODE_ENV === 'development' ? { target: 'pino-pretty' } : undefined,
    },
  });

  await app.register(authPlugin);
  await app.register(swaggerPlugin);
  await app.register(todoRoutes, { prefix: '/api' });

  app.get('/health', async () => ({ status: 'ok' }));

  return app;
}

async function start() {
  const app = await buildApp();
  try {
    await app.listen({ port: env.PORT, host: '0.0.0.0' });
    console.log(`🚀 Server running at http://localhost:${env.PORT}`);
    console.log(`📚 Swagger UI at http://localhost:${env.PORT}/docs`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
}

start();
