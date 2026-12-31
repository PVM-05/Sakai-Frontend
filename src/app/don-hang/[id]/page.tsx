// EN: One order of the logged-in buyer, for example /don-hang/12.
// VI: Một đơn hàng của người mua đang đăng nhập, ví dụ /don-hang/12.
import { Suspense } from "react";
import { OrderPage } from "@/components/order-page";

export const metadata = { title: "Đơn hàng" };

export default function Page({ params }: PageProps<"/don-hang/[id]">) {
  return (
    <Suspense fallback={<p className="page text-muted">Đang tải đơn hàng</p>}>
      <OrderPage params={params} />
    </Suspense>
  );
}
