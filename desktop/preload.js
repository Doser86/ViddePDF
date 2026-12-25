// Bridge for the update dialog: window.nordpdfOppdatering (see frontend platform/desktopUpdater.ts).
const { contextBridge, ipcRenderer } = require("electron");

const info = ipcRenderer.sendSync("oppdatering:info");

contextBridge.exposeInMainWorld("nordpdfOppdatering", {
  plattform: info.plattform,
  kanInstallere: info.kanInstallere,
  lastNed: () => ipcRenderer.invoke("oppdatering:last-ned").catch(() => false),
  installerOgStartPaNytt: () => ipcRenderer.invoke("oppdatering:installer"),
  paFremdrift: (cb) => {
    const lytter = (_e, p) => cb(p);
    ipcRenderer.on("oppdatering:fremdrift", lytter);
    return () => ipcRenderer.removeListener("oppdatering:fremdrift", lytter);
  },
});

// PDFs opened from the file manager (ViddePDF as the default PDF app); see frontend DesktopFileOpener.
contextBridge.exposeInMainWorld("nordpdfFiler", {
  hentVentende: () => ipcRenderer.invoke("filer:ventende"),
  paFiler: (cb) => {
    const lytter = (_e, filer) => cb(filer);
    ipcRenderer.on("filer:apne", lytter);
    return () => ipcRenderer.removeListener("filer:apne", lytter);
  },
});

// Login with MTN-reg and the settings that follow the account (konto.js). The keys below are the user's own choices;
// window position, file library and per-document data stay on this PC.
const KONTO_NOKLER = [
  "nordpdf_preferences",
  "nordpdf.hotkeys",
  "nordpdf.favoriteTools",
  "nordpdf.recentTools",
  "nordpdf.filesPageViewMode",
  "nordpdf:saved-signatures:v1",
  "nordpdf:sign:default-signature-id",
  "i18nextLng",
  "i18nextLng-source",
];
const KONTO_PREFIKS = ["nordpdf-measurement-scale-v1:"];
const kontoNokkel = (k) => KONTO_NOKLER.includes(k) || KONTO_PREFIKS.some((p) => k.startsWith(p));

// Runs before the page's own scripts, so the editor reads the account's settings as if they had always been here.
const fraKonto = ipcRenderer.sendSync("konto:oppstart");
if (fraKonto && typeof fraKonto === "object") {
  for (const [k, v] of Object.entries(fraKonto)) if (kontoNokkel(k) && typeof v === "string") localStorage.setItem(k, v);
}

function kontoBilde() {
  const ut = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && kontoNokkel(k)) ut[k] = localStorage.getItem(k);
  }
  return ut;
}
// localStorage has no change event within the same page, so the snapshot is compared every few seconds.
let kontoSist = JSON.stringify(kontoBilde());
ipcRenderer.send("konto:bilde", JSON.parse(kontoSist), true);
setInterval(() => {
  const n = JSON.stringify(kontoBilde());
  if (n !== kontoSist) {
    kontoSist = n;
    ipcRenderer.send("konto:bilde", JSON.parse(n), false);
  }
}, 3000);

contextBridge.exposeInMainWorld("viddeKonto", {
  status: () => ipcRenderer.invoke("konto:status"),
  loggInn: (epost, passord) => ipcRenderer.invoke("konto:logg-inn", epost, passord),
  velgKunde: (kontaktId, valgToken) => ipcRenderer.invoke("konto:velg-kunde", kontaktId, valgToken),
  loggUt: () => ipcRenderer.invoke("konto:logg-ut"),
  paUtlogget: (cb) => {
    const lytter = () => cb();
    ipcRenderer.on("konto:utlogget", lytter);
    return () => ipcRenderer.removeListener("konto:utlogget", lytter);
  },
});
