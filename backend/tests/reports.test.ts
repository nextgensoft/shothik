/**
 * Shothik API — Integration Test Suite
 * Uses Supertest + a real Postgres DB (test DB must be seeded).
 * Run with: npm test
 */

import request from 'supertest';
import { PrismaClient } from '@prisma/client';
import { createApp } from '../src/app';

// Env must be set before createApp() loads env.ts validation
process.env['FRONTEND_URL'] = 'http://localhost:3000';
process.env['NODE_ENV'] = 'test';

const app = createApp();
const prisma = new PrismaClient();

// ─── Test Fixtures (loaded once from seeded DB) ───────────────────────────────

let upazilaId: string;
let departmentId: string;
let complaintTypeId: string; // specific to this dept
let universalComplaintTypeId: string; // universal type

beforeAll(async () => {
  // Grab a real upazila from the seeded DB
  const upazila = await prisma.upazila.findFirst({
    orderBy: { nameEn: 'asc' },
    select: { id: true },
  });
  if (!upazila) throw new Error('No upazilas in DB — run prisma db seed first');
  upazilaId = upazila.id;

  // Grab a department that has specific complaint types
  const dept = await prisma.department.findFirst({
    where: { slug: 'police-thana' },
    select: { id: true },
  });
  if (!dept) throw new Error('police-thana dept not seeded');
  departmentId = dept.id;

  // Dept-specific complaint type
  const specificType = await prisma.complaintType.findFirst({
    where: { departmentId, isUniversal: false },
    select: { id: true },
  });
  if (!specificType) throw new Error('No specific complaint type found for police-thana');
  complaintTypeId = specificType.id;

  // Universal complaint type
  const universalType = await prisma.complaintType.findFirst({
    where: { isUniversal: true },
    select: { id: true },
  });
  if (!universalType) throw new Error('No universal complaint type seeded');
  universalComplaintTypeId = universalType.id;
});

afterEach(async () => {
  await prisma.report.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});

// ─── Helpers ──────────────────────────────────────────────────────────────────

function validPayload(overrides: Record<string, unknown> = {}) {
  return {
    upazilaId,
    departmentId,
    complaintTypeId,
    description:
      'Officer demanded bribe of five thousand taka to file the GD report at the thana.',
    ...overrides,
  };
}

async function createReport(overrides: Record<string, unknown> = {}) {
  return request(app)
    .post('/api/v1/reports')
    .send(validPayload(overrides));
}

// ─── POST /api/v1/reports ─────────────────────────────────────────────────────

describe('POST /api/v1/reports', () => {
  it('201 — creates report, returns {success:true, data} with nested relations', async () => {
    const res = await createReport();

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);

    const data = res.body.data;
    expect(data.id).toBeDefined();
    expect(data.description).toBe(validPayload().description);
    expect(data.upvotes).toBe(0);
    expect(data.downvotes).toBe(0);
    expect(data.status).toBe('PENDING');
    expect(data.upazila).toBeDefined();
    expect(data.department).toBeDefined();
    expect(data.complaintType).toBeDefined();

    // Anonymity: no user/IP fields
    expect(data.userId).toBeUndefined();
    expect(data.ip).toBeUndefined();
  });

  it('201 — accepts a universal complaint type for any department', async () => {
    const res = await createReport({ complaintTypeId: universalComplaintTypeId });
    expect(res.status).toBe(201);
    expect(res.body.data.complaintType.isUniversal).toBe(true);
  });

  it('400 — missing upazilaId', async () => {
    const res = await createReport({ upazilaId: undefined });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_FAILED');
    expect(res.body.error.details).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ field: 'upazilaId' }),
      ]),
    );
  });

  it('400 — missing departmentId', async () => {
    const res = await createReport({ departmentId: undefined });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_FAILED');
  });

  it('400 — missing complaintTypeId', async () => {
    const res = await createReport({ complaintTypeId: undefined });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_FAILED');
  });

  it('400 — description shorter than 20 chars', async () => {
    const res = await createReport({ description: 'Too short' });
    expect(res.status).toBe(400);
    expect(res.body.error.details).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ field: 'description' }),
      ]),
    );
  });

  it('400 — description longer than 2000 chars', async () => {
    const res = await createReport({ description: 'A'.repeat(2001) });
    expect(res.status).toBe(400);
  });

  it('400 — invalid UUID for upazilaId', async () => {
    const res = await createReport({ upazilaId: 'not-a-uuid' });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_FAILED');
  });

  it('400 — empty body', async () => {
    const res = await request(app).post('/api/v1/reports').send({});
    expect(res.status).toBe(400);
    expect(res.body.error.details.length).toBeGreaterThan(0);
  });

  it('404 — non-existent upazilaId returns NOT_FOUND', async () => {
    const res = await createReport({
      upazilaId: '00000000-0000-0000-0000-000000000001',
    });
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });

  it('404 — non-existent departmentId returns NOT_FOUND', async () => {
    const res = await createReport({
      departmentId: '00000000-0000-0000-0000-000000000001',
    });
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });

  it('400 — complaintType from wrong department returns BAD_REQUEST', async () => {
    // Get a dept-specific type from a DIFFERENT department
    const otherDept = await prisma.department.findFirst({
      where: { slug: 'land-office' },
      select: { id: true },
    });
    const wrongType = await prisma.complaintType.findFirst({
      where: { departmentId: otherDept?.id ?? null, isUniversal: false },
      select: { id: true },
    });
    if (!wrongType) return; // skip if not seeded

    const res = await createReport({ complaintTypeId: wrongType.id });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('BAD_REQUEST');
  });
});

