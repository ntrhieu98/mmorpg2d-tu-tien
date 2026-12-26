# ImageGen · Vạn Hồn Vấn Đạo

Tần Mặc V3 tóc đen là mẫu đã chọn. Các bộ mới khác đang chờ duyệt mỹ thuật. Mở tệp HTML bằng trình duyệt sau khi giải nén đầy đủ thư mục.

Trên GitHub chỉ có Tần Mặc V3, prompt và script. Trang duyệt, ảnh gốc và các bộ chưa duyệt nằm trong [bản sao lưu riêng tư](../../README.md#hình-chưa-duyệt), nên một số liên kết dưới đây chỉ mở được sau khi khôi phục.

| Xem gì | Đường dẫn |
|---|---|
| Đi, hành động, biểu cảm của 14 nhân vật | [Trang nhân vật](sheets/characters/review/index.html) |
| Địa điểm, bản ghép thử map, kho ảnh và so sánh trước sau | [Trang thế giới](world-v3/review/index.html) |
| Quy trình dựng 40 sheet nhân vật | [Hướng dẫn nhân vật](sheets/characters/README.md) |
| Prompt dự phòng | [Nhân vật](../../catalog/PROMPT-IMAGEGEN-MUSE.md) và [thế giới](../../catalog/PROMPT-MUSE-THE-GIOI.md) |
| Mã ảnh và ô nguồn | [Manifest](world-v3/manifest.json) và [kết quả cắt](world-v3/review/report.json) |

## Hai phiên bản catalog

Chạy từ gốc repo. `node tools/build-catalog.mjs` dùng bộ nền trước đây và ưu tiên các WebP được duyệt trong `assets/imagegen/characters/`. Dùng `node tools/build-catalog.mjs --imagegen` để dựng thêm `catalog/duyet-imagegen.html` với hình thế giới mới và 32 tranh địa điểm. Thêm `--check` để kiểm tra từng bản. Xem riêng 14 nhân vật trong trang nhân vật để duyệt các sheet chưa chốt.

## Dựng lại bộ thế giới

Bản xuất có sẵn. Chỉ cần cài sharp khi thay sheet và cắt lại. Đã dùng Node 26 và sharp 0.35.6.

~~~sh
deps=$(mktemp -d)
npm install --prefix "$deps" --no-audit --no-fund sharp@0.35.6
NODE_PATH="$deps/node_modules" node tools/build-world-v3.cjs
NODE_PATH="$deps/node_modules" node tools/check-world-v3.cjs
node tools/build-catalog.mjs --imagegen
node tools/build-catalog.mjs --imagegen --check
~~~

- `world-v3/raw/` chứa 85 PNG nguồn. `prompts/` lưu từng lệnh vẽ cùng tên. `manifest.json` đánh số từ ô 0, trái qua phải rồi từ trên xuống. Ô `null` bỏ qua vì đã có hình sửa. Đọc bảng này thay cho suy đoán theo thứ tự ảnh. Ví dụ `boss3-3` dùng cuu-dau-mang.png. Hai ô lá sen dùng trên mặt nước là `tree4-7` và `tree3-11`.
- 1.131 mã đối chiếu cộng 26 tranh địa điểm mới thành 1.157 ảnh. Sáu địa điểm đã có mã cũ. Nhóm bản đồ gồm 32 tranh, 4 nền, 28 ô địa hình, 168 hình rời. Các nhóm khác gồm 202 vật phẩm, 287 quái và thú, 185 nhân vật, 24 chân dung, 179 hiệu ứng và 48 biểu tượng UI.
- WebP hình rời dùng khung 256 × 256. Bộ cắt dò khoảng trống theo độ phủ, tách nền hồng, chuyển hiệu ứng nền đen thành ảnh có alpha. Kiểm tra viền trên nền sáng và tối. Nền ghép dùng bốn phần phản chiếu và nén lossless để hai cạnh đối diện trùng nhau. Có thể thấy họa tiết đối xứng khi lặp nhiều lần.
- Mục Thử ghép map phối cảnh minh họa theo 32 địa điểm. Ngày đêm, mưa và tuyết chỉ chạy trong trang duyệt. Vị trí đồ vật, kích thước, va chạm, nhịp hiệu ứng, atlas và độ sáng trong game phải kiểm tra riêng. Các ảnh quái và NPC là hình tĩnh. Các biểu tượng UI không thay thế khung giao diện tách lớp.
- Giữ cả hai cây thư mục `assets/muse/` và `assets/imagegen/` ở cạnh nhau cho chức năng so sánh. Chưa ghi đè source game hoặc phát hành tài nguyên.
