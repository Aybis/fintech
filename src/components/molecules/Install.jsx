import { useEffect, useState } from "react";
import { useRegisterSW } from "virtual:pwa-register/react";
import { Download, WifiOff } from "lucide-react";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export function Install() {
  const [prompt, remember] = useState(null),
    [online, setOnline] = useState(navigator.onLine),
    [installed, mark] = useState(
      matchMedia("(display-mode: standalone)").matches ||
        !!navigator.standalone,
    );
  const {
    needRefresh: [update],
    offlineReady: [ready],
    updateServiceWorker,
  } = useRegisterSW();
  useEffect(() => {
    const capture = (e) => {
        e.preventDefault();
        remember(e);
      },
      done = () => {
        mark(true);
        remember(null);
      },
      check = () => setOnline(navigator.onLine);
    const events = {
      beforeinstallprompt: capture,
      appinstalled: done,
      online: check,
      offline: check,
    };
    for (const [key, fn] of Object.entries(events))
      window.addEventListener(key, fn);
    return () => {
      for (const [key, fn] of Object.entries(events))
        window.removeEventListener(key, fn);
    };
  }, []);
  async function install() {
    const event = prompt;
    remember(null);
    await event.prompt();
    const choice = await event.userChoice;
    if (choice.outcome === "accepted") mark(true);
  }
  return (
    <>
      {!online && (
        <span title="Offline">
          <WifiOff />
        </span>
      )}
      {update ? (
        <Button
          className="rounded-full px-3"
          onClick={() => updateServiceWorker(true)}
        >
          Update Maya
        </Button>
      ) : (
        !installed && (
          <Dialog>
            <DialogTrigger asChild>
              <button
                className="circle"
                aria-label="Install Maya"
                title="Install Maya"
              >
                <Download />
              </button>
            </DialogTrigger>
            <DialogContent className="max-w-[min(92vw,420px)] rounded-3xl p-7 text-foreground">
              <DialogTitle>Install Maya</DialogTitle>
              <DialogDescription>
                {ready || navigator.serviceWorker?.controller
                  ? "Maya is available offline on this device."
                  : "Load the app online once to prepare it for offline use."}
              </DialogDescription>
              {prompt ? (
                <Button className="rounded-full py-5" onClick={install}>
                  Install app
                </Button>
              ) : (
                <div className="space-y-3 text-sm leading-relaxed">
                  <div>
                    <strong>iPhone or iPad</strong>
                    <br />
                    Open this page in Safari. Tap Share, then Add to Home
                    Screen.
                  </div>
                  <div>
                    <strong>Android or desktop</strong>
                    <br />
                    In Chrome or Edge, choose Install app or Add to Home Screen
                    from the browser menu. If this option is missing, open the
                    link in a supported browser over HTTPS or localhost.
                  </div>
                </div>
              )}
            </DialogContent>
          </Dialog>
        )
      )}
    </>
  );
}
