"use client";

import { useEffect, useRef, useState } from "react";
import type { LandingVideo } from "../../lib/landing";
import { track } from "../../lib/landing-actions";
import { rise } from "./bits";

const label = (video: LandingVideo) => video.name ?? "An Eduvert student";
const whose = (video: LandingVideo) => (video.name ? `${video.name.split(" ")[0]}'s` : "this");

function Poster({ video }: { video: LandingVideo }) {
  return (
    <picture className="lp-deck-poster">
      <source type="image/webp" srcSet={`/studyabroad/voices/${video.poster}.webp`} />
      <img src={`/studyabroad/voices/${video.poster}.jpg`} width={420} height={560} alt="" loading="lazy" decoding="async" />
    </picture>
  );
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
      <path d="M8 5.5v13l10.5-6.5L8 5.5Z" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
      <path d="M7.5 5.5h3v13h-3zM13.5 5.5h3v13h-3z" />
    </svg>
  );
}

/**
 * One student at a time: their poster at the front of a fanned deck, the line they say
 * in the video set large beside it, and the rest one tap away.
 *
 * The deck moves on by itself every few seconds. The timer is the fill animation on the
 * chosen thumbnail: when it ends, the next student comes forward, so pausing the
 * animation pauses the slideshow. It stops while a video plays (and carries on when the
 * video ends), while keyboard focus is in the section, while the section is off screen,
 * when the visitor presses pause, and entirely for anyone who asks for reduced motion.
 *
 * Videos play inside the front card. Nothing from YouTube loads until play is pressed.
 */
