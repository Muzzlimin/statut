import test from 'node:test';
import assert from 'node:assert/strict';
import { promote } from '../.github/scripts/annonces.mjs';

const status = { schema: 1, maintenance: { active: false }, min_version: {}, notice: { id: 'ancienne' } };
const n = (id, until) => ({ id, title: { fr: id }, message: { fr: 'x' }, ...(until ? { until } : {}) });
const now = new Date('2026-12-14T07:05:00Z');

test('rien de dû : rien ne change', () => {
  const p = { schema: 1, notices: [{ at: '2026-12-14T08:00:00Z', notice: n('a') }] };
  const r = promote(status, p, now);
  assert.equal(r.changed, false); assert.equal(r.status, status);
});
test('programme vide ou absent', () => {
  assert.equal(promote(status, { schema: 1, notices: [] }, now).changed, false);
  assert.equal(promote(status, undefined, now).changed, false);
});
test('à l\'heure pile : publiée et retirée du programme', () => {
  const p = { schema: 1, notices: [{ at: '2026-12-14T07:05:00Z', notice: n('a') }, { at: '2026-12-20T08:00:00Z', notice: n('b') }] };
  const r = promote(status, p, now);
  assert.equal(r.status.notice.id, 'a'); assert.equal(r.status.updated_at, '2026-12-14T07:05:00Z');
  assert.deepEqual(r.programme.notices.map(e => e.notice.id), ['b']);
  assert.equal(r.status.min_version, status.min_version);
});
test('deux annonces dues : la plus récente gagne', () => {
  const p = { schema: 1, notices: [{ at: '2026-12-14T07:00:00Z', notice: n('tard') }, { at: '2026-12-13T07:00:00Z', notice: n('tot') }] };
  assert.equal(promote(status, p, now).status.notice.id, 'tard');
});
test('annonce due mais déjà finie : retirée sans être publiée', () => {
  const p = { schema: 1, notices: [{ at: '2026-12-10T07:00:00Z', notice: n('a', '2026-12-12T00:00:00Z') }] };
  const r = promote(status, p, now);
  assert.equal(r.changed, true); assert.equal(r.published, null); assert.equal(r.status.notice.id, 'ancienne'); assert.equal(r.programme.notices.length, 0);
});
test('entrée abîmée : écartée', () => {
  const p = { schema: 1, notices: [{ at: 'pas une date', notice: n('a') }, { at: '2026-12-14T07:00:00Z', notice: {} }] };
  const r = promote(status, p, now);
  assert.equal(r.published, null); assert.equal(r.programme.notices.length, 0);
});

test('annonce programmée avec un lien de boutique : publiée avec muzzlimin.com/get', () => {
  const notice = { id: 'z', title: { fr: 'Z' }, link: { label: { fr: 'Mettre à jour' }, url: 'https://play.google.com/store/apps/details?id=com.muzzlimin.app' } };
  const r = promote({ schema: 1, maintenance: { active: false } }, { schema: 1, notices: [{ at: '2026-01-01T00:00:00Z', notice }] }, new Date('2026-01-02T00:00:00Z'));
  assert.equal(r.status.notice.link.url, 'https://muzzlimin.com/get');
});
