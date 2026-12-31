// EN: Shown for any address that does not exist (404).
// VI: Hiện khi địa chỉ không tồn tại (404).
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="page">
      <h1 className="text-3xl font-semibold">Không tìm thấy trang</h1>
      <p className="mt-3 text-muted">
        Đường dẫn bị sai hoặc trang đã được chuyển đi.
      </p>
      <Link href="/#san-pham" className="button button-primary mt-6">
        Xem kho sản phẩm
      </Link>
    </div>
  );
}
