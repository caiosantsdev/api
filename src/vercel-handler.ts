import { IncomingMessage, ServerResponse } from 'node:http';
import { buildApp } from './app.js';

let appInstance: Awaited<ReturnType<typeof buildApp>> | null = null;

const ALLOWED_ORIGINS = ['https://todo-app-9w65.vercel.app', 'http://localhost:5173'];

function setCorsHeaders(res: ServerResponse, origin: string | undefined) {
  const originStr = origin ?? '';
  const isAllowed = ALLOWED_ORIGINS.includes(originStr);
  const allowOrigin = isAllowed ? originStr : '*';
  res.setHeader('Access-Control-Allow-Origin', allowOrigin);
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Vary', 'Origin');
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  const origin = req.headers.origin;

  setCorsHeaders(res, origin);

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  if (!appInstance) {
    appInstance = await buildApp();
    await appInstance.ready();
  }

  const server = appInstance.server as unknown as {
    emit(event: string, ...args: unknown[]): boolean;
  };
  server.emit('request', req, res);
}
