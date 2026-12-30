// EN: Woodblock print used as the cover of a product. covers.png stacks three prints.
// VI: Tranh khắc gỗ làm bìa sản phẩm. covers.png xếp chồng ba bức tranh.
export function Art({
  id,
  className = "",
  children,
}: {
  id: number;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <div
      className={`art ${className}`}
      style={{ backgroundPositionY: ((id - 1) % 3) * 50 + "%" }}
    >
      {children}
    </div>
  );
}
