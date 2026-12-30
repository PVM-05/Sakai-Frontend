"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Pause, Play, X } from "lucide-react";
import Link from "next/link";
import "./review.css";

const clips = [
  {
    id: "ocr",
    name: "Đọc chữ từ video",
    note: "Khoanh vùng dòng chữ và nhận diện từng ký tự.",
  },
  {
    id: "sub",
    name: "Dịch phụ đề",
    note: "Đổi lời thoại tiếng Trung sang tiếng Việt và nhấn từng từ.",
  },
  {
    id: "audio",
    name: "Tách âm thanh",
    note: "Tách giọng nói và nhạc nền thành hai đường âm thanh.",
  },
];
export function Review() {
  const stage = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(true);
  const [manual, setManual] = useState<boolean | null>(null);
  const [selected, select] = useState<(typeof clips)[number] | null>(null);
  const enabled = manual ?? !reduced;
  const playing = visible && enabled && !selected;
  useEffect(() => {
    const node = stage.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    function sync() {
      setReduced(motion.matches);
      setManual(null);
    }
    sync();
    let inView = false;
    function update() {
      setVisible(inView && !document.hidden);
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.intersectionRatio >= 0.15;
        update();
      },
      { threshold: 0.15 },
    );
    observer.observe(node);
    document.addEventListener("visibilitychange", update);
    motion.addEventListener("change", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
      motion.removeEventListener("change", sync);
    };
  }, []);
  useEffect(() => {
    let active = true;
    stage.current?.querySelectorAll("video").forEach((v) => {
      if (!playing) {
        v.pause();
        return;
      }
      if (!v.src) v.src = v.dataset.src!;
      v.play().catch(() => {
        if (active) setManual(false);
      });
    });
    return () => {
      active = false;
    };
  }, [playing]);
  function open(clip: (typeof clips)[number]) {
    select(clip);
    dialog.current?.showModal();
  }
  return (
    <section id="video" className="review">
      <div className="review-copy">
        <p className="eyebrow">Sakai Studio</p>
        <h2>
          Việt hóa video
          <br />
          <em>qua từng bước</em>
        </h2>
        <p>
          Chọn một đoạn để xem cách xử lý chữ, phụ đề và âm thanh. Mỗi video mô
          phỏng dài 8 giây, không có tiếng.
        </p>
        <div className="review-list">
          {clips.map((clip, i) => (
            <button key={clip.id} onClick={() => open(clip)}>
              <span>0{i + 1}</span>
              {clip.name}
              <Play size={16} />
            </button>
          ))}
        </div>
        <Link
          className="button button-primary gap-3"
          href="/san-pham/sakai-studio"
        >
          Xem Sakai Studio <ArrowUpRight size={17} />
        </Link>
      </div>
      <div className="showcase">
        <div
          ref={stage}
          className="reels"
          data-running={playing && !reduced}
          onPointerMove={(e) => {
            if (e.pointerType !== "mouse" || reduced || !playing) return;
            const box = e.currentTarget.getBoundingClientRect();
            e.currentTarget.style.setProperty(
              "--dx",
              ((e.clientX - box.left) / box.width - 0.5) * 24 + "px",
            );
            e.currentTarget.style.setProperty(
              "--dy",
              ((e.clientY - box.top) / box.height - 0.5) * 18 + "px",
            );
          }}
          onPointerLeave={(e) => {
            e.currentTarget.style.removeProperty("--dx");
            e.currentTarget.style.removeProperty("--dy");
          }}
        >
          {clips.map((clip) => (
            <button
              className={"reel " + clip.id}
              key={clip.id}
              aria-label={"Phóng to " + clip.name}
              onClick={() => open(clip)}
            >
              <video
                aria-hidden="true"
                muted
                loop
                playsInline
                preload="none"
                poster={"/review/" + clip.id + ".jpg"}
                data-src={"/review/" + clip.id + "-small.mp4"}
              />
              <span>
                <Play size={18} fill="currentColor" />
              </span>
            </button>
          ))}
          <span className="chip first">Nhận diện chữ</span>
          <span className="chip second">Phụ đề động</span>
          <span className="chip third">Giọng nói</span>
        </div>
        <button className="motion-toggle" onClick={() => setManual(!enabled)}>
          {enabled ? <Pause size={15} /> : <Play size={15} />}
          {enabled ? "Tạm dừng" : "Phát video"}
        </button>
      </div>
      <dialog
        ref={dialog}
        aria-label={selected?.name}
        onClose={() => select(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
      >
        {selected && (
          <article>
            <div className="flex items-center justify-between pl-4">
              <strong>{selected.name}</strong>
              <button
                aria-label="Đóng video"
                onClick={() => dialog.current?.close()}
              >
                <X size={20} />
              </button>
            </div>
            <video
              src={"/review/" + selected.id + ".mp4"}
              controls
              autoPlay
              muted
              playsInline
              poster={"/review/" + selected.id + ".jpg"}
            />
            <p>{selected.note}</p>
          </article>
        )}
      </dialog>
    </section>
  );
}
