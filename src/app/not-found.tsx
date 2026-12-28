// EN: Shown for any address that does not exist (404).
// VI: Hiện khi địa chỉ không tồn tại (404).
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="page">
      <h1 className="text-3xl font-semibold">Không tìm thấy trang</h1>
      <Link href="/" className="button button-primary mt-6">
        Xem các sản phẩm
      </Link>
    </div>
  );
}
