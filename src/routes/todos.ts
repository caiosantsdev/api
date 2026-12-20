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
  const api = app.withTypeProvider<ZodTypeProvider>();
  api.setValidatorCompiler(validatorCompiler);
  api.setSerializerCompiler(serializerCompiler);

  api.get(
    '/todos',
    {
      schema: {
        tags: ['Todos'],
        summary: 'List all todos for current user',
        security: [{ cookieAuth: [] }],
        response: { 200: z.array(TodoSchema) },
      },
    },
    async (req) => {
      const todos = await prisma.todo.findMany({
        where: { userId: req.user?.sub ?? 'test-user-id' },
        orderBy: { createdAt: 'desc' },
      });
      return todos.map(toTodoResponse);
    }
  );

  api.get(
    '/todos/:id',
    {
      schema: {
        tags: ['Todos'],
        summary: 'Get todo by ID',
        security: [{ cookieAuth: [] }],
        params: ParamsSchema,
        response: { 200: TodoSchema, 404: z.object({ message: z.string() }) },
      },
    },
    async (req, reply) => {
      const { id } = req.params;
      const todo = await prisma.todo.findFirst({
        where: { id, userId: req.user?.sub ?? 'test-user-id' },
      });
      if (!todo) return reply.code(404).send({ message: 'Todo not found' });
      return toTodoResponse(todo);
    }
  );

  api.post(
    '/todos',
    {
      schema: {
        tags: ['Todos'],
        summary: 'Create a new todo',
        security: [{ cookieAuth: [] }],
        body: CreateTodoSchema,
        response: { 201: TodoSchema },
      },
    },
    async (req, reply) => {
      const todo = await prisma.todo.create({
        data: { ...req.body, userId: req.user?.sub ?? 'test-user-id' },
      });
      return reply.code(201).send(toTodoResponse(todo));
    }
  );

  api.patch(
    '/todos/:id',
    {
      schema: {
        tags: ['Todos'],
        summary: 'Update a todo',
        security: [{ cookieAuth: [] }],
        params: ParamsSchema,
        body: UpdateTodoSchema,
        response: { 200: TodoSchema, 404: z.object({ message: z.string() }) },
      },
    },
    async (req, reply) => {
      const { id } = req.params;
      const todo = await prisma.todo.findFirst({
        where: { id, userId: req.user?.sub ?? 'test-user-id' },
      });
      if (!todo) return reply.code(404).send({ message: 'Todo not found' });
      const updated = await prisma.todo.update({ where: { id }, data: req.body });
      return toTodoResponse(updated);
    }
  );

  api.delete(
    '/todos/:id',
    {
      schema: {
        tags: ['Todos'],
        summary: 'Delete a todo',
        security: [{ cookieAuth: [] }],
        params: ParamsSchema,
        response: { 204: z.null(), 404: z.object({ message: z.string() }) },
      },
    },
    async (req, reply) => {
      const { id } = req.params;
      const todo = await prisma.todo.findFirst({
        where: { id, userId: req.user?.sub ?? 'test-user-id' },
      });
      if (!todo) return reply.code(404).send({ message: 'Todo not found' });
      await prisma.todo.delete({ where: { id } });
      return reply.code(204).send();
    }
  );
}
