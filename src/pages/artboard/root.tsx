import { t } from "@lingui/macro";
import { isLocalFont } from "@/vendor/utils";
import { useEffect, useMemo } from "react";
import { Helmet } from "react-helmet-async";
import { Outlet } from "react-router";
import webfontloader from "webfontloader";

import { useArtboardStore } from "./store";

const tryParseLocalStorageResume = (): unknown | null => {
  try {
    // In this repoâ€™s standalone builder, resume data is persisted under this key
    const raw = window.localStorage.getItem("rr:demo-resume");
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { data?: unknown } | unknown;
    // prefer stored ResumeDto.data if available
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (parsed as any)?.data ?? parsed;
  } catch {
    return null;
  }
};

export const ArtboardRoot = () => {
  const resume = useArtboardStore((state) => state.resume);
  const setResume = useArtboardStore((state) => state.setResume);

  // Make the artboard document background transparent so only the resume sheet is visible.
  // (This runs inside the iframe at /artboard/* and should not affect the parent app.)
  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;

    const prevHtmlBg = html.style.background;
    const prevBodyBg = body.style.background;
    const prevBodyBgColor = body.style.backgroundColor;

    html.style.background = "transparent";
    body.style.background = "transparent";
    body.style.backgroundColor = "transparent";

    return () => {
      html.style.background = prevHtmlBg;
      body.style.background = prevBodyBg;
      body.style.backgroundColor = prevBodyBgColor;
    };
  }, []);

  // Receive resume data from the builder iframe postMessage bridge.
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.data?.type === "SET_RESUME") setResume(event.data.payload);
    };

    window.addEventListener("message", handleMessage, false);

    return () => {
      window.removeEventListener("message", handleMessage, false);
    };
  }, []);

  // Fallback: load from localStorage if available (helps when the iframe is opened directly).
  useEffect(() => {
    if (resume) return;
    const stored = tryParseLocalStorageResume();
    if (stored) setResume(stored as never);
  }, [resume]);

  const name = resume?.basics.name ?? t`Reactive Resume`;
  const metadata = resume?.metadata;

  const fontString = useMemo(() => {
    if (!metadata) return null;
    const family = metadata.typography.font.family;
    const variants = metadata.typography.font.variants.join(",");
    const subset = metadata.typography.font.subset;
    return `${family}:${variants}:${subset}`;
  }, [metadata?.typography.font]);

  // Load fonts then notify (optional) that the page is ready.
  useEffect(() => {
    if (!metadata || !fontString) return;

    const family = metadata.typography.font.family;
    if (isLocalFont(family)) {
      let frame = 0;
      frame = requestAnimationFrame(() => {
        const width = window.document.body.offsetWidth;
        const height = window.document.body.offsetHeight;
        window.postMessage({ type: "PAGE_LOADED", payload: { width, height } }, "*");
      });
      return () => {
        cancelAnimationFrame(frame);
      };
    }

    webfontloader.load({
      google: { families: [fontString] },
      active: () => {
        const width = window.document.body.offsetWidth;
        const height = window.document.body.offsetHeight;
        window.postMessage({ type: "PAGE_LOADED", payload: { width, height } }, "*");
      },
    });
  }, [metadata, fontString]);

  // CSS variables used by templates.
  useEffect(() => {
    if (!metadata) return;

    document.documentElement.style.setProperty("font-size", `${metadata.typography.font.size}px`);
    document.documentElement.style.setProperty("line-height", `${metadata.typography.lineHeight}`);

    document.documentElement.style.setProperty("--margin", `${metadata.page.margin}px`);
    document.documentElement.style.setProperty("--font-size", `${metadata.typography.font.size}px`);
    document.documentElement.style.setProperty("--line-height", `${metadata.typography.lineHeight}`);

    document.documentElement.style.setProperty("--color-foreground", metadata.theme.text);
    document.documentElement.style.setProperty("--color-primary", metadata.theme.primary);
    document.documentElement.style.setProperty("--color-background", metadata.theme.background);
  }, [metadata]);

  // Typography Options
  useEffect(() => {
    if (!metadata) return;
    const elements = [
      ...(document.querySelectorAll(`[data-page]`) as unknown as Iterable<Element>),
    ];
    for (const el of elements) {
      el.classList.toggle("hide-icons", metadata.typography.hideIcons);
      el.classList.toggle("underline-links", metadata.typography.underlineLinks);
    }
  }, [metadata]);

  if (!resume) return null;

  return (
    <>
      <Helmet>
        <title>{`${name} | ${t`Reactive Resume`}`}</title>
        {metadata?.css.visible && (
          <style id="custom-css" lang="css">
            {metadata.css.value}
          </style>
        )}
      </Helmet>

      <Outlet />
    </>
  );
};


