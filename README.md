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

## Quản lý trang sản phẩm và thư viện

Cập nhật backend đến migration 18e2b931c47a trước khi chạy giao diện này. Trong Quản trị → Sản phẩm, mỗi tính năng hoặc yêu cầu cài đặt viết trên một dòng. Hướng dẫn sử dụng hiển thị công khai. Chọn tối đa 8 ảnh hoặc video cho từng sản phẩm, dùng mũi tên để sắp xếp. Thư viện ảnh dùng đường dẫn trong public như /review/sub.mp4 và /review/sub.jpg. Không đặt tệp bán hoặc thông tin riêng trong public. Các đoạn giới thiệu cố định trên trang chủ được quản lý riêng.

Tài khoản → Thư viện liệt kê các đơn đã thanh toán, gồm bản hiện hành và các phiên bản cũ còn công bố. Ngừng bán không xóa quyền của người mua. Ẩn từng phiên bản nếu cần ngừng cấp liên kết đến phiên bản đó.
