// EN: Large picture or clip with thumbnails. A full clip only loads after it is chosen.
// VI: Ảnh hoặc clip lớn kèm ảnh nhỏ. Clip đầy đủ chỉ tải sau khi được chọn.
"use client";
import Image from "next/image";
import { Play, ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import { useRef, useState } from "react";
import type { Product } from "@/lib/api";
import type { Media } from "@/lib/showcase";
import { Art } from "./art";

export function Gallery({
  product,
  media,
}: {
  product: Product;
  media: Media[];
}) {
  const [index, setIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [broken, setBroken] = useState(false);
  const [started, setStarted] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const thumbs = useRef<HTMLUListElement>(null);
  const player = useRef<HTMLVideoElement>(null);
  const items: Media[] =
    media.length || !product.image_path
      ? media
      : [
          {
            kind: "image",
            title: `Màn hình ${product.name}`,
            src: product.image_path,
          },
        ];
  const current = items[index];
  if (!current) return <Art id={product.id} className="stage" />;
  function choose(i: number) {
    const next = (i + items.length) % items.length;
    setIndex(next);
    const list = thumbs.current;
    const thumb = list?.children[next] as HTMLElement | undefined;
    if (list && thumb && list.scrollWidth > list.clientWidth) {
      list.scrollLeft +=
        thumb.getBoundingClientRect().left -
        list.getBoundingClientRect().left -
        (list.clientWidth - thumb.clientWidth) / 2;
    }
    setBroken(false);
    setStarted(true);
  }
  function open() {
    player.current?.pause();
    setExpanded(true);
    dialog.current?.showModal();
  }
  const navigation = items.length > 1 && (
    <div className="flex items-center gap-2 text-sm">
      <button
        type="button"
        aria-label="Mục trước"
        onClick={() => choose(index - 1)}
      >
        <ChevronLeft size={19} />
      </button>
      <span>
        {index + 1} / {items.length}
      </span>
      <button
        type="button"
        aria-label="Mục tiếp theo"
        onClick={() => choose(index + 1)}
      >
        <ChevronRight size={19} />
      </button>
    </div>
  );
  const visual = broken ? (
    <p className="grid h-full place-items-center p-4 text-center text-white">
      Chưa tải được nội dung này.
    </p>
  ) : current.kind === "image" ? (
    <Image
      key={current.src}
      src={current.src}
      fill
      sizes={expanded ? "100vw" : "(max-width:900px) 92vw, 680px"}
      loading="eager"
      alt={current.title}
      onError={() => setBroken(true)}
    />
  ) : (
    <video
      ref={player}
      key={current.src}
      src={started || expanded ? current.src : undefined}
      poster={current.poster}
      controls={started || expanded}
      muted
      playsInline
      autoPlay={started || expanded}
      aria-label={current.title}
      onError={() => setBroken(true)}
    />
  );
  return (
    <div className="gallery">
      <figure>
        <div className="stage">
          {!expanded && visual}
          {!broken && (
            <button
              className="zoom-gallery"
              aria-label="Phóng to"
              onClick={open}
            >
              <Maximize2 size={17} />
            </button>
          )}
          {current.kind === "video" && !started && !expanded && !broken && (
            <button
              className="start-gallery"
              aria-label="Phát video"
              onClick={() => setStarted(true)}
            >
              <Play size={22} />
            </button>
          )}
        </div>
        <dialog
          ref={dialog}
          className="lightbox"
          aria-label="Bộ sưu tập"
          onClose={() => {
            setStarted(false);
            setExpanded(false);
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) dialog.current?.close();
          }}
          onKeyDown={(e) => {
            if (e.target instanceof HTMLVideoElement) return;
            if (e.key === "ArrowLeft") choose(index - 1);
            if (e.key === "ArrowRight") choose(index + 1);
          }}
        >
          <header className="flex items-center justify-between gap-3 px-3">
            <strong className="truncate">{current.title}</strong>
            {navigation}
            <button aria-label="Đóng" onClick={() => dialog.current?.close()}>
              <X size={20} />
            </button>
          </header>
          <div className="stage">{expanded && visual}</div>
        </dialog>
        <div className="gallery-bar">{navigation}</div>
        <figcaption aria-live="polite">
          {current.title}
          {current.kind === "video" &&
            `. ${current.note} ${current.simulated ? "Video mô phỏng." : "Thao tác thực tế."}`}
        </figcaption>
      </figure>
      {items.length > 1 && (
        <ul ref={thumbs} className="thumbs">
          {items.map((item, i) => (
            <li key={i + "-" + item.src}>
              <button aria-pressed={i === index} onClick={() => choose(i)}>
                <span className="thumb">
                  <Image
                    src={item.kind === "video" ? item.poster : item.src}
                    alt=""
                    fill
                    sizes="170px"
                  />
                  {item.kind === "video" && <Play size={18} />}
                </span>
                {item.title}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
