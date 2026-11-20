"use client";

import { useRef, useState } from "react";

export type ReferenceVideo = {
  slug: string;
  name: string;
  sector: string;
  location: string;
  src: string;
  poster?: string;
};

export type ReferenceVideoStrings = {
  /** "Watch {name} reference video" */
  watchAria: string;
  dialogTitle: string;
  close: string;
};

/** Three customer clips as posters; a poster opens its video in a dialog.
 *  Nothing is fetched from the media host until a visitor asks for it. */
export function ReferenceVideos({
  videos,
  strings,
}: {
  videos: ReferenceVideo[];
  strings: ReferenceVideoStrings;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState<ReferenceVideo | null>(null);

  return (
    <>
      <div className="c-references">
        {videos.map((video) => (
          <article key={video.slug} className="c-reference">
            <button
              type="button"
              className="c-video-poster"
              aria-label={strings.watchAria.replace("{name}", video.name)}
              onClick={() => {
                setPlaying(video);
                const player = videoRef.current;
                if (player) {
                  player.poster = video.poster ?? "";
                  player.src = video.src;
                }
                dialogRef.current?.showModal();
                player?.play().catch(() => {});
              }}
            >
              {/* A plain img: these are small posters on the media host,
                  fetched lazily, and the optimiser would add a hop for each. */}
              {video.poster && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={video.poster} loading="lazy" alt="" width={360} height={202} />
              )}
              <span className="c-play" aria-hidden="true">
                ▶
              </span>
            </button>
            <div className="c-reference-copy">
              <span className="c-eyebrow">{video.sector}</span>
              <h3>{video.name}</h3>
              <p>{video.location}</p>
            </div>
          </article>
        ))}
      </div>

      <dialog
        ref={dialogRef}
        className="c-dialog"
        aria-labelledby="clip-title"
        onClose={() => {
          const player = videoRef.current;
          if (!player) return;
          player.pause();
          player.removeAttribute("src");
          player.load();
        }}
      >
        <div className="c-dialog-header">
          <h3 id="clip-title">{playing?.name ?? strings.dialogTitle}</h3>
          <form method="dialog">
            <button aria-label={strings.close} autoFocus>
              ×
            </button>
          </form>
        </div>
        <video ref={videoRef} controls playsInline preload="none" />
      </dialog>
    </>
  );
}
