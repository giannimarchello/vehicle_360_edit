import { RefObject, useCallback, useEffect, useState } from "react";

type FullscreenElement = HTMLElement & {
  webkitRequestFullscreen?: () => Promise<void> | void;
  mozRequestFullScreen?: () => Promise<void> | void;
  msRequestFullscreen?: () => Promise<void> | void;
};

type FullscreenDocument = Document & {
  webkitFullscreenElement?: Element | null;
  mozFullScreenElement?: Element | null;
  msFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
  mozCancelFullScreen?: () => Promise<void> | void;
  msExitFullscreen?: () => Promise<void> | void;
};

const FULLSCREEN_CHANGE_EVENTS = [
  "fullscreenchange",
  "webkitfullscreenchange",
  "mozfullscreenchange",
  "MSFullscreenChange",
] as const;

function getFullscreenElement(): Element | null {
  const doc = document as FullscreenDocument;

  return (
    doc.fullscreenElement ??
    doc.webkitFullscreenElement ??
    doc.mozFullScreenElement ??
    doc.msFullscreenElement ??
    null
  );
}

/**
 * L'etat est derive de l'API navigateur, pas d'un `useState` local pilote par
 * nos handlers : sortir du plein ecran par la touche Echap ou le chrome du
 * navigateur ne passe pas par eux, et laissait sinon l'icone desynchronisee.
 */
export default function useFullSize({
  panoRef,
}: {
  panoRef: RefObject<HTMLDivElement | null>;
}) {
  const [isFullscreen, setIsFullscreen] = useState(
    () => getFullscreenElement() !== null
  );

  useEffect(() => {
    const syncFullscreenState = () =>
      setIsFullscreen(getFullscreenElement() !== null);

    syncFullscreenState();

    FULLSCREEN_CHANGE_EVENTS.forEach((eventName) =>
      document.addEventListener(eventName, syncFullscreenState)
    );

    return () => {
      FULLSCREEN_CHANGE_EVENTS.forEach((eventName) =>
        document.removeEventListener(eventName, syncFullscreenState)
      );
    };
  }, []);

  const fullSizeAction = useCallback(() => {
    const target = panoRef.current as FullscreenElement | null;
    if (!target) return;

    if (target.requestFullscreen) {
      target.requestFullscreen();
    } else if (target.webkitRequestFullscreen) {
      target.webkitRequestFullscreen();
    } else if (target.mozRequestFullScreen) {
      target.mozRequestFullScreen();
    } else if (target.msRequestFullscreen) {
      target.msRequestFullscreen();
    }
  }, [panoRef]);

  const fullSizeActionExit = useCallback(() => {
    const doc = document as FullscreenDocument;

    if (doc.exitFullscreen) {
      doc.exitFullscreen();
    } else if (doc.mozCancelFullScreen) {
      doc.mozCancelFullScreen();
    } else if (doc.webkitExitFullscreen) {
      doc.webkitExitFullscreen();
    } else if (doc.msExitFullscreen) {
      doc.msExitFullscreen();
    }
  }, []);

  const toggleFullSize = useCallback(() => {
    if (getFullscreenElement()) {
      fullSizeActionExit();
    } else {
      fullSizeAction();
    }
  }, [fullSizeAction, fullSizeActionExit]);

  return {
    isFullscreen,
    fullSizeAction,
    fullSizeActionExit,
    toggleFullSize,
  };
}
