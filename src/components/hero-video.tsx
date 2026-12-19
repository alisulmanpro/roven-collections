"use client";

import { useEffect, useRef, useState } from "react";

/** Put the 5 second video files in public/video with these names. Nothing else needs to change. */
const FILES = {
  poster: "/video/hero-poster.jpg",
  desktop: { webm: "/video/hero.webm", mp4: "/video/hero.mp4" },
  mobile: { webm: "/video/hero-mobile.webm", mp4: "/video/hero-mobile.mp4" },
};

type Conn = { saveData?: boolean; effectiveType?: string };

/**
 * Background video for the hero. The poster photo shows at once, so the page never waits for the video.
 * The video starts only after the page has loaded, never on Data Saver, a 2G line or when the visitor asked for less motion,
 * uses a smaller file on phones, and pauses while it is off screen.
 */
export function HeroVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const conn = (navigator as Navigator & { connection?: Conn }).connection;
    if (conn?.saveData || /^(slow-2g|2g)$/.test(conn?.effectiveType ?? "")) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const set = matchMedia("(max-width: 767px)").matches ? FILES.mobile : FILES.desktop;
    let triedMp4 = false;
    const onError = () => {
      if (triedMp4) return;
      triedMp4 = true;
      v.src = set.mp4;
    };
    v.addEventListener("error", onError);

    let io: IntersectionObserver | undefined;
    const start = () => {
      v.src = v.canPlayType('video/webm; codecs="vp9"') ? set.webm : set.mp4;
      io = new IntersectionObserver(([e]) => { if (e?.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { threshold: 0.2 });
      io.observe(v);
    };
    let timer: ReturnType<typeof setTimeout> | undefined;
    const afterLoad = () => { timer = setTimeout(start, 400); };
    if (document.readyState === "complete") afterLoad();
    else addEventListener("load", afterLoad, { once: true });

    return () => {
      clearTimeout(timer);
      removeEventListener("load", afterLoad);
      v.removeEventListener("error", onError);
      io?.disconnect();
    };
  }, []);

  return (
    <>
      <div aria-hidden="true" className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${FILES.poster})` }} />
      <video
        ref={ref}
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
        tabIndex={-1}
        onPlaying={() => setPlaying(true)}
        className={`absolute inset-0 size-full object-cover transition-opacity duration-1000 ${playing ? "opacity-100" : "opacity-0"}`}
      />
    </>
  );
}
