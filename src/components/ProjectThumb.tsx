import type { Mission } from "../constants/missions";
import LoopVideo from "./LoopVideo";
import { fill, useContent } from "../i18n";

/**
 * Three looping phone clips, staggered, for projects that have AR/video footage.
 * `video=false` swaps every clip for its still poster: no fetch, no autoplay, no looping decode.
 * Used for the one instance of this card that sits above the fold, in the hero — there, "near the
 * viewport" (LoopVideo's own lazy-load trigger) is true from the first paint, so without this the
 * three clips would download and autoplay immediately instead of only once scrolled near.
 */
function ClipCollage({ mission, className, video = true }: { mission: Mission; className: string; video?: boolean }) {
  const t = useContent();
  const clips = mission.cover ?? [];
  return (
    <div
      className={`relative flex items-center justify-center gap-[3%] overflow-hidden bg-gradient-to-br from-[#2a1238] via-[#140a1f] to-[#07060b] ${className}`}
      role="img"
      aria-label={fill(t.project.thumb.previews, { title: mission.title })}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{ background: "radial-gradient(ellipse at 50% 60%, rgba(217,70,239,0.28), transparent 62%)" }}
        aria-hidden
      />
      {clips.map((clip, i) => {
        const center = i === Math.floor(clips.length / 2);
        return (
          <div
            key={clip.video}
            className={[
              "relative aspect-[540/962] shrink-0 overflow-hidden rounded-[10%/5.6%] border border-fuchsia-300/40 bg-black shadow-[0_8px_30px_rgba(0,0,0,0.5)]",
              center ? "h-[88%] z-10 shadow-[0_0_40px_rgba(217,70,239,0.35)]" : "h-[72%] opacity-90",
            ].join(" ")}
          >
            {video ? (
              <LoopVideo src={clip.video} poster={clip.poster} className="h-full w-full object-cover" />
            ) : (
              <img src={clip.poster} alt="" loading="lazy" className="h-full w-full object-cover" />
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function ProjectThumb({
  mission,
  className = "",
  video = true,
}: {
  mission: Mission;
  className?: string;
  /** false renders the cover's still posters instead of its looping clips; see ClipCollage above */
  video?: boolean;
}) {
  const t = useContent();
  if (mission.cover?.length) return <ClipCollage mission={mission} className={className} video={video} />;
  if (mission.image) {
    const contain = mission.imageFit === "contain";
    return (
      <div className={`overflow-hidden bg-gradient-to-br from-[#1a0f24] to-[#07060b] ${className}`}>
        <img
          src={mission.image}
          alt={fill(t.project.thumb.screenshot, { title: mission.title })}
          loading="lazy"
          className={`h-full w-full ${contain ? "object-contain p-4" : "object-cover object-top"}`}
        />
      </div>
    );
  }
  // No footage or screenshot yet: a calm neutral panel instead of illustration clutter
  return (
    <div
      role="img"
      aria-label={fill(t.project.thumb.soon, { title: mission.title })}
      className={`bg-gradient-to-br from-[#1a0f24] to-[#07060b] ${className}`}
    />
  );
}
