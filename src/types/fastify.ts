declare module 'fastify' {
  export interface FastifyInstance {
    authenticate: (req: FastifyRequest, reply: unknown) => Promise<void>;
  }

  export interface FastifyRequest {
    user: { sub: string };
  }
}