// ─── GET /api/v1/reports ──────────────────────────────────────────────────────

describe('GET /api/v1/reports', () => {
  beforeEach(async () => {
    // Seed 5 reports directly via Prisma for speed
    await prisma.report.createMany({
      data: Array.from({ length: 5 }, (_, i) => ({
        description: `Test report number ${i + 1} — long enough description here.`,
        upazilaId,
        departmentId,
        complaintTypeId,
      })),
    });
  });

  it('200 — returns {success:true, data:{items,meta}}', async () => {
    const res = await request(app).get('/api/v1/reports');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.items).toHaveLength(5);
    expect(res.body.data.meta).toMatchObject({
      total: 5,
      limit: 20,
      offset: 0,
      hasNext: false,
    });
  });

  it('200 — filters by upazilaId', async () => {
    const res = await request(app).get(`/api/v1/reports?upazilaId=${upazilaId}`);
    expect(res.status).toBe(200);
    expect(res.body.data.items.length).toBeGreaterThanOrEqual(5);
  });

  it('200 — filters by departmentId', async () => {
    const res = await request(app).get(`/api/v1/reports?departmentId=${departmentId}`);
    expect(res.status).toBe(200);
    expect(
      res.body.data.items.every(
        (r: { department: { id: string } }) => r.department.id === departmentId,
      ),
    ).toBe(true);
  });

  it('200 — filters by status=PENDING', async () => {
    const res = await request(app).get('/api/v1/reports?status=PENDING');
    expect(res.status).toBe(200);
    expect(
      res.body.data.items.every(
        (r: { status: string }) => r.status === 'PENDING',
      ),
    ).toBe(true);
  });

  it('200 — pagination limit=2 offset=0 hasNext=true', async () => {
    const res = await request(app).get('/api/v1/reports?limit=2&offset=0');
    expect(res.status).toBe(200);
    expect(res.body.data.items).toHaveLength(2);
    expect(res.body.data.meta.hasNext).toBe(true);
    expect(res.body.data.meta.total).toBe(5);
  });

  it('200 — last page hasNext=false', async () => {
    const res = await request(app).get('/api/v1/reports?limit=3&offset=3');
    expect(res.status).toBe(200);
    expect(res.body.data.items).toHaveLength(2);
    expect(res.body.data.meta.hasNext).toBe(false);
  });

  it('400 — limit > 100', async () => {
    const res = await request(app).get('/api/v1/reports?limit=200');
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_FAILED');
  });

  it('400 — negative offset', async () => {
    const res = await request(app).get('/api/v1/reports?offset=-1');
    expect(res.status).toBe(400);
  });

  it('400 — invalid status value', async () => {
    const res = await request(app).get('/api/v1/reports?status=INVALID');
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_FAILED');
  });
});

// ─── GET /api/v1/reports/:id ──────────────────────────────────────────────────

