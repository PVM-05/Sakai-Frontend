// EN: Large picture or clip with thumbnails. A full clip only loads after it is chosen.
// VI: Ảnh hoặc clip lớn kèm ảnh nhỏ. Clip đầy đủ chỉ tải sau khi được chọn.
"use client";
import Image from "next/image";
import { Play } from "lucide-react";
import { useState } from "react";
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
  return (
    <div className="gallery">
      <figure>
        <div className="stage">
          {current.kind === "image" ? (
            <Image
              src={current.src}
              alt={current.title}
              fill
              loading="eager"
              sizes="(max-width: 900px) 92vw, 680px"
            />
          ) : (
            <video
              key={current.src}
              src={current.src}
              poster={current.poster}
              aria-label={current.title}
              controls
              autoPlay
              muted
              playsInline
            />
          )}
        </div>
        <figcaption aria-live="polite">
          {current.title}
          {current.kind === "video" &&
            `. ${current.note} Video mô phỏng, không có tiếng.`}
        </figcaption>
      </figure>
      {items.length > 1 && (
        <ul className="thumbs">
          {items.map((item, i) => (
            <li key={item.src}>
              <button aria-pressed={i === index} onClick={() => setIndex(i)}>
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
