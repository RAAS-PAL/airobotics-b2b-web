"use client";

import { useRef, useState } from "react";
import { CloseIcon, PlayIcon } from "@/components/icons";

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
  /** shown in the player when the clip cannot be fetched */
  error: string;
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
  const [failed, setFailed] = useState(false);

  return (
    <>
      <div className="c-references">
        {videos.map((video) => (
          <article key={video.slug} className="c-reference">
            <button
              type="button"
              className="c-video-poster press-card"
              aria-label={strings.watchAria.replace("{name}", video.name)}
              onClick={(event) => {
                const dialog = dialogRef.current;
                const player = videoRef.current;
                if (!dialog || !player) return;
                setPlaying(video);
                setFailed(false);
                player.poster = video.poster ?? "";
                player.src = video.src;
                dialog.showModal();
                // The player grows out of the poster that was pressed: its
                // centre, measured from the centred dialog's own corner.
                const poster = event.currentTarget.getBoundingClientRect();
                const left = (window.innerWidth - dialog.offsetWidth) / 2;
                const top = (window.innerHeight - dialog.offsetHeight) / 2;
                dialog.style.setProperty("--from-x", `${poster.left + poster.width / 2 - left}px`);
                dialog.style.setProperty("--from-y", `${poster.top + poster.height / 2 - top}px`);
                player.play().catch(() => {});
              }}
            >
              {/* A plain img: these are small posters on the media host,
                  fetched lazily, and the optimiser would add a hop for each. */}
              {video.poster && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={video.poster} loading="lazy" alt="" width={360} height={202} />
              )}
              <span className="c-play">
                <PlayIcon size={18} />
              </span>
            </button>
            <div className="c-reference-copy">
              <h3>{video.name}</h3>
              <p>
                {video.sector} · {video.location}
              </p>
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
            <button className="press" aria-label={strings.close} autoFocus>
              <CloseIcon />
            </button>
          </form>
        </div>
{/* The clips come from a media host: on a bad connection the player
            would otherwise sit there black. Only while open: closing unloads
            the clip, which must not read as a failure. */}
        {failed && (
          <p className="c-dialog-error" role="alert">
            {strings.error}
          </p>
        )}
        <video
          ref={videoRef}
          hidden={failed}
          controls
          playsInline
          preload="none"
          onError={() => {
            if (dialogRef.current?.open) setFailed(true);
          }}
        />
      </dialog>
    </>
  );
}
