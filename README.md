# GomGom Frontend

Giao diện quản trị cho API GomGom.

## Chạy local

Backend mặc định chạy ở `http://localhost:3000`. Frontend chạy cổng `3002` vì `3000` đã dùng cho API.

```bash
yarn install
yarn dev
```

Mở [http://localhost:3002](http://localhost:3002).

Biến môi trường:

```bash
NEXT_PUBLIC_API_URL=http://localhost:3000
```

## Luồng chính

- Chưa đăng nhập sẽ bị `AuthGuard` đưa về `/login`.
- Có thể đăng ký tại `/register`.
- Sau khi đăng nhập, tạo hồ sơ nhân viên ở `/profile` để dùng các API ghi dữ liệu.
- Các màn: tổng quan, user, nhân viên, phòng ban, chức vụ, gán chức vụ, dự án, nhân sự/phòng ban dự án, tài liệu, upload file.

## Cấu trúc

- `components/common`: Button, Input, Select, Card, Table, Modal, Pagination...
- `components/guards`: AuthGuard, GuestGuard
- `lib/api.ts` + `lib/resources.ts`: client gọi API
