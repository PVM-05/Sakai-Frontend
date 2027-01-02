"use client";
import { useState } from "react";
import { ArrowUp, ArrowDown, ImagePlus, Video, Trash2 } from "lucide-react";
import type { Media, Showcase } from "@/lib/showcase";

function lines(value: string) {
  return [
    ...new Set(
      value
        .split("\n")
        .map((x) => x.trim())
        .filter(Boolean),
    ),
  ];
}
export function ShowcaseEditor({ initial }: { initial?: Showcase }) {
  const [features, setFeatures] = useState(initial?.features.join("\n") ?? "");
  const [needs, setNeeds] = useState(initial?.needs.join("\n") ?? "");
  const [guide, setGuide] = useState(initial?.guide ?? "");
  const [media, setMedia] = useState<Media[]>(initial?.media ?? []);
  function change(index: number, item: Media) {
    setMedia(media.map((v, i) => (i === index ? item : v)));
  }
  function move(index: number, offset: number) {
    const next = [...media];
    next.splice(index + offset, 0, ...next.splice(index, 1));
    setMedia(next);
  }
  const picture =
    "(/[a-zA-Z0-9_\\-][a-zA-Z0-9_.\\-]*)+\\.(webp|png|jpe?g|avif)";
  return (
    <fieldset className="min-w-0 space-y-4 border-y border-line py-5">
      <legend className="pr-3 font-semibold">Nội dung trang sản phẩm</legend>
      <input
        type="hidden"
        name="showcase"
        value={JSON.stringify({
          features: lines(features),
          needs: lines(needs),
          guide,
          media,
        })}
      />
      <p className="text-sm text-muted">
        Mỗi tính năng và yêu cầu viết một dòng, tối đa 12 dòng mỗi mục.
      </p>
      <label className="block">
        Tính năng chính
        <textarea
          className="field"
          rows={3}
          placeholder="Tạo phụ đề từ giọng nói"
          value={features}
          onChange={(e) => setFeatures(e.target.value)}
        />
      </label>
      <label className="block">
        Yêu cầu cài đặt
        <textarea
          className="field"
          rows={2}
          placeholder="Windows 10 hoặc 11, bản 64 bit"
          value={needs}
          onChange={(e) => setNeeds(e.target.value)}
        />
      </label>
      <label className="block">
        Hướng dẫn sử dụng công khai
        <textarea
          className="field"
          rows={3}
          maxLength={5000}
          value={guide}
          onChange={(e) => setGuide(e.target.value)}
          placeholder="Các bước bắt đầu sau khi tải…"
        />
      </label>
      <h3 className="font-semibold">Ảnh và video · {media.length}/8</h3>
      <p className="text-sm text-muted">
        Dùng tệp có sẵn trong thư mục public. Mục đầu tiên sẽ hiển thị trước. Để
        trống để dùng ảnh sản phẩm.
      </p>
      {media.map((m, i) => (
        <section
          key={i}
          className="space-y-3 rounded-xl border border-line bg-workspace p-3 text-sm"
        >
          <div className="flex items-center">
            <strong className="mr-auto">
              {i + 1}. {m.kind === "video" ? "Video" : "Ảnh"}
            </strong>
            <button
              type="button"
              className="button px-3"
              disabled={!i}
              aria-label={"Đưa lên " + (i + 1)}
              onClick={() => move(i, -1)}
            >
              <ArrowUp size={16} />
            </button>
            <button
              type="button"
              className="button mx-1 px-3"
              disabled={i === media.length - 1}
              aria-label={"Đưa xuống " + (i + 1)}
              onClick={() => move(i, 1)}
            >
              <ArrowDown size={16} />
            </button>
            <button
              type="button"
              className="button px-3 text-bad"
              aria-label={"Xóa mục " + (i + 1)}
              onClick={() => setMedia(media.filter((_, j) => j !== i))}
            >
              <Trash2 size={16} />
            </button>
          </div>
          <details open={!initial?.media[i] || undefined}>
            <summary className="break-words py-2 font-medium">
              {m.title || "Nhập thông tin"}
            </summary>
            <div className="space-y-3 pt-2">
              <label className="block">
                Tiêu đề
                <input
                  required
                  maxLength={100}
                  className="field"
                  value={m.title}
                  onChange={(e) => change(i, { ...m, title: e.target.value })}
                />
              </label>
              <label className="block">
                Đường dẫn {m.kind === "video" ? "video" : "ảnh"}
                <input
                  required
                  className="field"
                  maxLength={300}
                  value={m.src}
                  placeholder={
                    m.kind === "video" ? "/review/sub.mp4" : "/xoa-phu-de.webp"
                  }
                  pattern={
                    m.kind === "video"
                      ? "(/[a-zA-Z0-9_\\-][a-zA-Z0-9_.\\-]*)+\\.(mp4|webm)"
                      : picture
                  }
                  onChange={(e) => change(i, { ...m, src: e.target.value })}
                />
              </label>
              {m.kind === "video" && (
                <>
                  <label className="block">
                    Ảnh bìa video
                    <input
                      required
                      className="field"
                      maxLength={300}
                      value={m.poster}
                      pattern={picture}
                      placeholder="/review/sub.jpg"
                      onChange={(e) =>
                        change(i, { ...m, poster: e.target.value })
                      }
                    />
                  </label>
                  <label className="block">
                    Chú thích
                    <input
                      className="field"
                      maxLength={300}
                      value={m.note}
                      onChange={(e) =>
                        change(i, { ...m, note: e.target.value })
                      }
                    />
                  </label>
                  <label className="flex min-h-11 items-center gap-2">
                    <input
                      type="checkbox"
                      className="size-5 accent-accent"
                      checked={m.simulated}
                      onChange={(e) =>
                        change(i, { ...m, simulated: e.target.checked })
                      }
                    />
                    Video mô phỏng
                  </label>
                </>
              )}
            </div>
          </details>
        </section>
      ))}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="button gap-2 text-sm"
          disabled={media.length >= 8}
          onClick={() =>
            setMedia([...media, { kind: "image", src: "", title: "" }])
          }
        >
          <ImagePlus size={17} />
          Thêm ảnh
        </button>
        <button
          type="button"
          className="button gap-2 text-sm"
          disabled={media.length >= 8}
          onClick={() =>
            setMedia([
              ...media,
              {
                kind: "video",
                src: "",
                poster: "",
                title: "",
                note: "",
                simulated: true,
              },
            ])
          }
        >
          <Video size={17} />
          Thêm video
        </button>
      </div>
    </fieldset>
  );
}
