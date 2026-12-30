import { Review } from "@/components/review";
import { ArrowDown, CirclePlay } from "lucide-react";
import { Faq } from "@/components/faq";
import { ProductList } from "@/components/product-list";
export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="maples" aria-hidden="true">
          {[0, 1, 2, 3].map((i) => (
            <svg key={i} viewBox="0 0 32 32" fill="currentColor">
              <path d="M16 1l3 11 7-7-3 11 8-3-6 7 3 2-11 1 2 8h-2l-2-8-11-1 3-2-6-7 8 3L6 5l7 7z" />
            </svg>
          ))}
        </div>
        <div className="wrap">
          <h1>
            Skill &amp; Tool cho
            <br />
            <em>người sáng tạo</em>
          </h1>
          <p className="intro">
            Bộ công cụ và skill AI mình xây dựng để giúp bạn dựng video, làm
            hoạt hình và tự động hóa công việc.
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <a className="button button-primary gap-3" href="#san-pham">
              Khám phá sản phẩm <ArrowDown size={18} />
            </a>
            <a
              className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold hover:text-accent"
              href="#video"
            >
              <CirclePlay size={20} />
              Xem video
            </a>
          </div>
        </div>
      </section>
      <div className="wrap">
        <ProductList />
        <Review />
        <section id="huong-dan" className="info">
          <h2>Hướng dẫn mua</h2>
          <div className="grid gap-6 md:grid-cols-3">
            {[
              [
                "Chọn sản phẩm",
                "Xem mô tả và giá. Với sản phẩm miễn phí, bạn có thể tải ngay khi có phiên bản.",
              ],
              [
                "Gửi đơn mua",
                "Đăng nhập bằng email bạn đang dùng rồi xác nhận đặt mua. Sakai sẽ liên hệ qua email để hướng dẫn thanh toán.",
              ],
              [
                "Nhận sản phẩm",
                "Sau khi Sakai xác nhận đã nhận tiền, mở Đơn hàng trong Tài khoản để tải bản phát hành hoặc nhận tệp qua email.",
              ],
            ].map(([title, text], i) => (
              <article key={title}>
                <h3 className="mb-3 font-semibold">
                  <span className="step">{i + 1}</span>
                  {title}
                </h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </section>
        <Faq />
      </div>
    </>
  );
}
