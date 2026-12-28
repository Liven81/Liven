"use strict";
const APP_VERSIE = "1.20";

function versieNieuwER(a, b) {
  const pa = String(a).replace(/^v/, "").split(".").map(Number);
  const pb = String(b).replace(/^v/, "").split(".").map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) > (pb[i] || 0);
  }
  return false;
}

async function controleerVersie() {
  try {
    const antwoord = await fetch("versie.json?cb=" + Date.now(), { cache: "no-store" });
    if (!antwoord.ok) return;
    const data = await antwoord.json();
    if (data.versie && versieNieuwER(data.versie, APP_VERSIE)) {
      document.getElementById("update-banner").hidden = false;
    }
  } catch (e) { /* offline: niets tonen */ }
}

async function toonAppVersies() {
  document.querySelectorAll("[data-versie]").forEach(async (el) => {
    try {
      const antwoord = await fetch(el.dataset.versie + "?cb=" + Date.now(), { cache: "no-store" });
      if (!antwoord.ok) return;
      const data = await antwoord.json();
      if (data.versie) el.textContent = "v" + String(data.versie).replace(/^v/, "");
    } catch (e) { /* geen versie bekend */ }
  });
}

document.getElementById("versie").textContent = "v" + APP_VERSIE;
document.getElementById("update-btn").addEventListener("click", () => location.reload());
document.getElementById("update-close").addEventListener("click", () => {
  document.getElementById("update-banner").hidden = true;
});
async function toonCredits() {
  try {
    const antwoord = await fetch("credits.json?cb=" + Date.now(), { cache: "no-store" });
    if (!antwoord.ok) return;
    const data = await antwoord.json();
    const pct = Math.max(0, Math.min(100, Number(data.gebruikt) || 0));
    const fmt = (iso) => new Date(iso).toLocaleString("nl-BE",
      { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
    document.getElementById("credits-tekst").textContent =
      "Muse credits: " + pct + "% · reset " + fmt(data.reset) +
      (data.bijgewerkt ? " · check " + fmt(data.bijgewerkt) : "");
  } catch (e) { /* geen credits bekend */ }
}

async function toonBatterij() {
  try {
    const antwoord = await fetch("batterij.json?cb=" + Date.now(), { cache: "no-store" });
    if (!antwoord.ok) return;
    const data = await antwoord.json();
    const punten = (data.punten || []).filter((p) => p && typeof p.soc === "number");
    if (!punten.length) return;
    const laatste = punten[punten.length - 1];
    document.getElementById("batterij-soc").textContent = laatste.soc + "%";
    const nu = Date.now();
    const dag = punten.filter((p) => nu - new Date(p.tijd).getTime() <= 24 * 3600 * 1000);
    const reeks = dag.length >= 2 ? dag : punten.slice(-2);
    const t0 = new Date(reeks[0].tijd).getTime();
    const t1 = Math.max(nu, new Date(reeks[reeks.length - 1].tijd).getTime());
    const x = (p) => ((new Date(p.tijd).getTime() - t0) / Math.max(1, t1 - t0)) * 296 + 2;
    const y = (p) => 76 - (Math.max(0, Math.min(100, p.soc)) / 100) * 72;
    const lijn = reeks.map((p) => x(p).toFixed(1) + "," + y(p).toFixed(1)).join(" ");
    document.getElementById("batterij-grafiek").innerHTML =
      '<line x1="0" y1="76" x2="300" y2="76" stroke="#dde7dd" stroke-width="1"/>' +
      '<polyline points="' + lijn + '" fill="none" stroke="#16a34a" stroke-width="2.5" stroke-linejoin="round"/>' +
      reeks.map((p) => '<circle cx="' + x(p).toFixed(1) + '" cy="' + y(p).toFixed(1) + '" r="3" fill="#14532d"/>').join("");
    const fmt = (iso) => new Date(iso).toLocaleString("nl-BE",
      { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
    document.getElementById("batterij-tekst").textContent =
      (data.zonVandaagKwh != null ? "Zon vandaag " + data.zonVandaagKwh + " kWh · " : "") +
      "bijgewerkt " + fmt(laatste.tijd);
  } catch (e) { /* geen batterijdata bekend */ }
}

controleerVersie();
toonAppVersies();
toonCredits();
toonBatterij();
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") { controleerVersie(); toonAppVersies(); toonCredits(); toonBatterij(); }
});
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
