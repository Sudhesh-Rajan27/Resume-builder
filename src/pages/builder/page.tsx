import { t } from "@lingui/macro";
import { useCallback, useEffect } from "react";
import { Helmet } from "react-helmet-async";

import { demoResume } from "@/demo/resume";
import { useBuilderStore } from "@/stores/builder";
import { useResumeStore } from "@/stores/resume";

export const BuilderPage = () => {
  const frameRef = useBuilderStore((state) => state.frame.ref);
  const setFrameRef = useBuilderStore((state) => state.frame.setRef);

  const resume = useResumeStore((state) => state.resume);
  const title = useResumeStore((state) => state.resume.title);

  // Standalone mode: initialize a demo resume (no auth/backend required)
  useEffect(() => {
    const current = useResumeStore.getState().resume;
    if (!current.id) {
      useResumeStore.setState({ resume: demoResume });
      useResumeStore.temporal.getState().clear();
    }
  }, []);

  const syncResumeToArtboard = useCallback(() => {
    setTimeout(() => {
      if (!frameRef?.contentWindow) return;
      const message = { type: "SET_RESUME", payload: resume.data };
      frameRef.contentWindow.postMessage(message, "*");
    }, 0);
  }, [frameRef?.contentWindow, resume.data]);

  // Send resume data to iframe on initial load
  useEffect(() => {
    if (!frameRef) return;

    frameRef.addEventListener("load", syncResumeToArtboard);

    return () => {
      frameRef.removeEventListener("load", syncResumeToArtboard);
    };
  }, [frameRef]);

  // Persistently check if iframe has loaded using setInterval
  useEffect(() => {
    const interval = setInterval(() => {
      if (frameRef?.contentWindow?.document.readyState === "complete") {
        syncResumeToArtboard();
        clearInterval(interval);
      }
    }, 100);

    return () => {
      clearInterval(interval);
    };
  }, [frameRef]);

  // Send resume data to iframe on change of resume data
  useEffect(syncResumeToArtboard, [resume.data]);

  return (
    <>
      <Helmet>
        <title>{`${title} - ${t`Reactive Resume`}`}</title>
      </Helmet>

      <iframe
        ref={setFrameRef}
        title={resume.id}
        src="/artboard/builder"
        className="mt-16 w-full bg-transparent"
        style={{ height: `calc(100vh - 64px)`, backgroundColor: "transparent" }}
      />
    </>
  );
};
