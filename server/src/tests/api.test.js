import fs from 'node:fs';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { createApp } from '../app.js';
import { ensureAdminSeeded } from '../seed/seedData.js';
import { env } from '../config/env.js';

let mongod;
let app;

before(async () => {
  mongod = await MongoMemoryServer.create({
    instance: { dbName: 'stagepress_test', launchTimeout: 60000 },
  });
  await mongoose.connect(mongod.getUri());
  await ensureAdminSeeded();
  app = createApp();
});

after(async () => {
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
});

describe('StagePress API Integration, Multi-Tenant Security & Capacity', () => {
  let orgACookie;
  let orgBCookie;
  let adminCookie;
  let orgAEventId;
  let orgASlug;
  let ticketCategoryId;
  let registrationId;

  it('registers two distinct organizations with hashed passwords and session cookies', async () => {
    const resA = await request(app).post('/api/auth/register').send({
      name: 'Alpha Makers',
      email: 'alpha@makers.dev',
      phone: '+91 99999 11111',
      password: 'Password@123',
      description: 'First org',
    });
    assert.equal(resA.status, 201);
    assert.equal(resA.body.organization.email, 'alpha@makers.dev');
    assert.equal(resA.body.organization.passwordHash, undefined);
    orgACookie = resA.headers['set-cookie'];

    const resB = await request(app).post('/api/auth/register').send({
      name: 'Beta Club',
      email: 'beta@club.dev',
      phone: '+91 99999 22222',
      password: 'Password@123',
      description: 'Second org',
    });
    assert.equal(resB.status, 201);
    orgBCookie = resB.headers['set-cookie'];
  });

  it('creates a draft event for Org A with custom form fields and limited ticket capacity', async () => {
    const futureDate = new Date(Date.now() + 10 * 86400000).toISOString();
    const res = await request(app)
      .post('/api/events')
      .set('Cookie', orgACookie)
      .send({
        name: 'TechFest 2027',
        slug: 'techfest-2027',
        description: 'Annual student & builder summit.',
        category: 'Conference',
        date: futureDate,
        startTime: '10:00',
        endTime: '17:00',
        mode: 'offline',
        venue: { name: 'Main Auditorium', city: 'New Delhi' },
        maxRegistrations: 2,
        ticketCategories: [
          { name: 'General Pass', badge: 'FREE', quantity: 2, description: 'Free pass' },
        ],
        formFields: [
          { id: 'fld-name', label: 'Full Name', name: 'full_name', type: 'short_text', required: true, validation: { minLength: 2 } },
          { id: 'fld-email', label: 'Email', name: 'email', type: 'email', required: true },
          { id: 'fld-age', label: 'Age', name: 'age', type: 'number', required: true, validation: { min: 16, max: 99 } },
        ],
      });

    assert.equal(res.status, 201);
    orgAEventId = res.body.event._id;
    orgASlug = res.body.event.slug;
    ticketCategoryId = res.body.event.ticketCategories[0]._id;
    assert.equal(orgASlug, 'techfest-2027');
    assert.equal(res.body.event.status, 'draft');
  });

  it('enforces server-side organization isolation (Org B gets 403 accessing or modifying Org A event)', async () => {
    const getRes = await request(app)
      .get(`/api/events/${orgAEventId}`)
      .set('Cookie', orgBCookie);
    assert.equal(getRes.status, 403);

    const regListRes = await request(app)
      .get(`/api/events/${orgAEventId}/registrations`)
      .set('Cookie', orgBCookie);
    assert.equal(regListRes.status, 403);

    const delRes = await request(app)
      .delete(`/api/events/${orgAEventId}`)
      .set('Cookie', orgBCookie);
    assert.equal(delRes.status, 403);
  });

  it('keeps draft event hidden from public visitors until published', async () => {
    const hiddenRes = await request(app).get(`/api/public/events/${orgASlug}`);
    assert.equal(hiddenRes.status, 404);

    const pubRes = await request(app)
      .patch(`/api/events/${orgAEventId}/status`)
      .set('Cookie', orgACookie)
      .send({ action: 'publish' });
    assert.equal(pubRes.status, 200);
    assert.equal(pubRes.body.event.status, 'published');

    const visibleRes = await request(app).get(`/api/public/events/${orgASlug}`);
    assert.equal(visibleRes.status, 200);
    assert.equal(visibleRes.body.availability.totalSeatsRemaining, 2);
  });

  it('validates dynamic form rules on server and blocks invalid participant submissions', async () => {
    const badRes = await request(app)
      .post(`/api/public/events/${orgASlug}/register`)
      .send({
        ticketCategoryId,
        answers: {
          'fld-name': 'A', // fails minLength: 2
          'fld-email': 'not-an-email',
          'fld-age': '12', // fails min: 16
        },
      });

    assert.equal(badRes.status, 400);
    assert.ok(badRes.body.fieldErrors['fld-name']);
    assert.ok(badRes.body.fieldErrors['fld-email']);
    assert.ok(badRes.body.fieldErrors['fld-age']);
  });

  it('completes registration with QR pass, enforces capacity limit, and exports CSV safely', async () => {
    // Registration 1 (includes CSV formula test name)
    const r1 = await request(app)
      .post(`/api/public/events/${orgASlug}/register`)
      .send({
        ticketCategoryId,
        answers: {
          'fld-name': '=Priya Sharma',
          'fld-email': 'priya@example.com',
          'fld-age': '22',
        },
      });
    assert.equal(r1.status, 201);
    assert.ok(r1.body.registration.registrationId.startsWith('STG-'));
    assert.ok(r1.body.qrDataUrl.startsWith('data:image/png;base64,'));
    registrationId = r1.body.registration.registrationId;

    // Registration 2 (fills capacity 2/2)
    const r2 = await request(app)
      .post(`/api/public/events/${orgASlug}/register`)
      .send({
        ticketCategoryId,
        answers: {
          'fld-name': 'Rohan Das',
          'fld-email': 'rohan@example.com',
          'fld-age': '24',
        },
      });
    assert.equal(r2.status, 201);

    // Registration 3 must be rejected automatically as sold out (409)
    const r3 = await request(app)
      .post(`/api/public/events/${orgASlug}/register`)
      .send({
        ticketCategoryId,
        answers: {
          'fld-name': 'Late Visitor',
          'fld-email': 'late@example.com',
          'fld-age': '25',
        },
      });
    assert.equal(r3.status, 409);

    // Search & Export CSV
    const listRes = await request(app)
      .get(`/api/events/${orgAEventId}/registrations?search=priya`)
      .set('Cookie', orgACookie);
    assert.equal(listRes.status, 200);
    assert.equal(listRes.body.registrations.length, 1);

    const csvRes = await request(app)
      .get(`/api/events/${orgAEventId}/registrations/export`)
      .set('Cookie', orgACookie);
    assert.equal(csvRes.status, 200);
    assert.match(csvRes.headers['content-type'], /text\/csv/);
    // Verifies CSV injection protection prefixes '=Priya Sharma' with single quote
    assert.ok(csvRes.text.includes("'=Priya Sharma"));

    // Public ticket lookup works
    const passRes = await request(app).get(`/api/public/registrations/${registrationId}`);
    assert.equal(passRes.status, 200);
    assert.equal(passRes.body.registration.participantEmail, 'priya@example.com');
  });

  it('supports Admin panel login, event takedown, and organization deactivation', async () => {
    const loginRes = await request(app).post('/api/admin/login').send({
      email: env.adminEmail,
      password: env.adminPassword,
    });
    assert.equal(loginRes.status, 200);
    adminCookie = loginRes.headers['set-cookie'];

    const overviewRes = await request(app).get('/api/admin/overview').set('Cookie', adminCookie);
    assert.equal(overviewRes.status, 200);
    assert.equal(overviewRes.body.stats.totalOrganizations, 2);
    assert.equal(overviewRes.body.stats.totalRegistrations, 2);

    // Take down event
    const tdRes = await request(app)
      .patch(`/api/admin/events/${orgAEventId}/takedown`)
      .set('Cookie', adminCookie)
      .send({ takeDown: true, reason: 'Policy violation test' });
    assert.equal(tdRes.status, 200);
    assert.equal(tdRes.body.event.status, 'taken_down');

    const publicAfterTakedown = await request(app).get(`/api/public/events/${orgASlug}`);
    assert.equal(publicAfterTakedown.status, 410);

    // Deactivate Org A -> Org A requests fail with 403
    const orgAId = overviewRes.body.organizations.find((o) => o.email === 'alpha@makers.dev')._id;
    const deactRes = await request(app)
      .patch(`/api/admin/organizations/${orgAId}/status`)
      .set('Cookie', adminCookie)
      .send({ isActive: false, reason: 'Suspended' });
    assert.equal(deactRes.status, 200);

    const orgAAccess = await request(app).get('/api/org/dashboard').set('Cookie', orgACookie);
    assert.equal(orgAAccess.status, 403);
  });

  it('prevents concurrent overbooking on the last remaining seat and supports file upload fields', async () => {
    const futureDate = new Date(Date.now() + 14 * 86400000).toISOString();
    const createRes = await request(app)
      .post('/api/events')
      .set('Cookie', orgBCookie)
      .send({
        name: 'Concurrent Sprint',
        slug: 'concurrent-sprint',
        description: 'Testing atomic seat lock and file upload.',
        category: 'Hackathon',
        date: futureDate,
        startTime: '11:00',
        endTime: '18:00',
        mode: 'online',
        maxRegistrations: 1,
        ticketCategories: [{ name: 'Single Seat', badge: 'FREE', quantity: 1 }],
        formFields: [
          { id: 'fld-name', label: 'Full Name', name: 'full_name', type: 'short_text', required: true },
          { id: 'fld-email', label: 'Email', name: 'email', type: 'email', required: true },
          { id: 'fld-file', label: 'Resume', name: 'resume', type: 'file', required: true },
        ],
      });

    assert.equal(createRes.status, 201);
    const evId = createRes.body.event._id;
    const catId = createRes.body.event.ticketCategories[0]._id;

    await request(app)
      .patch(`/api/events/${evId}/status`)
      .set('Cookie', orgBCookie)
      .send({ action: 'publish' });

    const fireReg = (idx) =>
      request(app)
        .post('/api/public/events/concurrent-sprint/register')
        .field('ticketCategoryId', catId)
        .field(
          'answers',
          JSON.stringify({
            'fld-name': `Candidate ${idx}`,
            'fld-email': `cand${idx}@example.com`,
          })
        )
        .attach('file_fld-file', Buffer.from('%PDF-1.4 fake pdf content'), {
          filename: `resume-${idx}.pdf`,
          contentType: 'application/pdf',
        });

    const results = await Promise.all([fireReg(1), fireReg(2), fireReg(3)]);
    const successes = results.filter((r) => r.status === 201);
    const soldOuts = results.filter((r) => r.status === 409);

    assert.equal(successes.length, 1);
    assert.equal(soldOuts.length, 2);
    assert.equal(successes[0].body.registration.uploadedFiles.length, 1);

    for (const r of results) {
      for (const f of r.body?.registration?.uploadedFiles || []) {
        const diskPath = path.resolve(process.cwd(), 'uploads/participants', path.basename(f.url));
        if (fs.existsSync(diskPath)) fs.unlinkSync(diskPath);
      }
    }
  });
});
