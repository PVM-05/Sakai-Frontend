// EN: Home page, address "/".
// VI: Trang chủ, địa chỉ "/".
import { ProductList } from "@/components/product-list";

export default function Home() {
  return (
    <div className="page">
      <h1 className="max-w-3xl text-4xl leading-tight font-semibold text-balance sm:text-5xl sm:leading-tight">
        Phần mềm do Sakai phát triển
      </h1>
      <div className="mt-12">
        <ProductList />
      </div>
    </div>
  );
}
