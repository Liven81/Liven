"use strict";
const APP_VERSIE = "1.8";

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
      " · bijgewerkt " + fmt(data.bijgewerkt);
  } catch (e) { /* geen credits bekend */ }
}

document.getElementById("credits-refresh").addEventListener("click", async (e) => {
  const knop = e.currentTarget;
  knop.classList.add("draait");
  await toonCredits();
  setTimeout(() => knop.classList.remove("draait"), 600);
});
controleerVersie();
toonAppVersies();
toonCredits();
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") { controleerVersie(); toonAppVersies(); toonCredits(); }
});
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
