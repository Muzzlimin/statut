// Fenêtres plus riches (regles-metier §28, 12/12/2026), mêmes règles que l'app
// (`StatusTextRules`, `StatusScreen`, `AppStatusRules.maxKicker`) :
// - texte mis en forme : seulement **gras** (sur une ligne) et les puces (« - » en début
//   de ligne, suivi d'un texte) ; tout le reste reste du texte brut ;
// - petit titre (`notice.kicker`) : 24 caractères au plus ;
// - bouton : https://… ou un écran de l'app de la liste blanche (muzzlimin://paywall, muzzlimin://home).
// Les versions 1.0.4 et plus anciennes affichent ** et - tels quels, ignorent `kicker`
// et n'affichent pas de bouton pour une adresse muzzlimin:// (jamais de bouton cassé).
// Utilisé par la console (aperçu, vérifications) et par la fonction des annonces programmées.

export const KICKER_MAX = 24;
export const APP_SCREENS = { paywall: 'Écran Pro de l’app', home: 'Accueil de l’app' };
export const appUrl = k => 'muzzlimin://' + k;

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// L'écran de l'app d'une adresse muzzlimin://, ou null (adresse inconnue : pas de bouton).
export function appScreen(url) {
  const m = /^muzzlimin:\/\/([a-z]+)\/?$/i.exec(String(url ?? '').trim());
  const k = m && m[1].toLowerCase();
  return k && Object.hasOwn(APP_SCREENS, k) ? k : null;
}
export const webUrl = url => /^https:\/\/[^/\s]+/.test(String(url ?? '').trim());
export const linkOk = url => webUrl(url) || appScreen(url) !== null;

// Les morceaux d'une ligne : [{ text, bold }].
function spans(line) {
  const out = [];
  const add = (text, bold = false) => { if (!text) return; const last = out[out.length - 1]; if (last && last.bold === bold) last.text += text; else out.push({ text, bold }) };
  let plain = '', i = 0;
  while (i < line.length) {
    const open = line.indexOf('**', i);
    if (open < 0) { plain += line.slice(i); break }
    const close = line.indexOf('**', open + 2), inner = close < 0 ? '' : line.slice(open + 2, close);
    if (close < 0 || !inner.trim()) { plain += line.slice(i, open + 2); i = open + 2; continue }
    plain += line.slice(i, open); add(plain); plain = ''; add(inner, true); i = close + 2;
  }
  add(plain);
  return out;
}

// Les lignes : [{ bullet, spans }] ; lignes vides retirées au bord, plusieurs n'en font qu'une.
export function parse(raw) {
  const out = [];
  for (const l of String(raw ?? '').split(/\r\n|\r|\n/)) {
    const line = l.trimEnd(), start = line.trimStart();
    let item;
    if (start.startsWith('- ') && start.slice(2).trim()) item = { bullet: true, spans: spans(start.slice(2).trimStart()) };
    else item = { bullet: false, spans: line.trim() ? spans(line) : [] };
    const empty = !item.spans.length;
    if (empty && (!out.length || !out[out.length - 1].spans.length)) continue;
    out.push(item);
  }
  while (out.length && !out[out.length - 1].spans.length) out.pop();
  return out;
}

// Sans les marques (bandeau) : gras normal, puce « • ».
export const plain = raw => parse(raw).map(l => (l.bullet ? '• ' : '') + l.spans.map(s => s.text).join('')).join('\n');
export const formatted = raw => parse(raw).some(l => l.bullet || l.spans.some(s => s.bold));

// Aperçu HTML (échappé) : paragraphes, <ul class="md-ul"> pour les puces, <b> pour le gras.
export function toHtml(raw) {
  const html = [], para = [], items = [];
  const sp = l => l.spans.map(s => s.bold ? '<b>' + esc(s.text) + '</b>' : esc(s.text)).join('');
  const flushP = () => { while (para.length && !para[para.length - 1].spans.length) para.pop(); while (para.length && !para[0].spans.length) para.shift(); if (para.length) html.push('<span class="md-p">' + para.map(sp).join('<br>') + '</span>'); para.length = 0 };
  const flushL = () => { if (items.length) html.push('<ul class="md-ul">' + items.map(l => '<li>' + sp(l) + '</li>').join('') + '</ul>'); items.length = 0 };
  for (const l of parse(raw)) { if (l.bullet) { flushP(); items.push(l) } else { flushL(); para.push(l) } }
  flushP(); flushL();
  return html.join('');
}

// Le petit titre affiché par l'app, ou null (« QUOI DE NEUF »).
export function kickerText(raw) {
  const t = plain(raw ?? '').replace(/\s+/g, ' ').trim();
  return t && t.length <= KICKER_MAX ? t : null;
}
