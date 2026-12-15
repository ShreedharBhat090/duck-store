import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { MongooseModule } from '@nestjs/mongoose';
import { AppModule } from '../app.module';
import { Duck, DuckColor, DuckSize } from './duck.entity';

describe('WarehouseController (e2e)', () => {
  let app: INestApplication;
  let duckId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        AppModule,
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /warehouse/ducks', () => {
    it('should create a new duck', () => {
      return request(app.getHttpServer())
        .post('/warehouse/ducks')
        .send({
          color: DuckColor.RED,
          size: DuckSize.LARGE,
          price: 10,
          quantity: 100,
        })
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty('id');
          expect(res.body.color).toBe(DuckColor.RED);
          expect(res.body.size).toBe(DuckSize.LARGE);
          expect(res.body.price).toBe(10);
          expect(res.body.quantity).toBe(100);
          duckId = res.body.id;
        });
    });

    it('should merge quantities for duplicate ducks', async () => {
      const firstResponse = await request(app.getHttpServer())
        .post('/warehouse/ducks')
        .send({
          color: DuckColor.GREEN,
          size: DuckSize.MEDIUM,
          price: 15,
          quantity: 50,
        });

      const secondResponse = await request(app.getHttpServer())
        .post('/warehouse/ducks')
        .send({
          color: DuckColor.GREEN,
          size: DuckSize.MEDIUM,
          price: 15,
          quantity: 30,
        });

      expect(secondResponse.body.quantity).toBe(80);
    });

    it('should reject invalid color', () => {
      return request(app.getHttpServer())
        .post('/warehouse/ducks')
        .send({
          color: 'Purple',
          size: DuckSize.LARGE,
          price: 10,
          quantity: 100,
        })
        .expect(400);
    });

    it('should reject negative price', () => {
      return request(app.getHttpServer())
        .post('/warehouse/ducks')
        .send({
          color: DuckColor.RED,
          size: DuckSize.LARGE,
          price: -10,
          quantity: 100,
        })
        .expect(400);
    });
  });

  describe('GET /warehouse/ducks', () => {
    it('should return all non-deleted ducks sorted by quantity', () => {
      return request(app.getHttpServer())
        .get('/warehouse/ducks')
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
          if (res.body.length > 1) {
            expect(res.body[0].quantity).toBeGreaterThanOrEqual(res.body[1].quantity);
          }
        });
    });
  });

  describe('GET /warehouse/ducks/:id', () => {
    it('should return a specific duck', () => {
      return request(app.getHttpServer())
        .get(`/warehouse/ducks/${duckId}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.id).toBe(duckId);
        });
    });

    it('should return 404 for non-existent duck', () => {
      return request(app.getHttpServer())
        .get('/warehouse/ducks/507f1f77bcf86cd799439011')
        .expect(404);
    });
  });

  describe('PUT /warehouse/ducks/:id', () => {
    it('should update duck price and quantity', () => {
      return request(app.getHttpServer())
        .put(`/warehouse/ducks/${duckId}`)
        .send({
          price: 15,
          quantity: 200,
        })
        .expect(200)
        .expect((res) => {
          expect(res.body.price).toBe(15);
          expect(res.body.quantity).toBe(200);
        });
    });

    it('should not allow updating color or size', () => {
      return request(app.getHttpServer())
        .put(`/warehouse/ducks/${duckId}`)
        .send({
          color: DuckColor.GREEN,
          size: DuckSize.SMALL,
          price: 15,
        })
        .expect(200)
        .expect((res) => {
          expect(res.body.color).toBe(DuckColor.RED);
          expect(res.body.size).toBe(DuckSize.LARGE);
        });
    });
  });

  describe('DELETE /warehouse/ducks/:id', () => {
    it('should logically delete a duck', async () => {
      await request(app.getHttpServer())
        .delete(`/warehouse/ducks/${duckId}`)
        .expect(204);

      // Verify duck is not in list
      const listResponse = await request(app.getHttpServer())
        .get('/warehouse/ducks');

      const deletedDuck = listResponse.body.find((d: any) => d.id === duckId);
      expect(deletedDuck).toBeUndefined();
    });

    it('should return 404 for non-existent duck', () => {
      return request(app.getHttpServer())
        .delete('/warehouse/ducks/507f1f77bcf86cd799439011')
        .expect(404);
    });
  });
});
