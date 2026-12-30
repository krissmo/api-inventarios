import { ValidationPipe } from '@nestjs/common';
import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { PrismaExceptionFilter } from '../src/common/filters/prisma-exception.filter.js';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { AppModule } from './../src/app.module.js';

describe('API Inventarios (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let adminToken: string;
  let bodegueroToken: string;
  let categoriaId: number;
  let productoId: number;

  const sufijo = Date.now();
  const bodegueroEmail = `bodeguero.${sufijo}@test.com`;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    app.useGlobalFilters(new PrismaExceptionFilter());

    prisma = app.get(PrismaService);
    await app.init();
  });

  afterAll(async () => {
    if (productoId) {
      await prisma.movimiento.deleteMany({ where: { productoId } });
      await prisma.producto.deleteMany({ where: { id: productoId } });
    }
    if (categoriaId) {
      await prisma.categoria.deleteMany({ where: { id: categoriaId } });
    }
    await prisma.usuario.deleteMany({ where: { email: bodegueroEmail } });
    await app.close();
  });

  it('GET /health debe responder 200 sin token', () => {
    return request(app.getHttpServer())
      .get('/health')
      .expect(200)
      .expect((res) => {
        expect(res.body.status).toBe('ok');
        expect(res.body.servicio).toBe('api-inventarios');
        expect(res.body.database).toBe('ok');
      });
  });

  it('GET /productos sin token debe responder 401', () => {
    return request(app.getHttpServer()).get('/productos').expect(401);
  });

  it('POST /auth/login con ADMIN inicial debe devolver token', async () => {
    const res = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: process.env.ADMIN_EMAIL ?? 'admin@inventarios.com',
        password: process.env.ADMIN_PASSWORD ?? 'Admin1234!',
      })
      .expect(200);

    expect(res.body.accessToken).toBeDefined();
    expect(res.body.usuario.rol).toBe('ADMIN');
    adminToken = res.body.accessToken;
  });

  it('POST /auth/register debe crear usuario con rol BODEGUERO', async () => {
    const res = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        email: bodegueroEmail,
        password: 'Password123!',
        nombre: 'Bodeguero Test',
      })
      .expect(201);

    expect(res.body.accessToken).toBeDefined();
    expect(res.body.usuario.rol).toBe('BODEGUERO');
    bodegueroToken = res.body.accessToken;
  });

  it('POST /categorias y POST /productos como ADMIN deben funcionar', async () => {
    const catRes = await request(app.getHttpServer())
      .post('/categorias')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        nombre: `Cat Test ${sufijo}`,
        descripcion: 'Categoría temporal e2e',
      })
      .expect(201);

    categoriaId = catRes.body.id;

    const prodRes = await request(app.getHttpServer())
      .post('/productos')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        sku: `SKU-TEST-${sufijo}`,
        nombre: 'Producto Test E2E',
        precio: 25.5,
        stockInicial: 10,
        stockMinimo: 3,
        categoriaId,
      })
      .expect(201);

    productoId = prodRes.body.id;
    expect(prodRes.body.stockActual).toBe(10);
  });

  it('POST /productos como BODEGUERO debe responder 403 Forbidden', () => {
    return request(app.getHttpServer())
      .post('/productos')
      .set('Authorization', `Bearer ${bodegueroToken}`)
      .send({
        sku: `SKU-FORBIDDEN-${sufijo}`,
        nombre: 'No permitido',
        precio: 10,
        categoriaId,
      })
      .expect(403);
  });

  it('POST /movimientos debe actualizar stock y rechazar salida excesiva con 409', async () => {
    const salidaOk = await request(app.getHttpServer())
      .post('/movimientos')
      .set('Authorization', `Bearer ${bodegueroToken}`)
      .send({
        productoId,
        tipo: 'SALIDA',
        cantidad: 4,
        motivo: 'Despacho e2e',
      })
      .expect(201);

    expect(salidaOk.body.producto.stockActual).toBe(6);

    await request(app.getHttpServer())
      .post('/movimientos')
      .set('Authorization', `Bearer ${bodegueroToken}`)
      .send({
        productoId,
        tipo: 'SALIDA',
        cantidad: 20,
        motivo: 'Salida imposible',
      })
      .expect(409);
  });
});
