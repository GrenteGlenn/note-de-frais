import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { resetDatabase } from './test-database.js';
import { ACCESS_TOKEN_TTL_SECONDS } from '../src/auth/auth.constants.js';
import { JwtService } from '@nestjs/jwt';
import { getStorageToken } from '@nestjs/throttler';
import { ResettableThrottlerStorage } from './test-throttler.js';
import {
  LOGIN_THROTTLE,
  REGISTER_THROTTLE,
} from '../src/auth/auth.constants.js';

describe('POST /auth/login (intégration)', () => {
  let app: INestApplication<App>;
  const throttlerStorage = new ResettableThrottlerStorage();

  const account = {
    email: 'bob@example.com',
    name: 'Bob',
    password: 'supersecurepassword123',
    organizationName: 'My Organization',
  };

  const login = (body: object) =>
    request(app.getHttpServer()).post('/auth/login').send(body);

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(getStorageToken())
      .useValue(throttlerStorage)
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  // Before each test, start from a database containing only this account
  let registered: { id: string; organization: { id: string } };

  // Before each test, start from a database containing only this account
  beforeEach(async () => {
    await resetDatabase(app.get(PrismaService));
    throttlerStorage.reset();

    const response = await request(app.getHttpServer())
      .post('/auth/register')
      .send(account)
      .expect(201);
    // Keep the ids to check the token payload
    registered = response.body;
  });

  afterAll(async () => {
    await app?.close();
  });

  it('return a token on valid credentials', async () => {
    const response = await login({
      email: account.email,
      password: account.password,
    }).expect(200);

    // toEqual is strict on keys: no user data, no passwordHash
    expect(response.body).toEqual({
      accessToken: expect.any(String),
      tokenType: 'Bearer',
      expiresIn: ACCESS_TOKEN_TTL_SECONDS,
    });
  });

  it('sign a token with sub, organizationId, role and a 15 min expiry', async () => {
    const response = await login({
      email: account.email,
      password: account.password,
    }).expect(200);

    // verifyAsync checks the signature, unlike decode
    const payload = await app
      .get(JwtService)
      .verifyAsync(response.body.accessToken);

    // Strict: nothing else may leak into the token
    expect(payload).toEqual({
      sub: registered.id,
      organization_id: registered.organization.id,
      role: 'ADMIN',
      iat: expect.any(Number),
      exp: expect.any(Number),
    });
    expect(payload.exp - payload.iat).toBe(15 * 60);
  });

  it('normalize email (spaces and uppercase)', async () => {
    await login({
      email: ' Bob@Example.COM ',
      password: account.password,
    }).expect(200);
  });

  it('reject an incorrect password with 401', async () => {
    await login({
      email: account.email,
      password: 'wrongpassword12345',
    }).expect(401);
  });

  // The register length policy must not apply to login
  it('reject a short password with 401 and not 400', async () => {
    await login({ email: account.email, password: 'a' }).expect(401);
  });

  // Same response in both cases: do not reveal which emails are registered
  it('responds to an unknown email like a wrong password', async () => {
    const unknownEmail = await login({
      email: 'unknown@example.com',
      password: account.password,
    }).expect(401);
    const wrongPassword = await login({
      email: account.email,
      password: 'wrongpassword12345',
    }).expect(401);

    expect(unknownEmail.body).toEqual(wrongPassword.body);
  });

  it.each([
    ['an invalid email', { email: 'not email', password: account.password }],
    ['a missing email', { password: account.password }],
    ['a missing password', { email: account.email }],
    ['an empty password', { email: account.email, password: '' }],
    [
      'a too long password',
      { email: account.email, password: 'a'.repeat(129) },
    ],
  ])('refuse %s avec 400', async (_label, body) => {
    await login(body).expect(400);
  });

  it('block login with 429 after too many attempts', async () => {
    const wrong = { email: account.email, password: 'wrongpassword12345' };
    for (let i = 0; i < LOGIN_THROTTLE.limit; i++) {
      await login(wrong).expect(401);
    }

    const blocked = await login(wrong).expect(429);
    // The client is told to wait for the 15 min block, in seconds
    expect(Number(blocked.headers['retry-after'])).toBeGreaterThan(14 * 60);

    // Blocked even with the right password: no information leaks
    await login({ email: account.email, password: account.password }).expect(
      429,
    );
  });

  it('block register with 429 after too many sign-ups', async () => {
    // beforeEach already used one sign-up
    for (let i = 1; i < REGISTER_THROTTLE.limit; i++) {
      await request(app.getHttpServer())
        .post('/auth/register')
        .send({ ...account, email: `user${i}@example.com` })
        .expect(201);
    }

    await request(app.getHttpServer())
      .post('/auth/register')
      .send({ ...account, email: 'one-too-many@example.com' })
      .expect(429);
  });
});
