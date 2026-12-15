import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../app.module';
import { DuckColor, DuckSize } from '../warehouse/duck.entity';
import { ShippingMode } from './enums';

describe('StoreController (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    // Clear database and add test ducks
    await request(app.getHttpServer())
      .post('/warehouse/ducks')
      .send({
        color: DuckColor.RED,
        size: DuckSize.LARGE,
        price: 10,
        quantity: 1000,
      });

    await request(app.getHttpServer())
      .post('/warehouse/ducks')
      .send({
        color: DuckColor.GREEN,
        size: DuckSize.SMALL,
        price: 5,
        quantity: 500,
      });
  });

  describe('POST /store/orders/price', () => {
    it('should calculate order price correctly', () => {
      return request(app.getHttpServer())
        .post('/store/orders/price')
        .send({
          items: [
            {
              color: DuckColor.RED,
              size: DuckSize.LARGE,
              quantity: 50,
            },
          ],
          destinationCountry: 'USA',
          shippingMode: ShippingMode.AIR,
        })
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('packageType');
          expect(res.body).toHaveProperty('protections');
          expect(res.body).toHaveProperty('totalToPay');
          expect(res.body).toHaveProperty('breakdown');
          expect(Array.isArray(res.body.breakdown)).toBe(true);
        });
    });

    it('should return wood package for large ducks', () => {
      return request(app.getHttpServer())
        .post('/store/orders/price')
        .send({
          items: [
            {
              color: DuckColor.RED,
              size: DuckSize.LARGE,
              quantity: 10,
            },
          ],
          destinationCountry: 'Canada',
          shippingMode: ShippingMode.LAND,
        })
        .expect(200)
        .expect((res) => {
          expect(res.body.packageType).toBe('wood');
        });
    });

    it('should return plastic package for small ducks', () => {
      return request(app.getHttpServer())
        .post('/store/orders/price')
        .send({
          items: [
            {
              color: DuckColor.GREEN,
              size: DuckSize.SMALL,
              quantity: 10,
            },
          ],
          destinationCountry: 'Canada',
          shippingMode: ShippingMode.LAND,
        })
        .expect(200)
        .expect((res) => {
          expect(res.body.packageType).toBe('plastic');
        });
    });

    it('should include polystyrene balls for air shipment with wood package', () => {
      return request(app.getHttpServer())
        .post('/store/orders/price')
        .send({
          items: [
            {
              color: DuckColor.RED,
              size: DuckSize.LARGE,
              quantity: 10,
            },
          ],
          destinationCountry: 'Canada',
          shippingMode: ShippingMode.AIR,
        })
        .expect(200)
        .expect((res) => {
          expect(res.body.protections).toContain('polystyrene balls');
        });
    });

    it('should include bubble-wrap bags for air shipment with plastic package', () => {
      return request(app.getHttpServer())
        .post('/store/orders/price')
        .send({
          items: [
            {
              color: DuckColor.GREEN,
              size: DuckSize.SMALL,
              quantity: 10,
            },
          ],
          destinationCountry: 'Canada',
          shippingMode: ShippingMode.AIR,
        })
        .expect(200)
        .expect((res) => {
          expect(res.body.protections).toContain('bubble-wrap bags');
        });
    });

    it('should apply 20% discount for orders over 100 units', () => {
      return request(app.getHttpServer())
        .post('/store/orders/price')
        .send({
          items: [
            {
              color: DuckColor.RED,
              size: DuckSize.LARGE,
              quantity: 150,
            },
          ],
          destinationCountry: 'Canada',
          shippingMode: ShippingMode.LAND,
        })
        .expect(200)
        .expect((res) => {
          const discount = res.body.breakdown.find((b: any) => b.description.includes('Quantity discount'));
          expect(discount).toBeDefined();
        });
    });

    it('should apply 15% air discount for orders over 1000 units', () => {
      return request(app.getHttpServer())
        .post('/store/orders/price')
        .send({
          items: [
            {
              color: DuckColor.RED,
              size: DuckSize.LARGE,
              quantity: 1100,
            },
          ],
          destinationCountry: 'Canada',
          shippingMode: ShippingMode.AIR,
        })
        .expect(200)
        .expect((res) => {
          const discount = res.body.breakdown.find((b: any) => b.description.includes('Air shipment discount'));
          expect(discount).toBeDefined();
        });
    });

    it('should reject invalid shipping mode', () => {
      return request(app.getHttpServer())
        .post('/store/orders/price')
        .send({
          items: [
            {
              color: DuckColor.RED,
              size: DuckSize.LARGE,
              quantity: 10,
            },
          ],
          destinationCountry: 'Canada',
          shippingMode: 'Space',
        })
        .expect(400);
    });

    it('should reject order with insufficient stock', () => {
      return request(app.getHttpServer())
        .post('/store/orders/price')
        .send({
          items: [
            {
              color: DuckColor.RED,
              size: DuckSize.LARGE,
              quantity: 2000,
            },
          ],
          destinationCountry: 'Canada',
          shippingMode: ShippingMode.LAND,
        })
        .expect(400);
    });

    it('should handle multiple items in order', () => {
      return request(app.getHttpServer())
        .post('/store/orders/price')
        .send({
          items: [
            {
              color: DuckColor.RED,
              size: DuckSize.LARGE,
              quantity: 50,
            },
            {
              color: DuckColor.GREEN,
              size: DuckSize.SMALL,
              quantity: 30,
            },
          ],
          destinationCountry: 'USA',
          shippingMode: ShippingMode.SEA,
        })
        .expect(200)
        .expect((res) => {
          expect(res.body.totalToPay).toBeGreaterThan(0);
          expect(res.body.protections).toContain('moisture-absorbing beads');
          expect(res.body.protections).toContain('bubble-wrap bags');
        });
    });
  });
});
