import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangle, CheckCircle2, Loader2, MailX } from "lucide-react";
import Brand from "@/components/Brand";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/unsubscribe")({
  head: () => ({ meta: [{ title: "Cancelar inscrição — Studdy" }] }),
  component: UnsubscribePage,
});

function inEditorPreview() {
  if (typeof window === "undefined") return false;
  return window.self !== window.top || /^preview(-sandbox)?--/.test(window.location.hostname);
}

function UnsubscribePage() {
  const [status, setStatus] = useState("loading");
  const [preview, setPreview] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    const token = new URLSearchParams(window.location.hash.slice(1)).get("token");

    if (!token) {
      if (inEditorPreview()) {
        setPreview(true);
        setStatus("done");
      } else {
        setStatus("invalid");
      }
      return () => {
        active = false;
      };
    }

    fetch("/api/app-emails/unsubscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    })
      .then((response) => {
        if (!active) return;
        if (response.ok) setStatus("done");
        else setStatus(response.status === 400 ? "invalid" : "error");
      })
      .catch(() => {
        if (active) setStatus("error");
      });

    return () => {
      active = false;
    };
  }, [attempt]);

  const retry = () => {
    setStatus("loading");
    setAttempt((value) => value + 1);
  };

  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-background px-5 py-12">
      <Brand />
      <div className="mt-8 w-full max-w-md rounded-3xl border border-border bg-card p-7 text-center shadow-sm sm:p-9">
        {status === "loading" ? (
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="h-7 w-7 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">Atualizando suas preferências de e-mail…</p>
          </div>
        ) : null}

        {status === "done" ? (
          <div className="flex flex-col items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-marker-green/15">
              <CheckCircle2 className="h-6 w-6 text-marker-green" />
            </span>
            <h1 className="font-display text-3xl font-semibold leading-tight text-ink">Inscrição cancelada</h1>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Você não vai receber mais e-mails de marketing. E-mails transacionais, como recibos e redefinição de
              senha, continuam chegando.
            </p>
            {preview ? (
              <span className="mt-1 rounded-full bg-secondary px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                Prévia
              </span>
            ) : null}
          </div>
        ) : null}

        {status === "invalid" ? (
          <div className="flex flex-col items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
              <MailX className="h-6 w-6 text-destructive" />
            </span>
            <h1 className="font-display text-3xl font-semibold leading-tight text-ink">Este link não é válido</h1>
            <p className="text-sm leading-relaxed text-muted-foreground">
              O link de cancelamento está incompleto ou expirou. Abra o link de um e-mail recente ou fale com a gente
              que resolvemos.
            </p>
          </div>
        ) : null}

        {status === "error" ? (
          <div className="flex flex-col items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-marker-pink/15">
              <AlertTriangle className="h-6 w-6 text-marker-pink" />
            </span>
            <h1 className="font-display text-3xl font-semibold leading-tight text-ink">Algo deu errado</h1>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Não conseguimos atualizar suas preferências agora. Tente de novo.
            </p>
            <Button className="mt-2 rounded-full" onClick={retry}>
              Tentar de novo
            </Button>
          </div>
        ) : null}
      </div>
    </div>
  );
}