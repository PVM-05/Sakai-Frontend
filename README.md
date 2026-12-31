# Sakai Frontend

Website giới thiệu và phân phối các sản phẩm của Sakai. Viết bằng Next.js, TypeScript và Tailwind CSS. Dữ liệu lấy từ [Sakai Backend](https://github.com/PVM-05/Sakai-Backend).

## Chạy trên máy

Cần Node.js 24. Chạy Sakai Backend trước, rồi mở PowerShell tại thư mục này:

```powershell
npm ci
Copy-Item .env.example .env
npm run dev
```

Mở http://localhost:3000.

## Kiểm tra

```powershell
npm run lint
npm run build
```

## Cấu trúc

- `src/app`: các trang và đường dẫn
- `src/components`: thành phần giao diện
- `src/lib/api.ts`: hàm gọi API và kiểu dữ liệu
- `public`: ảnh sản phẩm

Trình duyệt gọi `/api/...` trên cùng tên miền với website, Next.js chuyển tiếp đến `BACKEND_URL`. Giá trị này được đọc lúc build, nên đổi địa chỉ thì cần build lại.

## Cửa hàng

Trong Quản trị, thêm sản phẩm thuộc nhóm Skill AI hoặc Tool và đặt giá theo đồng. Giá 0 cho phép khách tải miễn phí. Thêm phiên bản cùng liên kết HTTPS trong mục Phiên bản. Nút tải lấy phiên bản đang hiện mới nhất, đi qua backend để đếm lượt tải. Chưa có phiên bản nào thì website hiện "Sắp phát hành". Khách đặt mua xong được đưa đến trang đơn hàng để xem số tiền và nội dung chuyển khoản, tài khoản nhận tiền lấy từ backend. Mục Đơn hàng tìm được theo mã đơn hoặc email. Chỉ bấm Đã nhận tiền sau khi đối soát. Người mua vào Tài khoản để nhận sản phẩm.
