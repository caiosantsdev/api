import { describe, it, expect, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import { buildApp } from '../src/app.js';
import { prisma } from '../src/utils/prisma.js';

const app = await buildApp();
await app.ready();

const server = app.server;

beforeEach(async () => {
  await prisma.todo.deleteMany();
  await prisma.user.deleteMany();
  await prisma.user.create({
    data: {
      id: 'test-user-id',
      email: 'test@test.com',
      passwordHash: 'hash',
    },
  });
});

afterAll(async () => {
  await app.close();
});

describe('Todos API', () => {
  it('creates a todo', async () => {
    const res = await request(server)
      .post('/api/todos')
      .send({ title: 'Teste', description: 'Desc' })
      .expect(201);

    expect(res.body.title).toBe('Teste');
    expect(res.body.done).toBe(false);
  });

  it('lists todos', async () => {
    await prisma.todo.create({ data: { title: 'A', userId: 'test-user-id' } });
    await prisma.todo.create({ data: { title: 'B', userId: 'test-user-id' } });

    const res = await request(server).get('/api/todos').expect(200);
    expect(res.body).toHaveLength(2);
  });

  it('gets todo by id', async () => {
    const todo = await prisma.todo.create({ data: { title: 'Single', userId: 'test-user-id' } });
    const res = await request(server).get(`/api/todos/${todo.id}`).expect(200);
    expect(res.body.title).toBe('Single');
  });

  it('returns 404 for missing todo', async () => {
    const res = await request(server)
      .get('/api/todos/00000000-0000-0000-0000-000000000000')
      .expect(404);
    expect(res.body.message).toBe('Todo not found');
  });

  it('updates a todo', async () => {
    const todo = await prisma.todo.create({ data: { title: 'Old', userId: 'test-user-id' } });
    const res = await request(server)
      .patch(`/api/todos/${todo.id}`)
      .send({ done: true, title: 'New' })
      .expect(200);

    expect(res.body.done).toBe(true);
    expect(res.body.title).toBe('New');
  });

  it('deletes a todo', async () => {
    const todo = await prisma.todo.create({ data: { title: 'Delete me', userId: 'test-user-id' } });
    await request(server).delete(`/api/todos/${todo.id}`).expect(204);

    const found = await prisma.todo.findUnique({ where: { id: todo.id } });
    expect(found).toBeNull();
  });
});