describe('GET /api/v1/reports/:id', () => {
  it('200 — returns full report with nested relations', async () => {
    const created = await createReport();
    const id: string = created.body.data.id as string;

    const res = await request(app).get(`/api/v1/reports/${id}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.id).toBe(id);
    expect(res.body.data.upazila).toBeDefined();
    expect(res.body.data.department).toBeDefined();
    expect(res.body.data.complaintType).toBeDefined();
  });

  it('404 — non-existent UUID returns NOT_FOUND', async () => {
    const res = await request(app).get(
      '/api/v1/reports/00000000-0000-0000-0000-000000000000',
    );
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });

  it('400 — invalid UUID returns VALIDATION_FAILED', async () => {
    const res = await request(app).get('/api/v1/reports/not-a-uuid');
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_FAILED');
    expect(res.body.error.details).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ field: 'id' }),
      ]),
    );
  });
});

// ─── POST /api/v1/reports/:id/vote ───────────────────────────────────────────
// Note: route changed from PATCH → POST in the redesigned API

describe('POST /api/v1/reports/:id/vote', () => {
  it('200 — UPVOTE atomically increments upvotes', async () => {
    const created = await createReport();
    const id: string = created.body.data.id as string;

    const res = await request(app)
      .post(`/api/v1/reports/${id}/vote`)
      .send({ action: 'UPVOTE' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.upvotes).toBe(1);
    expect(res.body.data.downvotes).toBe(0);
  });

  it('200 — DOWNVOTE atomically increments downvotes', async () => {
    const created = await createReport();
    const id: string = created.body.data.id as string;

    const res = await request(app)
      .post(`/api/v1/reports/${id}/vote`)
      .send({ action: 'DOWNVOTE' });

    expect(res.status).toBe(200);
    expect(res.body.data.downvotes).toBe(1);
    expect(res.body.data.upvotes).toBe(0);
  });

  it('200 — 10 concurrent UPVOTEs are atomic (no lost updates)', async () => {
    const created = await createReport();
    const id: string = created.body.data.id as string;
    const concurrency = 10;

    const results = await Promise.all(
      Array.from({ length: concurrency }, () =>
        request(app)
          .post(`/api/v1/reports/${id}/vote`)
          .send({ action: 'UPVOTE' }),
      ),
    );

    results.forEach((res) => expect(res.status).toBe(200));

    const finalReport = await prisma.report.findUnique({ where: { id } });
    expect(finalReport?.upvotes).toBe(concurrency);
  });

  it('404 — vote on non-existent report returns NOT_FOUND', async () => {
    const res = await request(app)
      .post('/api/v1/reports/00000000-0000-0000-0000-000000000000/vote')
      .send({ action: 'UPVOTE' });
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });

  it('400 — invalid action value returns VALIDATION_FAILED', async () => {
    const created = await createReport();
    const id: string = created.body.data.id as string;

    const res = await request(app)
      .post(`/api/v1/reports/${id}/vote`)
      .send({ action: 'LIKE' });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_FAILED');
  });

  it('400 — missing action', async () => {
    const created = await createReport();
    const id: string = created.body.data.id as string;

    const res = await request(app)
      .post(`/api/v1/reports/${id}/vote`)
      .send({});
    expect(res.status).toBe(400);
  });

  it('400 — invalid UUID in vote route', async () => {
    const res = await request(app)
      .post('/api/v1/reports/bad-id/vote')
      .send({ action: 'UPVOTE' });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_FAILED');
  });
});

// ─── GET /api/v1/locations ────────────────────────────────────────────────────

describe('GET /api/v1/locations/divisions', () => {
  it('200 — returns all 8 divisions', async () => {
    const res = await request(app).get('/api/v1/locations/divisions');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveLength(8);
    expect(res.body.data[0]).toMatchObject({
      id: expect.any(String),
      nameEn: expect.any(String),
      nameBn: expect.any(String),
    });
  });
});

describe('GET /api/v1/locations/districts', () => {
  it('200 — returns districts for a valid divisionId', async () => {
    const div = await prisma.division.findFirst({ where: { nameEn: 'Dhaka' }, select: { id: true } });
    const res = await request(app).get(`/api/v1/locations/districts?divisionId=${div!.id}`);
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeGreaterThanOrEqual(13);
  });

  it('400 — missing divisionId', async () => {
    const res = await request(app).get('/api/v1/locations/districts');
    expect(res.status).toBe(400);
  });

  it('400 — invalid divisionId UUID', async () => {
    const res = await request(app).get('/api/v1/locations/districts?divisionId=not-uuid');
    expect(res.status).toBe(400);
  });

  it('404 — non-existent divisionId', async () => {
    const res = await request(app).get(
      '/api/v1/locations/districts?divisionId=00000000-0000-0000-0000-000000000000',
    );
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });
});

describe('GET /api/v1/locations/upazilas', () => {
  it('200 — returns upazilas for a valid districtId', async () => {
    const dist = await prisma.district.findFirst({ where: { nameEn: 'Dhaka' }, select: { id: true } });
    const res = await request(app).get(`/api/v1/locations/upazilas?districtId=${dist!.id}`);
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeGreaterThanOrEqual(5);
    expect(res.body.data[0]).toMatchObject({
      latitude: expect.any(Number),
      longitude: expect.any(Number),
    });
  });

  it('404 — non-existent districtId', async () => {
    const res = await request(app).get(
      '/api/v1/locations/upazilas?districtId=00000000-0000-0000-0000-000000000000',
    );
    expect(res.status).toBe(404);
  });
});

// ─── GET /api/v1/departments ──────────────────────────────────────────────────

describe('GET /api/v1/departments', () => {
  it('200 — returns all 15 departments', async () => {
    const res = await request(app).get('/api/v1/departments');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveLength(15);
    expect(res.body.data[0]).toMatchObject({
      id: expect.any(String),
      nameEn: expect.any(String),
      nameBn: expect.any(String),
      slug: expect.any(String),
    });
  });
});

describe('GET /api/v1/departments/:id/complaint-types', () => {
  it('200 — returns dept-specific + universal types', async () => {
    const res = await request(app).get(
      `/api/v1/departments/${departmentId}/complaint-types`,
    );
    expect(res.status).toBe(200);
    const { department, complaintTypes } = res.body.data;
    expect(department.id).toBe(departmentId);
    expect(complaintTypes.length).toBeGreaterThan(4); // at least 4 universal
    const universalOnes = complaintTypes.filter(
      (t: { isUniversal: boolean }) => t.isUniversal,
    );
    expect(universalOnes.length).toBe(4);
  });

  it('404 — non-existent department id', async () => {
    const res = await request(app).get(
      '/api/v1/departments/00000000-0000-0000-0000-000000000000/complaint-types',
    );
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });

  it('400 — invalid UUID format', async () => {
    const res = await request(app).get('/api/v1/departments/not-a-uuid/complaint-types');
    expect(res.status).toBe(400);
  });
});

// ─── GET /api/v1/heatmap ──────────────────────────────────────────────────────

describe('GET /api/v1/heatmap', () => {
  beforeEach(async () => {
    await prisma.report.createMany({
      data: Array.from({ length: 3 }, (_, i) => ({
        description: `Heatmap test report ${i + 1} with sufficient description length.`,
        upazilaId,
        departmentId,
        complaintTypeId,
      })),
    });
  });

  it('200 — returns heatmap points with lat/lng and report counts', async () => {
    const res = await request(app).get('/api/v1/heatmap');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    const { points, meta } = res.body.data;
    expect(points.length).toBeGreaterThan(0);
    expect(meta.totalReports).toBeGreaterThanOrEqual(3);
    expect(points[0]).toMatchObject({
      upazilaId: expect.any(String),
      reportCount: expect.any(Number),
    });
  });

  it('200 — filterable by departmentId', async () => {
    const res = await request(app).get(`/api/v1/heatmap?departmentId=${departmentId}`);
    expect(res.status).toBe(200);
    expect(res.body.data.points.length).toBeGreaterThan(0);
  });

  it('400 — invalid departmentId UUID', async () => {
    const res = await request(app).get('/api/v1/heatmap?departmentId=not-a-uuid');
    expect(res.status).toBe(400);
  });

  it('404 — non-existent departmentId returns NOT_FOUND', async () => {
    const res = await request(app).get(
      '/api/v1/heatmap?departmentId=00000000-0000-0000-0000-000000000000',
    );
    expect(res.status).toBe(404);
  });
});

// ─── GET /api/v1/directory ────────────────────────────────────────────────────

describe('GET /api/v1/directory', () => {
  it('200 — returns empty array when no entries (expected in test env)', async () => {
    const res = await request(app).get('/api/v1/directory');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('200 — filters by upazilaId query param', async () => {
    const res = await request(app).get(`/api/v1/directory?upazilaId=${upazilaId}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('400 — invalid upazilaId UUID', async () => {
    const res = await request(app).get('/api/v1/directory?upazilaId=bad-uuid');
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_FAILED');
  });
});

// ─── Health & catch-all ───────────────────────────────────────────────────────

describe('Health & catch-all routes', () => {
  it('200 — GET /health returns {success:true, data:{status:"ok"}}', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('ok');
  });

  it('404 — unknown route returns NOT_FOUND error', async () => {
    const res = await request(app).get('/api/v1/unknown-route');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });
});
