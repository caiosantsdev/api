import http from 'node:http';
import Fastify from 'fastify';
import fastifyCors from '@fastify/cors';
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

  await app.register(fastifyCors, {
    origin: ['https://todo-app-9w65.vercel.app', 'http://localhost:5173'],
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  });

  // Força headers CORS em todas as respostas (fallback para serverless)
  app.addHook('onResponse', async (req, res) => {
    const origin = req.headers.origin;
    const allowedOrigins = ['https://todo-app-9w65.vercel.app', 'http://localhost:5173'];
    const isAllowed = allowedOrigins.includes(origin ?? '');
    res.header('Access-Control-Allow-Origin', isAllowed ? origin! : '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.header('Access-Control-Allow-Credentials', 'true');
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

// Só inicia o servidor se executado diretamente (não importado pelo Vercel)
if (import.meta.url === process.argv[1]) {
  start();
}

// Export default para o Vercel serverless
let appInstance: Awaited<ReturnType<typeof buildApp>> | null = null;

export default async function handler(req: http.IncomingMessage, res: http.ServerResponse) {
  // CORS headers diretos (fallback garantido para serverless Vercel)
  const origin = req.headers.origin;
  const allowedOrigins = ['https://todo-app-9w65.vercel.app', 'http://localhost:5173'];
  const isAllowed = allowedOrigins.includes(origin ?? '');

  res.setHeader('Access-Control-Allow-Origin', isAllowed ? origin! : '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Access-Control-Allow-Credentials', 'true');

  // Responde preflight OPTIONS imediatamente
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  if (!appInstance) {
    appInstance = await buildApp();
    await appInstance.ready();
  }

  // Repassa a requisição Node.js para o servidor HTTP do Fastify
  const server = appInstance.server as http.Server;
  server.emit('request', req, res);
}
