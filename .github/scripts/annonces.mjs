// Annonces programmées : à l'heure prévue, l'annonce passe de programme.json à status.json.
// L'app ne connaît pas de date de début pour une annonce : c'est ce script qui la publie au bon moment.
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { fixStatus } from '../../status-text.mjs';

const iso = d => d.toISOString().replace(/\.\d{3}Z$/, 'Z');

// Retourne le nouvel état et le nouveau programme. Une annonce dont la date de fin est déjà passée est retirée
// sans être publiée. Si plusieurs annonces sont dues, la plus récente gagne (une seule annonce à la fois).
export function promote(status, programme, now = new Date()) {
  const list = Array.isArray(programme?.notices) ? programme.notices : [];
  const valid = e => e && e.notice && typeof e.notice.id === 'string' && !isNaN(new Date(e.at));
  const due = list.filter(e => valid(e) && new Date(e.at) <= now)
    .filter(e => !e.notice.until || new Date(e.notice.until) > now)
    .sort((a, b) => new Date(a.at) - new Date(b.at));
  const rest = list.filter(e => valid(e) && new Date(e.at) > now);
  const changed = rest.length !== list.length;
  if (!changed) return { status, programme, published: null, changed: false };
  const next = { ...programme, notices: rest };
  const pick = due[due.length - 1];
  if (!pick) return { status, programme: next, published: null, changed: true };
  // Le lien vers une boutique devient muzzlimin.com/get (un envoi de ce robot ne lance pas liens.yml).
  const out = fixStatus({ ...status, updated_at: iso(now), notice: pick.notice });
  return { status: out, programme: next, published: out.notice, changed: true };
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const status = JSON.parse(readFileSync('status.json', 'utf8'));
  let programme; try { programme = JSON.parse(readFileSync('programme.json', 'utf8')) } catch { programme = { schema: 1, notices: [] } }
  const r = promote(status, programme);
  if (!r.changed) { console.log('Rien à publier.'); process.exit(0) }
  writeFileSync('programme.json', JSON.stringify(r.programme, null, 2) + '\n');
  if (r.published) writeFileSync('status.json', JSON.stringify(r.status, null, 2) + '\n');
  const title = r.published ? ((r.published.title || {}).fr || r.published.id) : null;
  writeFileSync(process.env.GITHUB_OUTPUT || '/dev/null', 'message=' + (title ? 'Annonce programmée publiée : ' + title : 'Annonce programmée expirée retirée') + '\n', { flag: 'a' });
  console.log(title ? 'Publiée : ' + title : 'Expirée, retirée du programme.');
}
