// Après chaque changement de status.json ou programme.json, quelle qu'en soit l'origine (console, édition
// directe) : un lien vers l'app dans une seule boutique devient muzzlimin.com/get.
import { readFileSync, writeFileSync } from 'node:fs';
import { fixProgramme, fixStatus } from '../../status-text.mjs';

for (const [path, fix] of [['status.json', fixStatus], ['programme.json', fixProgramme]]) {
  const before = JSON.parse(readFileSync(path, 'utf8')), after = fix(before);
  if (after === before) { console.log(path + ' : rien à corriger.'); continue }
  writeFileSync(path, JSON.stringify(after, null, 2) + '\n');
  console.log(path + ' : lien de boutique remplacé par muzzlimin.com/get.');
}
