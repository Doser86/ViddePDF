import { useEffect, useState, type FormEvent } from "react";
import { Alert, Paper, PasswordInput, Stack, Text, TextInput } from "@mantine/core";
import { useTranslation } from "react-i18next";
import { Button } from "@editor/ui/Button";

interface KontoBruker {
  navn: string;
  epost: string;
  kunde: string;
}
interface KontoValg {
  kontaktId: string;
  kundeNavn: string;
}
interface KontoSvar {
  ok?: boolean;
  feil?: string;
  bruker?: KontoBruker | null;
  hentet?: boolean;
  velg?: KontoValg[];
  valgToken?: string;
}
interface KontoStatus {
  innlogget: boolean;
  bruker?: KontoBruker | null;
  frakoblet?: boolean;
  feil?: string;
}
/** The desktop app's bridge (desktop/preload.js). Absent in the browser, where this page is not offered. */
export interface ViddeKonto {
  status: () => Promise<KontoStatus>;
  loggInn: (epost: string, passord: string) => Promise<KontoSvar>;
  velgKunde: (kontaktId: string, valgToken: string) => Promise<KontoSvar>;
  loggUt: () => Promise<boolean>;
  paUtlogget: (cb: () => void) => () => void;
}

export const viddeKonto = (): ViddeKonto | undefined =>
  (window as unknown as { viddeKonto?: ViddeKonto }).viddeKonto;

/** Log in with the MTN-reg account so the user's settings follow them to every PC. Desktop only. */
export default function AccountSection() {
  const { t } = useTranslation();
  const bro = viddeKonto();
  const [status, setStatus] = useState<KontoStatus | null>(null);
  const [epost, setEpost] = useState("");
  const [passord, setPassord] = useState("");
  const [valg, setValg] = useState<{ liste: KontoValg[]; token: string } | null>(null);
  const [feil, setFeil] = useState<string | null>(null);
  const [melding, setMelding] = useState<string | null>(null);
  const [opptatt, setOpptatt] = useState(false);

  useEffect(() => {
    if (!bro) return;
    void bro.status().then(setStatus);
    return bro.paUtlogget(() => setStatus({ innlogget: false }));
  }, [bro]);

  if (!bro) return null;

  const ferdig = (svar: KontoSvar) => {
    if (svar.feil) return setFeil(svar.feil);
    if (svar.velg && svar.valgToken) return setValg({ liste: svar.velg, token: svar.valgToken });
    setValg(null);
    setPassord("");
    setStatus({ innlogget: true, bruker: svar.bruker ?? null });
    setMelding(
      svar.hentet
        ? t("settings.account.fetched", "Your settings were fetched from the account. ViddePDF restarts the window to use them.")
        : t("settings.account.saved", "You are logged in. Your settings are saved on the account from now on."),
    );
  };

  const kjor = async (handling: () => Promise<KontoSvar>) => {
    setFeil(null);
    setMelding(null);
    setOpptatt(true);
    try {
      ferdig(await handling());
    } finally {
      setOpptatt(false);
    }
  };

  const loggInn = (e: FormEvent) => {
    e.preventDefault();
    void kjor(() => bro.loggInn(epost.trim(), passord));
  };

  const loggUt = async () => {
    setOpptatt(true);
    await bro.loggUt();
    setOpptatt(false);
    setMelding(t("settings.account.loggedOut", "Logged out. Your settings stay on this PC."));
    setStatus({ innlogget: false });
  };

  const forklaring = t(
    "settings.account.explain",
    "Log in with your MTN-reg account, and ViddePDF remembers your settings: language, look, favourite tools, shortcuts, signatures and scales. Log in on another PC and they come along.",
  );

  return (
    <div className="settings-section-container">
      <Paper withBorder p="md" radius="md">
        <Stack gap="sm">
          <Text size="sm">{forklaring}</Text>
          {melding && <Alert color="green">{melding}</Alert>}
          {feil && <Alert color="red">{feil}</Alert>}

          {status === null && <Text size="sm">{t("settings.account.checking", "Checking login…")}</Text>}

          {status?.innlogget && (
            <Stack gap="xs">
              <Text size="sm" fw={600}>
                {status.bruker
                  ? t("settings.account.loggedInAs", "Logged in as {{name}} ({{email}}) – {{customer}}", {
                      name: status.bruker.navn,
                      email: status.bruker.epost,
                      customer: status.bruker.kunde,
                    })
                  : t("settings.account.loggedIn", "Logged in")}
              </Text>
              {status.frakoblet && (
                <Text size="sm">
                  {t("settings.account.offline", "No connection to MTN-reg right now. Changes are saved when you are online again.")}
                </Text>
              )}
              <div>
                <Button variant="secondary" size="sm" loading={opptatt} onClick={() => void loggUt()}>
                  {t("settings.account.logout", "Log out")}
                </Button>
              </div>
            </Stack>
          )}

          {status && !status.innlogget && valg && (
            <Stack gap="xs">
              <Text size="sm">{t("settings.account.choose", "Your login belongs to several companies. Choose one:")}</Text>
              {valg.liste.map((v) => (
                <div key={v.kontaktId}>
                  <Button variant="secondary" size="sm" disabled={opptatt} onClick={() => void kjor(() => bro.velgKunde(v.kontaktId, valg.token))}>
                    {v.kundeNavn}
                  </Button>
                </div>
              ))}
            </Stack>
          )}

          {status && !status.innlogget && !valg && (
            <form onSubmit={loggInn}>
              <Stack gap="xs">
                <TextInput
                  label={t("settings.account.email", "E-mail")}
                  type="email"
                  autoComplete="username"
                  value={epost}
                  onChange={(e) => setEpost(e.currentTarget.value)}
                  required
                />
                <PasswordInput
                  label={t("settings.account.password", "Password")}
                  autoComplete="current-password"
                  value={passord}
                  onChange={(e) => setPassord(e.currentTarget.value)}
                  required
                />
                <Text size="xs">{t("settings.account.same", "The same e-mail and password as in the MTN-reg portal.")}</Text>
                <div>
                  <Button type="submit" size="sm" loading={opptatt}>
                    {t("settings.account.login", "Log in with MTN-reg")}
                  </Button>
                </div>
              </Stack>
            </form>
          )}
        </Stack>
      </Paper>
    </div>
  );
}
