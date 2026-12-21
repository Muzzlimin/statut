// Contact : un lien « mailto: » ne fait rien quand aucune appli mail n'est réglée (fréquent sur ordinateur).
// On ouvre donc une petite fenêtre : appli mail, Gmail, ou copier l'adresse.
(() => {
  "use strict";
  const T = (fr, en) => (document.documentElement.lang === "en" ? en : fr);
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
  let box = null;
  const open = (href) => {
    const link = new URL(href), mail = decodeURIComponent(link.pathname), subject = link.searchParams.get("subject") || "";
    box?.remove();
    box = el("dialog", "ct"); box.setAttribute("aria-labelledby", "ct-t");
    const x = el("button", "ct-x", "×"); x.type = "button"; x.setAttribute("aria-label", T("Fermer", "Close")); x.addEventListener("click", () => box.close());
    const title = el("h2", "", T("Écris-nous.", "Write to us.")); title.id = "ct-t";
    const copy = el("button", "ct-copy"); copy.type = "button";
    const word = el("span", "", T("Copier", "Copy")); word.setAttribute("role", "status"); copy.append(el("b", "", mail), word);
    copy.addEventListener("click", async () => {
      let ok = true;
      try { await navigator.clipboard.writeText(mail); } catch {
        const r = document.createRange(); r.selectNodeContents(copy.firstChild); const s = getSelection(); s.removeAllRanges(); s.addRange(r); ok = document.execCommand("copy");
      }
      if (ok) { word.textContent = T("Copié", "Copied"); copy.classList.add("ok"); }
    });
    const app = el("a", "ct-go", T("Ouvrir mon appli mail", "Open my mail app")); app.href = href; app.dataset.direct = "";
    const gmail = el("a", "ct-alt", T("Écrire avec Gmail", "Write with Gmail")); gmail.href = "https://mail.google.com/mail/?view=cm&fs=1&to=" + encodeURIComponent(mail) + (subject ? "&su=" + encodeURIComponent(subject) : ""); gmail.target = "_blank"; gmail.rel = "noopener";
    box.append(x, title, el("p", "", T("Une question, un problème, une idée ? Choisis comment nous écrire.", "A question, a problem, an idea? Choose how to write to us.")), app, gmail, copy);
    box.addEventListener("click", (e) => { if (e.target === box) box.close(); });
    document.body.append(box); box.showModal();
  };
  document.addEventListener("click", (e) => {
    const a = e.target.closest?.('a[href^="mailto:"]');
    if (!a || "direct" in a.dataset || e.metaKey || e.ctrlKey || !window.HTMLDialogElement) return;
    e.preventDefault(); open(a.href);
  });
})();
