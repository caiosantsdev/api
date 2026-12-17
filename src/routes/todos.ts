import { z } from 'zod';
import {
  serializerCompiler,
  validatorCompiler,
  type ZodTypeProvider,
} from 'fastify-type-provider-zod';
import type { FastifyInstance } from 'fastify';
import { prisma } from '../utils/prisma.js';

const TodoSchema = z.object({
  id: z.string().uuid(),
  title: z.string().min(1).max(200),
  description: z.string().max(1000).optional().nullable(),
  done: z.boolean(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

const CreateTodoSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(1000).optional().nullable(),
});

const UpdateTodoSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(1000).optional().nullable(),
  done: z.boolean().optional(),
});

const ParamsSchema = z.object({ id: z.string().uuid() });

function toTodoResponse(todo: {
  id: string;
  title: string;
  description: string | null;
  done: boolean;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    ...todo,
    createdAt: todo.createdAt.toISOString(),
    updatedAt: todo.updatedAt.toISOString(),
  };
}

export async function todoRoutes(app: FastifyInstance) {
  app.withTypeProvider<ZodTypeProvider>();
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  app.get(
    '/todos',
    {
      schema: {
        tags: ['Todos'],
        summary: 'List all todos',
        response: { 200: z.array(TodoSchema) },
      },
    },
    async () => {
      const todos = await prisma.todo.findMany({ orderBy: { createdAt: 'desc' } });
      return todos.map(toTodoResponse);
    }
  );

  app.get<{ Params: { id: string } }>(
    '/todos/:id',
    {
      schema: {
        tags: ['Todos'],
        summary: 'Get todo by ID',
        params: ParamsSchema,
        response: { 200: TodoSchema, 404: z.object({ message: z.string() }) },
      },
    },
    async (req, reply) => {
      const { id } = req.params;
      const todo = await prisma.todo.findUnique({ where: { id } });
      if (!todo) return reply.code(404).send({ message: 'Todo not found' });
      return toTodoResponse(todo);
    }
  );

  app.post<{ Body: { title: string; description?: string | null } }>(
    '/todos',
    {
      schema: {
        tags: ['Todos'],
        summary: 'Create a new todo',
        body: CreateTodoSchema,
        response: { 201: TodoSchema },
      },
    },
    async (req, reply) => {
      const todo = await prisma.todo.create({ data: req.body });
      return reply.code(201).send(toTodoResponse(todo));
    }
  );

  app.patch<{
    Params: { id: string };
    Body: { title?: string; description?: string | null; done?: boolean };
  }>(
    '/todos/:id',
    {
      schema: {
        tags: ['Todos'],
        summary: 'Update a todo',
        params: ParamsSchema,
        body: UpdateTodoSchema,
        response: { 200: TodoSchema, 404: z.object({ message: z.string() }) },
      },
    },
    async (req, reply) => {
      const { id } = req.params;
      const todo = await prisma.todo.findUnique({ where: { id } });
      if (!todo) return reply.code(404).send({ message: 'Todo not found' });
      const updated = await prisma.todo.update({ where: { id }, data: req.body });
      return toTodoResponse(updated);
    }
  );

  app.delete<{ Params: { id: string } }>(
    '/todos/:id',
    {
      schema: {
        tags: ['Todos'],
        summary: 'Delete a todo',
        params: ParamsSchema,
        response: { 204: z.null(), 404: z.object({ message: z.string() }) },
      },
    },
    async (req, reply) => {
      const { id } = req.params;
      const todo = await prisma.todo.findUnique({ where: { id } });
      if (!todo) return reply.code(404).send({ message: 'Todo not found' });
      await prisma.todo.delete({ where: { id } });
      return reply.code(204).send();
    }
  );
}
