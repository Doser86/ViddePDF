// "Logg inn med MTN-reg": the e-mail and password go once to the portal's /nord/logg-inn, which answers with a key
// valid for this PC, this program and one customer. The key can be removed in the portal (Min profil → Vidde-programmer);
// the next call then answers 401 and ViddePDF is logged out.
//
// While logged in, the user's settings (the localStorage keys preload.js collects) are kept on that account under
// /nord/innstillinger and laid back on any PC where the same person logs in. The newest save wins; the server's
// timestamp of the copy this PC last fetched or saved is kept in konto.json, so an older copy never overwrites a newer one.
const { app, ipcMain, net, safeStorage } = require("electron");
const os = require("os");
const path = require("path");
const fs = require("fs");

const API = process.env.MTN_API || "https://api.mtn-reg.no";
const PROGRAM = "nordpdf"; // the portal's id for ViddePDF; existing koblinger in the portal carry it
const OS_NAVN = { win32: "Windows", darwin: "Mac", linux: "Linux" };
const VENT_OPPSTART_MS = 4000;
const LAGRE_ETTER_MS = 2000;

const filSti = () => path.join(app.getPath("userData"), "konto.json");
let tilstand = { nokkel: null, sist: null };
let token = null;
/** Settings fetched from the account that preload.js lays over localStorage before the page reads it. */
let tilOppstart = null;
let tomPaServer = false;
let sisteBilde = null;
let lagreTimer = null;
let hentVindu = () => null;

function lesFil() {
  try {
    tilstand = { nokkel: null, sist: null, ...JSON.parse(fs.readFileSync(filSti(), "utf8")) };
  } catch {
    tilstand = { nokkel: null, sist: null };
  }
  token = null;
  const n = tilstand.nokkel;
  if (n?.kryptert) {
    try {
      token = safeStorage.decryptString(Buffer.from(n.kryptert, "base64"));
    } catch {
      token = null;
    }
  } else if (n?.klar) token = n.klar;
}

// Stored with the operating system's keyring where it exists; without one (some Linux desktops) the file is only readable by the user.
function skrivFil() {
  const ut = { ...tilstand, nokkel: null };
  if (token) {
    try {
      ut.nokkel = safeStorage.isEncryptionAvailable() ? { kryptert: safeStorage.encryptString(token).toString("base64") } : { klar: token };
    } catch {
      ut.nokkel = { klar: token };
    }
  }
  fs.writeFileSync(filSti(), JSON.stringify(ut), { mode: 0o600 });
}

class Utlogget extends Error {}

async function kall(sti, { metode = "GET", body, medToken = true, tidsfrist } = {}) {
  const headers = { ...(body ? { "Content-Type": "application/json" } : {}), ...(medToken && token ? { Authorization: `Bearer ${token}` } : {}) };
  const avbryt = tidsfrist ? AbortSignal.timeout(tidsfrist) : undefined;
  const r = await net.fetch(API + sti, { method: metode, headers, body: body ? JSON.stringify(body) : undefined, signal: avbryt });
  const x = await r.json().catch(() => ({}));
  if (medToken && r.status === 401) {
    glemInnlogging();
    throw new Utlogget(typeof x?.feil === "string" ? x.feil : "Du er logget ut av MTN-reg. Logg inn på nytt.");
  }
  return { ok: r.ok, status: r.status, x };
}

function glemInnlogging() {
  token = null;
  tilstand.sist = null;
  tomPaServer = false;
  skrivFil();
  const v = hentVindu();
  if (v && !v.isDestroyed()) v.webContents.send("konto:utlogget");
}

const feiltekst = (x, standard) => (typeof x?.feil === "string" ? x.feil : standard);
const ingenKontakt = () => new Error("Får ikke kontakt med MTN-reg. Sjekk nettet.");

/** Fetches the account's settings; a copy newer than the one this PC last saw is kept for tilOppstart. */
async function hentFraKonto(tidsfrist) {
  const { ok, x } = await kall("/nord/innstillinger", { tidsfrist });
  if (!ok) return false;
  if (!x.data) {
    tomPaServer = true;
    return false;
  }
  tomPaServer = false;
  if (tilstand.sist && x.oppdatert <= tilstand.sist) return false;
  tilOppstart = x.data;
  tilstand.sist = x.oppdatert;
  skrivFil();
  return true;
}

