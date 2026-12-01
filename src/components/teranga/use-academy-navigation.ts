import { useEffect, useRef, useState } from "react";

/** Keep the existing course state; reveal content after React commits the selection. */
export function useAcademyNavigation() {
  const contentRef = useRef<HTMLElement>(null);
  const programmeRef = useRef<HTMLElement>(null);
  const [request, setRequest] = useState(0);

  useEffect(() => {
    if (request === 0 || !window.matchMedia("(max-width: 1023px)").matches) return;
    contentRef.current?.focus({ preventScroll: true });
    contentRef.current?.scrollIntoView({ block: "start", behavior: "instant" });
  }, [request]);

  function showContent() {
    setRequest((value) => value + 1);
  }

  function showProgramme() {
    programmeRef.current?.focus({ preventScroll: true });
    programmeRef.current?.scrollIntoView({ block: "start", behavior: "instant" });
  }

  return { contentRef, programmeRef, showContent, showProgramme };
}
