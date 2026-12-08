// R14: privacy, condizioni d'uso e scarico di responsabilità. Testi nelle chiavi legal.* di locales/ (paragrafi
// legal.p1–p19 e legal.t1–t7). Si accettano nella presentazione (js/ui/onboarding.js, passo «privacy», con una casella
// a parte per lo scarico di responsabilità) e di nuovo a ogni POLICY_VERSION nuova; restano sempre consultabili dalle
// impostazioni. Lo scarico di responsabilità (nessuna garanzia, prezzi indicativi, autori non responsabili di acquisti,
// perdite o danni) è anche evidenziato in cima al testo completo.
import { t, locale } from "./i18n.js";
import { POLICY_VERSION } from "./version.js";
import { $, esc, ic } from "./ui/core.js";

export const PRIVACY_PARAGRAFI = 19, CONDIZIONI_PARAGRAFI = 7;

/** Testo completo, in HTML già sicuro. */
export function legalHtml() {
  const linkify = h => h.replace(/github\.com\/Marketto\/mochi-spesa\/issues/, m => `<a href="https://${m}" target="_blank" rel="noopener">${m}</a>`);
  const sec = (icon, title, prefix, n) => `<h3>${ic(icon)} ${esc(t(title))}</h3><ul>${
    Array.from({ length: n }, (_, i) => `<li>${linkify(esc(t(`${prefix}${i + 1}`)))}</li>`).join("")}</ul>`;
  const disclaimer = `<div class="disclaimer" role="note"><p><strong>${ic("warn")} ${esc(t("legal.t6"))}</strong></p><p>${esc(t("legal.t2"))}</p></div>`;
  return `<p class="hint">${esc(t("legal.updated", { date: new Date(POLICY_VERSION.slice(0, 10)).toLocaleDateString(locale(), { dateStyle: "long" }) }))}</p>
    ${disclaimer}${sec("privacy", "legal.privacyTitle", "legal.p", PRIVACY_PARAGRAFI)}${sec("terms", "legal.termsTitle", "legal.t", CONDIZIONI_PARAGRAFI)}`;
}
export function openLegal() { $("#legal-body").innerHTML = legalHtml(); $("#legal").showModal(); }