export function VideoVoices({ videos }: { videos: LandingVideo[] }) {
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const [focused, setFocused] = useState(false);
  const section = useRef<HTMLElement>(null);
  const stop = useRef<HTMLButtonElement>(null);
  const touch = useRef<number | null>(null);

  useEffect(() => {
    const node = section.current;
    if (!node || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.35 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // When a video reaches its end, hand the stage back to the slideshow. The player
  // reports its state by postMessage once it is told someone is listening.
  useEffect(() => {
    if (!playing) return;
    const onMessage = (event: MessageEvent) => {
      if (!/^https:\/\/www\.youtube(-nocookie)?\.com$/.test(event.origin) || typeof event.data !== "string") return;
      try {
        const data = JSON.parse(event.data) as { event?: string; info?: number | { playerState?: number } };
        const state = typeof data.info === "number" ? data.info : data.info?.playerState;
        if ((data.event === "onStateChange" || data.event === "infoDelivery") && state === 0) setPlaying(false);
      } catch {
        // Not a player message.
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [playing]);

  if (videos.length === 0) return null;
  const count = videos.length;
  const active = videos[current];
  const running = inView && !focused && !paused && !playing;

  function show(index: number) {
    setPlaying(false);
    setCurrent((index + count) % count);
  }

  function choose(index: number) {
    const next = (index + count) % count;
    if (next === current) return;
    show(next);
    track("lp_video_pick", { video: videos[next].id });
  }

  function play() {
    setPlaying(true);
    track("lp_video_play", { video: active.id });
    // The poster's button is replaced by the video, so keep focus on the stop control instead.
    requestAnimationFrame(() => stop.current?.focus({ preventScroll: true }));
  }

  /** Position in the deck relative to the front card: 0 front, 1 next, -1 previous, else tucked away. */
  function slot(index: number) {
    let offset = (index - current + count) % count;
    if (offset > count / 2) offset -= count;
    return Math.abs(offset) > 1 ? (offset > 0 ? 2 : -2) : offset;
  }

  return (
    <section
      ref={section}
      className="lp-sec lp-reels"
      aria-labelledby="lp-reels-title"
      data-reveal
      data-running={running}
      data-playing={playing}
      onFocus={(event) => setFocused((event.target as HTMLElement).matches(":focus-visible"))}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false);
      }}
    >
      <div className="lp-wrap lp-reels-grid">
        <div className="lp-reels-head">
          <h2 className="lp-h2 lp-rise" id="lp-reels-title" style={rise(1)}>
            Hear it from <span className="lp-accent">Eduvert students.</span>
          </h2>
          <p className="lp-intro lp-rise" style={rise(2)}>
            Real students, in their own words, on how Eduvert teaches and supports them. These videos are from our
            digital marketing course.
          </p>
        </div>

        <div
          className="lp-reels-stage lp-rise"
          style={rise(2)}
          onTouchStart={(event) => {
            touch.current = playing ? null : (event.touches[0]?.clientX ?? null);
          }}
          onTouchEnd={(event) => {
            const start = touch.current;
            touch.current = null;
            const end = event.changedTouches[0]?.clientX;
            if (start === null || end === undefined || Math.abs(end - start) < 48) return;
            choose(current + (end < start ? 1 : -1));
          }}
        >
          <div className="lp-deck">
            {videos.map((video, index) => {
              const position = slot(index);
              const front = position === 0;
              return (
                <div key={video.id} className="lp-deck-card" data-slot={position} aria-hidden={!front}>
                  <Poster video={video} />
                  {front && playing ? (
                    <>
                      <iframe
                        className="lp-deck-video"
                        data-tall={video.tall ? "true" : undefined}
                        src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0&playsinline=1&enablejsapi=1`}
                        onLoad={(event) =>
                          event.currentTarget.contentWindow?.postMessage(
                            JSON.stringify({ event: "listening", id: video.id, channel: "widget" }),
                            "https://www.youtube-nocookie.com",
                          )
                        }
                        title={`${label(video)}: ${video.course}`}
                        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                        allowFullScreen
                        referrerPolicy="strict-origin-when-cross-origin"
                      />
                    </>
                  ) : (
                    <button
                      type="button"
                      className="lp-deck-hit"
                      tabIndex={front ? 0 : -1}
                      aria-label={front ? `Play ${label(video)}'s video here, ${video.duration}` : `Show ${label(video)}`}
                      onClick={() => (front ? play() : choose(index))}
                    >
                      {front ? (
                        <>
                          <span className="lp-deck-time">{video.duration}</span>
                          <span className="lp-deck-play">
                            <PlayIcon />
                          </span>
                        </>
                      ) : null}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="lp-reels-say lp-rise" style={rise(3)}>
          <div className="lp-reels-quotes" aria-live={running ? "off" : "polite"}>
            {videos.map((video, index) => (
              <figure key={video.id} className={`lp-reels-quote${index === current ? " is-on" : ""}`} aria-hidden={index !== current}>
                <blockquote>
                  <p>{video.quote}</p>
                </blockquote>
                <figcaption>
                  <span className="lp-reels-name">{label(video)}</span>
                  <span className="lp-reels-course">{video.course}</span>
                </figcaption>
              </figure>
            ))}
          </div>
          {playing ? (
            <button ref={stop} type="button" className="lp-btn lp-btn-ghost lp-reels-watch" onClick={() => setPlaying(false)}>
              <PauseIcon /> Stop {whose(active)} video
            </button>
          ) : (
            <button type="button" className="lp-btn lp-reels-watch" onClick={play}>
              <PlayIcon /> Watch {whose(active)} video <span className="lp-reels-dur">{active.duration}</span>
            </button>
          )}
        </div>

        <div className="lp-reels-pick lp-rise" style={rise(4)}>
          <p className="lp-reels-count" aria-hidden="true">
            {String(current + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
          </p>
          <ul aria-label="Choose a student">
            {videos.map((video, index) => (
              <li key={video.id}>
                <button
                  type="button"
                  className="lp-reels-thumb"
                  aria-pressed={index === current}
                  aria-label={`${label(video)}, ${video.course}`}
                  onClick={() => choose(index)}
                >
                  <Poster video={video} />
                </button>
                {index === current ? (
                  <span className="lp-reels-track" aria-hidden="true">
                    <span key={current} className="lp-reels-timer" onAnimationEnd={() => show(current + 1)} />
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
          <div className="lp-reels-arrows">
            <button
              type="button"
              className="lp-round lp-reels-pause"
              onClick={() => setPaused((value) => !value)}
              aria-label={paused ? "Play the slideshow" : "Pause the slideshow"}
            >
              {paused ? <PlayIcon /> : <PauseIcon />}
            </button>
            <button type="button" className="lp-round lp-reels-step" onClick={() => choose(current - 1)} aria-label="Previous student">
              <span aria-hidden="true">←</span>
            </button>
            <button type="button" className="lp-round lp-reels-step" onClick={() => choose(current + 1)} aria-label="Next student">
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
