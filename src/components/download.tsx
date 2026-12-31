import { ExternalLink } from "lucide-react";

// EN: Temporary. Every download button opens this page until files are served through
// /api/releases/{id}/download, which also checks the order and counts downloads.
// VI: Tạm thời. Mọi nút tải đều mở trang này, cho đến khi giao tệp qua
// /api/releases/{id}/download, nơi có kiểm tra đơn và đếm lượt tải.
const RELEASES_URL = "https://github.com/PVM-05/Sakai-Studio/releases";

export function Download({ label = "Tải về", primary = true }: { label?: string; primary?: boolean }) {
  return (
    <a
      className={"button gap-2" + (primary ? " button-primary" : "")}
      href={RELEASES_URL}
      target="_blank"
      rel="noopener"
    >
      {label}
      <ExternalLink size={17} aria-hidden="true" />
      <span className="sr-only">(mở GitHub trong thẻ mới)</span>
    </a>
  );
}