async function lastOpp() {
  if (!token || !sisteBilde) return;
  try {
    const { ok, x } = await kall("/nord/innstillinger", { metode: "PUT", body: { data: sisteBilde } });
    if (ok) {
      tomPaServer = false;
      tilstand.sist = x.oppdatert;
      skrivFil();
    }
  } catch {
    // offline or logged out: the next change is saved instead
  }
}

const planleggOpplasting = () => {
  clearTimeout(lagreTimer);
  lagreTimer = setTimeout(lastOpp, LAGRE_ETTER_MS);
};

async function meg() {
  if (!token) return null;
  const { ok, x } = await kall("/nord/meg");
  return ok ? { navn: x.navn, epost: x.epost, kunde: x.kunde?.navn ?? "" } : null;
}

/** After a fresh login: the account's settings replace this PC's (window reloads), or this PC's become the account's. */
async function etterInnlogging() {
  skrivFil();
  tilstand.sist = null;
  const hentet = await hentFraKonto().catch(() => false);
  if (hentet) {
    const v = hentVindu();
    setTimeout(() => v && !v.isDestroyed() && v.webContents.reload(), 1200);
  } else if (tomPaServer) await lastOpp();
  return { ok: true, bruker: await meg().catch(() => null), hentet };
}

function enhet() {
  return { program: PROGRAM, enhetNavn: (os.hostname() || "PC").slice(0, 60), os: OS_NAVN[process.platform] || process.platform, versjon: app.getVersion() };
}

/**
 * Reads the stored key and, when there is one, fetches the account's settings (at most VENT_OPPSTART_MS, so an
 * offline start is not held up). Must resolve before the main window loads, so preload.js can apply what came back.
 */
async function forberedKonto(vindu) {
  hentVindu = vindu;
  lesFil();
  if (token) await hentFraKonto(VENT_OPPSTART_MS).catch(() => {});
}

ipcMain.on("konto:oppstart", (e) => {
  e.returnValue = tilOppstart;
  tilOppstart = null;
});

ipcMain.on("konto:bilde", (_e, bilde, forste) => {
  sisteBilde = bilde;
  if (!token) return;
  if (forste) {
    if (tomPaServer) planleggOpplasting();
  } else planleggOpplasting();
});

ipcMain.handle("konto:status", async () => {
  if (!token) return { innlogget: false };
  try {
    return { innlogget: !!token, bruker: await meg() };
  } catch (e) {
    return e instanceof Utlogget ? { innlogget: false, feil: e.message } : { innlogget: true, bruker: null, frakoblet: true };
  }
});

ipcMain.handle("konto:logg-inn", async (_e, epost, passord) => {
  let r;
  try {
    r = await kall("/nord/logg-inn", { metode: "POST", medToken: false, body: { epost: String(epost || ""), passord: String(passord || ""), ...enhet() } });
  } catch {
    return { feil: ingenKontakt().message };
  }
  if (!r.ok) return { feil: feiltekst(r.x, "Kunne ikke logge inn") };
  if (r.x.velg) return { velg: r.x.velg, valgToken: r.x.valgToken };
  token = r.x.token;
  return etterInnlogging();
});

ipcMain.handle("konto:velg-kunde", async (_e, kontaktId, valgToken) => {
  let r;
  try {
    r = await kall("/nord/velg-kunde", { metode: "POST", medToken: false, body: { kontaktId: String(kontaktId || ""), valgToken: String(valgToken || "") } });
  } catch {
    return { feil: ingenKontakt().message };
  }
  if (!r.ok || !r.x.token) return { feil: feiltekst(r.x, "Kunne ikke logge inn") };
  token = r.x.token;
  return etterInnlogging();
});

// The settings stay on this PC; only the link to the account is removed.
ipcMain.handle("konto:logg-ut", async () => {
  clearTimeout(lagreTimer);
  if (token) {
    try {
      await kall("/nord/logg-ut", { metode: "POST" });
    } catch {
      // offline: the kobling can still be removed in the portal
    }
  }
  token = null;
  tilstand.sist = null;
  skrivFil();
  return true;
});

module.exports = { forberedKonto };
