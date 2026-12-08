# Halmaek Bia Bà Ngoại – Website & Hidden CMS

## 1. Cấu hình mật khẩu Admin (`ADMIN_PASSWORD`)
- Mở tệp `.env` (hoặc cấu hình trong mục **Secrets** của môi trường chạy) và đặt biến:
  ```env
  ADMIN_PASSWORD="mat-khau-manh-cua-ban"
  ```
- Nếu chưa thiết lập `ADMIN_PASSWORD`, trang `/admin` sẽ sử dụng mật khẩu mặc định `"change-me"` kèm cảnh báo bảo mật trên màn hình đăng nhập. Hãy đổi mật khẩu trước khi phát hành chính thức.
- Truy cập trình quản trị tại đường dẫn ẩn `/admin` (không gắn liên kết ở giao diện công khai và đã chặn lập chỉ mục `noindex,nofollow`).

## 2. Lưu trữ dữ liệu (`data/content.json` & `/uploads`)
- **`data/content.json`**: Nguồn dữ liệu duy nhất cho toàn bộ nội dung đa ngôn ngữ (VN/EN/CN), món ăn, câu chuyện, đối tác, cài đặt SEO và liên kết mạng xã hội. Tự động khởi tạo ở lần chạy đầu tiên.
- **`/uploads`**: Lưu trữ toàn bộ hình ảnh/video do quản trị viên tải lên qua trình quản lý Media.
- Nếu máy chủ ở chế độ chỉ đọc hoặc không kết nối được API, ứng dụng tự động dùng dữ liệu mặc định và cho phép lưu tạm trên trình duyệt (`localStorage`) kèm tính năng Export/Import JSON.

## 3. Sao lưu & Khôi phục
- Trong `/admin` → **Tổng quan**, nhấn **Xuất sao lưu (Export JSON)** để tải về bản sao lưu toàn bộ `content.json`.
- Để khôi phục, nhấn **Nhập sao lưu (Import JSON)** và chọn tệp JSON đã sao lưu, hoặc nhấn **Khôi phục mặc định** để đưa về trạng thái ban đầu.

## 4. Cài đặt font Metropolis
- Chép các tệp font Metropolis (`Metropolis-Regular.woff2`, `Metropolis-Medium.woff2`, `Metropolis-SemiBold.woff2`, `Metropolis-Bold.woff2`, `Metropolis-ExtraBold.woff2`, `Metropolis-Black.woff2` và bản `.ttf` / `Italic` tương ứng) vào thư mục `/public/fonts/`.
- Nếu chưa có tệp font trong `/public/fonts/`, hệ thống tự động dùng **Montserrat** / **Be Vietnam Pro** mà không làm vỡ bố cục và ghi cảnh báo trong Console.

## 5. Khởi chạy
```bash
npm run dev     # Chạy Express + Vite dev server trên cổng 3000
npm run build   # Biên dịch production vào dist/
npm start       # Chạy server production (NODE_ENV=production tsx server.ts)
```

## 6. Triển khai lên Vercel & Đồng bộ trực tiếp về GitHub
Dự án đã có sẵn `vercel.json` và Serverless API `/api/index.ts`. Khi deploy lên Vercel, hãy cấu hình các biến môi trường sau trong **Vercel Project Settings → Environment Variables**:
- `ADMIN_PASSWORD`: Mật khẩu đăng nhập trang quản trị `/admin`
- `GITHUB_TOKEN`: Personal Access Token (Fine-grained PAT có quyền **Contents: Read and write** cho repo)
- `GITHUB_OWNER`: Tên tài khoản/tổ chức GitHub (ví dụ: `thangnguyennasani-ui`)
- `GITHUB_REPO`: Tên repository (ví dụ: `yeokjeon`)
- `GITHUB_BRANCH`: Nhánh mặc định (ví dụ: `main`)

Khi đã cấu hình đủ, mọi hình ảnh tải lên (`public/uploads/`) và nội dung nhấn **Lưu thay đổi** (`data/content.json`) trong `/admin` sẽ được commit trực tiếp lên GitHub và tự động đồng bộ qua Vercel.

