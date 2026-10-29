import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { resetDatabase } from './test-database.js';

describe('Health (intégration)', () => {
  let app: INestApplication<App>;

  // Start app before running tests
  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  // Before each test, reset the database
  beforeEach(async () => {
    await resetDatabase(app.get(PrismaService));
  });

  // One time after all tests, close the app and connection to the database
  afterAll(async () => {
    await app.close();
  });

   it('GET /health répond 200 quand la base est joignable', async () => {
    const response = await request(app.getHttpServer())
      .get('/health')
      .expect(200);

    expect(response.body).toMatchObject({
      status: 'ok',
      info: { database: { status: 'up' } },
    });
  });
});
