// EN: Empty shapes shown while data loads. They match the real layout so nothing jumps.
// VI: Khung trống hiện khi đang tải, cùng cỡ với nội dung thật để trang không bị giật.
export function ProductSkeleton() {
  return (
    <div
      role="status"
      aria-label="Đang tải sản phẩm"
      className="wrap product skeleton"
    >
      <div className="h-11" />
      <div className="product-grid">
        <div className="stage bone" />
        <div className="product-side">
          <i className="bone h-12 w-3/4" />
          <i className="bone mt-5 h-5 w-full" />
          <i className="bone mt-2 mb-6 h-5 w-2/3" />
          <i className="bone h-40 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}
