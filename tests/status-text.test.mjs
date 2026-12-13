// Copie des tests de la console (Muzzlimin/statut-console, tests/status-text.test.mjs) :
// status-text.mjs est le même fichier dans les deux dépôts.
// Texte mis en forme, petit titre et bouton vers un écran (regles-metier §28) : node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import { parse, plain, toHtml, formatted, appScreen, linkOk, kickerText, KICKER_MAX } from '../status-text.mjs';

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
