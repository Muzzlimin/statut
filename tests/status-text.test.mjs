// Copie des tests de la console (Muzzlimin/statut-console, tests/status-text.test.mjs) :
// status-text.mjs est le même fichier dans les deux dépôts.
// Texte mis en forme, petit titre et bouton vers un écran (regles-metier §28) : node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import { GET_URL, fixProgramme, fixStatus, toGet, parse, plain, toHtml, formatted, appScreen, linkOk, kickerText, KICKER_MAX } from '../status-text.mjs';

test('bornes : vide, un caractère, « - » seul, « ** » seul', () => {
  assert.deepEqual(parse(''), []);
  assert.deepEqual(parse('\n \n'), []);
  assert.equal(plain('a'), 'a');
  assert.equal(plain('**a**'), 'a');
  assert.equal(plain('- a'), '• a');
  assert.equal(plain('-'), '-');
  assert.equal(plain('-a'), '-a');
  assert.equal(plain('**'), '**');
  assert.equal(plain('****'), '****');
  assert.equal(plain('** **'), '** **');
});

test('gras mal fermé : du texte ; ne passe pas d’une ligne à l’autre', () => {
  assert.equal(toHtml('**a** et **b'), '<span class="md-p"><b>a</b> et **b</span>');
  assert.equal(plain('**début\nfin**'), '**début\nfin**');
  assert.equal(plain('***a***'), '*a*');
});

test('puces, paragraphes, échappement HTML', () => {
  assert.equal(toHtml('Voici :\n- **Jeux** revus\n- <b>x</b>'),
    '<span class="md-p">Voici :</span><ul class="md-ul"><li><b>Jeux</b> revus</li><li>&lt;b&gt;x&lt;/b&gt;</li></ul>');
  assert.equal(plain('\n\na\n\n\nb\n'), 'a\n\nb');
  assert.ok(formatted('- a')); assert.ok(formatted('a **b**')); assert.ok(!formatted('a **b'));
  assert.equal(plain('- **سورة** الفاتحة'), '• سورة الفاتحة');
});

test('petit titre : 24 caractères gardés, 25 non, sur une ligne', () => {
  assert.equal(kickerText(''), null);
  assert.equal(kickerText('a'.repeat(KICKER_MAX)), 'a'.repeat(24));
  assert.equal(kickerText('a'.repeat(KICKER_MAX + 1)), null);
  assert.equal(kickerText('**Aïd**\nmoubarak'), 'Aïd moubarak');
});

test('bouton : https et la liste blanche seulement', () => {
  assert.equal(appScreen('muzzlimin://paywall'), 'paywall');
  assert.equal(appScreen('muzzlimin://home/'), 'home');
  for (const bad of ['muzzlimin://profile', 'muzzlimin://', 'muzzlimin://paywall/x', 'muzzlimin://paywall?x=1', 'muzzlimin://toString', 'muzzlimin://constructor', 'javascript:alert(1)', 'http://x.fr']) assert.ok(!linkOk(bad), bad);
  assert.ok(linkOk('https://www.muzzlimin.com'));
});

test('lien de boutique : toujours muzzlimin.com/get, les autres liens inchangés', () => {
  for (const u of ['https://play.google.com/store/apps/details?id=com.muzzlimin.app', ' https://play.google.com/store/apps/details?hl=fr&id=com.muzzlimin.app&gl=FR ', 'market://details?id=com.muzzlimin.app',
    'https://apps.apple.com/app/id6816266829', 'https://apps.apple.com/fr/app/muzzlimin/id6816266829?l=fr', 'itms-apps://itunes.apple.com/app/id6816266829']) assert.equal(toGet(u), GET_URL, u);
  for (const u of ['', GET_URL, 'muzzlimin://paywall', 'https://muzzlimin.com', 'https://play.google.com/store/account/subscriptions?package=com.muzzlimin.app', 'https://play.google.com/store/apps/details?id=com.muzzlimin.app2',
    'https://apps.apple.com/account/subscriptions', 'https://apps.apple.com/app/id68162668291', 'https://exemple.com/?u=https://apps.apple.com/app/id6816266829']) assert.equal(toGet(u), u, u);
});

test('annonce, maintenance et annonces prévues corrigées, le reste gardé ; rien à corriger : même objet', () => {
  const play = 'https://play.google.com/store/apps/details?id=com.muzzlimin.app', link = { label: { fr: 'Mettre à jour' }, url: play };
  const s = { schema: 1, maintenance: { active: false, link }, notice: { id: 'a', link } }, f = fixStatus(s);
  assert.deepEqual(f, { schema: 1, maintenance: { active: false, link: { ...link, url: GET_URL } }, notice: { id: 'a', link: { ...link, url: GET_URL } } });
  assert.equal(fixStatus(f), f);
  const none = { schema: 1, maintenance: { active: false } }; assert.equal(fixStatus(none), none);
  const p = fixProgramme({ schema: 1, notices: [{ at: 'x', notice: { id: 'a', link } }, { at: 'y', notice: { id: 'b' } }] });
  assert.equal(p.notices[0].notice.link.url, GET_URL); assert.deepEqual(p.notices[1], { at: 'y', notice: { id: 'b' } });
  assert.equal(fixProgramme(p), p); const e = { schema: 1, notices: [] }; assert.equal(fixProgramme(e), e);
});
