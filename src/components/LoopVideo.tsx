import { useEffect, useRef, useState } from "react";

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** A silent looping clip that only downloads near the screen and only plays while visible. */
export default function LoopVideo({ src, poster, className = "" }: { src: string; poster: string; className?: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  const [inView, setInView] = useState(false);
  const [reduce] = useState(prefersReducedMotion);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    // No rootMargin: a clip only starts downloading once it actually intersects the viewport, not
    // 300px ahead of it. That head start used to cost nothing when these cards sat well below the
    // fold; now that the hero and work section are shorter, a card can land just past the fold at
    // load, and a 300px buffer reached straight past "below the fold" into "load it anyway".
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setNear(true);
        setInView(entry.intersectionRatio >= 0.4);
      },
      { threshold: [0, 0.4] }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !near) return;
    if (inView && !reduce) video.play().catch(() => {});
    else video.pause();
  }, [near, inView, reduce]);

  return (
    <video
      ref={videoRef}
      src={near && !reduce ? src : undefined}
      poster={near ? poster : undefined} // posters load with the video, so off-screen ones don't compete with the page
      muted
      loop
      playsInline
      preload="none"
      aria-hidden
      className={className}
    />
  );
}
