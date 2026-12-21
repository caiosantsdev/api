import { IncomingMessage, ServerResponse } from 'node:http';
import { buildApp } from '../src/app.js';

let appInstance: Awaited<ReturnType<typeof buildApp>> | null = null;

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  const origin = req.headers.origin;
  const allowedOrigins = ['https://todo-app-9w65.vercel.app', 'http://localhost:5173'];
  const isAllowed = allowedOrigins.includes(origin ?? '');

  res.setHeader('Access-Control-Allow-Origin', isAllowed ? origin! : '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Access-Control-Allow-Credentials', 'true');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  if (!appInstance) {
    appInstance = await buildApp();
    await appInstance.ready();
  }

  const server = appInstance.server as import('node:http').Server;
  server.emit('request', req, res);
}
