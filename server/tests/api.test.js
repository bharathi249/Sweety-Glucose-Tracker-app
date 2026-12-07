import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import app from '../src/app.js';
import prisma from '../src/config/db.js';
import { getLocalTodayString } from '../src/utils/dateUtils.js';

const runSuffix = Date.now();
const userA = {
  name: 'Test User A',
  email: `sweety_test_a_${runSuffix}@example.com`,
  password: 'Password@123',
  confirmPassword: 'Password@123',
};

const userB = {
  name: 'Test User B',
  email: `sweety_test_b_${runSuffix}@example.com`,
  password: 'Password@123',
  confirmPassword: 'Password@123',
};

let tokenA = '';
let tokenB = '';
let createdReadingIdA = null;

function formatLocalDateOffset(daysOffset) {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return getLocalTodayString(d);
}

describe('Sweety Blood Glucose Tracker - Backend Integration API Tests', () => {
  beforeAll(async () => {
    await prisma.$connect();
  });

  afterAll(async () => {
    await prisma.user.deleteMany({
      where: {
        email: { in: [userA.email.toLowerCase(), userB.email.toLowerCase()] },
      },
    });
    await prisma.$disconnect();
  });

  describe('Authentication Module', () => {
    it('registers a new user successfully and excludes password from response', async () => {
      const res = await request(app).post('/api/auth/register').send(userA);

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user.email).toBe(userA.email.toLowerCase());
      expect(res.body.data.user.password).toBeUndefined();
      expect(res.body.data.token).toBeTruthy();

      tokenA = res.body.data.token;
    });

    it('rejects duplicate email registration', async () => {
      const res = await request(app).post('/api/auth/register').send(userA);

      expect(res.status).toBe(409);
      expect(res.body.success).toBe(false);
    });

    it('logs in successfully with valid credentials', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: userA.email,
        password: userA.password,
      });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.token).toBeTruthy();
      expect(res.body.data.user.password).toBeUndefined();
    });

    it('rejects incorrect password login', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: userA.email,
        password: 'WrongPassword@999',
      });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('blocks unauthenticated access to protected endpoints and allows authenticated /me', async () => {
      const unauth = await request(app).get('/api/auth/me');
      expect(unauth.status).toBe(401);

      const auth = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${tokenA}`);
      expect(auth.status).toBe(200);
      expect(auth.body.data.user.email).toBe(userA.email.toLowerCase());
    });

    it('updates authenticated user profile details without exposing password', async () => {
      const res = await request(app)
        .put('/api/auth/profile')
        .set('Authorization', `Bearer ${tokenA}`)
        .send({
          name: 'Updated User A',
          email: userA.email,
        });

      expect(res.status).toBe(200);
      expect(res.body.data.user.name).toBe('Updated User A');
      expect(res.body.data.user.password).toBeUndefined();
    });

    it('rejects wrong current password and updates password when valid', async () => {
      const wrongRes = await request(app)
        .put('/api/auth/password')
        .set('Authorization', `Bearer ${tokenA}`)
        .send({
          currentPassword: 'WrongPassword@1',
          newPassword: 'NewPassword@123',
          confirmPassword: 'NewPassword@123',
        });
      expect(wrongRes.status).toBe(400);

      const okRes = await request(app)
        .put('/api/auth/password')
        .set('Authorization', `Bearer ${tokenA}`)
        .send({
          currentPassword: userA.password,
          newPassword: 'NewPassword@123',
          confirmPassword: 'NewPassword@123',
        });
      expect(okRes.status).toBe(200);
    });
  });

  describe('Glucose Reading CRUD & Strict Validation', () => {
    const today = formatLocalDateOffset(0);
    const yesterday = formatLocalDateOffset(-1);

    it('successfully adds a valid reading', async () => {
      const res = await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${tokenA}`)
        .send({
          date: today,
          slot: 'Morning (fasting)',
          value: 105,
        });

      expect(res.status).toBe(201);
      expect(res.body.data.reading.value).toBe(105);
      expect(res.body.data.reading.slot).toBe('Morning (fasting)');
      expect(res.body.data.reading.date).toBe(today);
      createdReadingIdA = res.body.data.reading.id;
    });

    it('successfully retrieves readings', async () => {
      const res = await request(app)
        .get('/api/readings')
        .set('Authorization', `Bearer ${tokenA}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.data.readings)).toBe(true);
      expect(res.body.data.readings.length).toBeGreaterThanOrEqual(1);
    });

    it('successfully updates a reading', async () => {
      const res = await request(app)
        .put(`/api/readings/${createdReadingIdA}`)
        .set('Authorization', `Bearer ${tokenA}`)
        .send({
          date: today,
          slot: 'Morning (fasting)',
          value: 112,
        });

      expect(res.status).toBe(200);
      expect(res.body.data.reading.value).toBe(112);
    });

    it('rejects empty glucose values', async () => {
      const res = await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${tokenA}`)
        .send({
          date: today,
          slot: 'After breakfast',
          value: '',
        });

      expect(res.status).toBe(400);
      expect(res.body.message).toBe('Please enter a glucose value.');
    });

    it('rejects values below 40', async () => {
      const res = await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${tokenA}`)
        .send({
          date: today,
          slot: 'After breakfast',
          value: 39,
        });

      expect(res.status).toBe(400);
      expect(res.body.message).toBe('Value must be between 40 and 600 mg/dl.');
    });

    it('rejects values above 600', async () => {
      const res = await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${tokenA}`)
        .send({
          date: today,
          slot: 'After breakfast',
          value: 601,
        });

      expect(res.status).toBe(400);
      expect(res.body.message).toBe('Value must be between 40 and 600 mg/dl.');
    });

    it('rejects decimal values', async () => {
      const res = await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${tokenA}`)
        .send({
          date: today,
          slot: 'After breakfast',
          value: 120.5,
        });

      expect(res.status).toBe(400);
      expect(res.body.message).toBe('Value must be between 40 and 600 mg/dl.');
    });

    it('rejects future dates', async () => {
      const tomorrow = formatLocalDateOffset(1);
      const res = await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${tokenA}`)
        .send({
          date: tomorrow,
          slot: 'After breakfast',
          value: 120,
        });

      expect(res.status).toBe(400);
      expect(res.body.message).toBe('Date cannot be in the future.');
    });

    it('rejects duplicate slot on the same date', async () => {
      await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${tokenA}`)
        .send({
          date: yesterday,
          slot: 'After lunch',
          value: 140,
        });

      const dupRes = await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${tokenA}`)
        .send({
          date: yesterday,
          slot: 'After lunch',
          value: 145,
        });

      expect(dupRes.status).toBe(409);
      expect(dupRes.body.message).toBe(
        'You already have an After lunch reading for this date.'
      );
    });

    it('rejects more than four readings per day', async () => {
      const slots = ['Morning (fasting)', 'After breakfast', 'After dinner'];
      for (const slot of slots) {
        await request(app)
          .post('/api/readings')
          .set('Authorization', `Bearer ${tokenA}`)
          .send({ date: yesterday, slot, value: 125 });
      }

      const fifthRes = await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${tokenA}`)
        .send({
          date: yesterday,
          slot: 'After lunch',
          value: 130,
        });

      expect(fifthRes.status).toBe(400);
      expect(fifthRes.body.message).toBe('You can add only 4 readings per day.');
    });

    it('successfully deletes a reading', async () => {
      const addRes = await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${tokenA}`)
        .send({
          date: today,
          slot: 'After dinner',
          value: 130,
        });

      const idToDelete = addRes.body.data.reading.id;
      const delRes = await request(app)
        .delete(`/api/readings/${idToDelete}`)
        .set('Authorization', `Bearer ${tokenA}`);

      expect(delRes.status).toBe(200);
      expect(delRes.body.success).toBe(true);
    });
  });

  describe('User Security Isolation', () => {
    it('prevents User B from viewing, editing, or deleting User A readings', async () => {
      const regB = await request(app).post('/api/auth/register').send(userB);
      tokenB = regB.body.data.token;

      const listB = await request(app)
        .get('/api/readings')
        .set('Authorization', `Bearer ${tokenB}`);
      expect(listB.status).toBe(200);
      expect(listB.body.data.readings).toHaveLength(0);

      const getOne = await request(app)
        .get(`/api/readings/${createdReadingIdA}`)
        .set('Authorization', `Bearer ${tokenB}`);
      expect(getOne.status).toBe(403);

      const editOne = await request(app)
        .put(`/api/readings/${createdReadingIdA}`)
        .set('Authorization', `Bearer ${tokenB}`)
        .send({
          date: formatLocalDateOffset(0),
          slot: 'Morning (fasting)',
          value: 150,
        });
      expect(editOne.status).toBe(403);

      const deleteOne = await request(app)
        .delete(`/api/readings/${createdReadingIdA}`)
        .set('Authorization', `Bearer ${tokenB}`);
      expect(deleteOne.status).toBe(403);
    });
  });

  describe('Reports Module', () => {
    it('calculates daily, month-to-date, previous-month, rounding, and empty reports accurately', async () => {
      // Seed controlled historical dates for User B
      const octDays = [
        { date: '2025-09-10', slot: 'Morning (fasting)', value: 100 },
        { date: '2025-09-25', slot: 'After lunch', value: 135 },
        { date: '2025-10-01', slot: 'Morning (fasting)', value: 95 },
        { date: '2025-10-10', slot: 'After lunch', value: 140 },
        { date: '2025-10-15', slot: 'After dinner', value: 121 },
        { date: '2025-10-20', slot: 'Morning (fasting)', value: 190 }, // after Oct 15 -> excluded from Oct 15 MTD
      ];

      for (const item of octDays) {
        const res = await request(app)
          .post('/api/readings')
          .set('Authorization', `Bearer ${tokenB}`)
          .send(item);
        expect(res.status).toBe(201);
      }

      // Daily Report for 2025-10-10
      const dailyRes = await request(app)
        .get('/api/reports/daily?date=2025-10-10')
        .set('Authorization', `Bearer ${tokenB}`);
      expect(dailyRes.status).toBe(200);
      expect(dailyRes.body.data.stats).toEqual({
        totalReadings: 1,
        highest: 140,
        lowest: 140,
        average: 140,
      });

      // Month-to-Date Report for 2025-10-15 (95 + 140 + 121 = 356 / 3 = 118.666 -> 118.7)
      const mtdRes = await request(app)
        .get('/api/reports/month-to-date?date=2025-10-15')
        .set('Authorization', `Bearer ${tokenB}`);
      expect(mtdRes.status).toBe(200);
      expect(mtdRes.body.data.startDate).toBe('2025-10-01');
      expect(mtdRes.body.data.endDate).toBe('2025-10-15');
      expect(mtdRes.body.data.stats).toEqual({
        totalReadings: 3,
        highest: 140,
        lowest: 95,
        average: 118.7,
      });

      // Month-to-Date Report with dynamic custom startDate & endDate (2025-10-10 to 2025-10-15)
      // (140 + 121) / 2 = 130.5
      const customRangeRes = await request(app)
        .get('/api/reports/month-to-date?startDate=2025-10-10&endDate=2025-10-15')
        .set('Authorization', `Bearer ${tokenB}`);
      expect(customRangeRes.status).toBe(200);
      expect(customRangeRes.body.data.startDate).toBe('2025-10-10');
      expect(customRangeRes.body.data.endDate).toBe('2025-10-15');
      expect(customRangeRes.body.data.stats).toEqual({
        totalReadings: 2,
        highest: 140,
        lowest: 121,
        average: 130.5,
      });

      // Monthly (Previous Calendar Month) Report for 2025-10-15 -> Sep 1 - Sep 30, 2025
      // (100 + 135) / 2 = 117.5
      const monthlyRes = await request(app)
        .get('/api/reports/monthly?date=2025-10-15')
        .set('Authorization', `Bearer ${tokenB}`);
      expect(monthlyRes.status).toBe(200);
      expect(monthlyRes.body.data.startDate).toBe('2025-09-01');
      expect(monthlyRes.body.data.endDate).toBe('2025-09-30');
      expect(monthlyRes.body.data.stats).toEqual({
        totalReadings: 2,
        highest: 135,
        lowest: 100,
        average: 117.5,
      });

      // Empty Report Handling
      const emptyRes = await request(app)
        .get('/api/reports/daily?date=2025-01-01')
        .set('Authorization', `Bearer ${tokenB}`);
      expect(emptyRes.status).toBe(200);
      expect(emptyRes.body.data.readings).toEqual([]);
      expect(emptyRes.body.data.stats).toEqual({
        totalReadings: 0,
        highest: null,
        lowest: null,
        average: null,
      });
    });
  });
});
