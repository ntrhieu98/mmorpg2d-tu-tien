> Bản lưu. Xem [bàn giao hiện hành](../handoff-review-do-hoa-codex.md). Các đường dẫn tạm và trạng thái issue bên dưới thuộc thời điểm ghi.

# Handoff cho Codex: review đồ hoạ Vạn Hồn Vấn Đạo

Viết ngày 26/12/2026. Mở phiên mới tại root của repo catalog (`van-hon-van-dao-story-catalog`); đường dẫn không bắt đầu bằng `/` là tính từ đó.

## Việc của phiên sau

1. Khi Muse gửi hình vẽ lại: đối chiếu với tiêu chí trong issue #8–#11, báo hình nào đạt, hình nào cần sửa tiếp.
2. Review tiếp phần chưa kiểm của bộ hình và của UI/animation trong game (danh sách ở dưới).

## Đọc trước

- `AGENTS.md`: phạm vi repo, ngôn ngữ, mẫu issue.
- `catalog/PROMPT-MUSE-NHAN-VAT.md`: chuẩn hình và prompt. `assets/sheets/README.md`: hình đã duyệt.
- `research/ta-lam-tong-su-stack.md`: game tham chiếu. File này chỉ nói về công nghệ, không có hình.

## Issue đã tạo

| Repo | Issue | Việc |
|---|---|---|
| `ntrhieu98/van-hon-van-dao-story-catalog` | [#8](https://github.com/ntrhieu98/van-hon-van-dao-story-catalog/issues/8) | Ba tranh lớn sai truyện |
| | [#9](https://github.com/ntrhieu98/van-hon-van-dao-story-catalog/issues/9) | Ba NPC phụ sai trang phục, tỉ lệ |
| | [#10](https://github.com/ntrhieu98/van-hon-van-dao-story-catalog/issues/10) | Sheet khó tách nền; thú cưỡi lệch với game |
| | [#11](https://github.com/ntrhieu98/van-hon-van-dao-story-catalog/issues/11) | Tách khung UI thành món rời |
| `giathanh/van-hon-van-dao` (tên cũ `van-hon-ky`) | [#138](https://github.com/giathanh/van-hon-van-dao/issues/138) | Tranh nền, logo màn đăng nhập; chờ hình và chờ chủ repo xác nhận đổi tên |
| | [#139](https://github.com/giathanh/van-hon-van-dao/issues/139) | Hình trong bảng Đạo Ảnh, Thú cưỡi |
| | [#140](https://github.com/giathanh/van-hon-van-dao/issues/140) | Tên boss che cảnh báo tuyệt kỹ |
| | [#141](https://github.com/giathanh/van-hon-van-dao/issues/141) | Icon nông sản; chờ catalog #10 |

Việc trộn NPC chibi với người dáng cao đã có #45, animation quái/NPC đã có #46, HUD điện thoại cầm ngang đã có #135. Đừng tạo trùng.

## Người dùng đã chốt

- **Phạm vi:** bộ mới chỉ dùng cho màn hình lớn. Giữ sprite đi, đánh và chân dung hội thoại đang dùng trong game; không nhờ Muse vẽ lại 26 sheet đi/đánh mới.
- **Tên:** dùng "Vạn Hồn Vấn Đạo" trong game, theo `GLOSSARY.md`. Sau khi người dùng chốt mới phát hiện PR #114 bên game chủ động đặt "Vạn Hồn Ký", nên #138 ghi chờ chủ repo xác nhận.
- **Lưu hình:** chỉ đưa hình đạt vào `assets/` dạng WebP nhỏ. Thư mục gốc 297 MB giữ trên máy, không commit. Tranh map chỉ là minh hoạ, không phải tile.

## Bộ hình

`catalog/2026-12-26/zip-13-tong-hop-splash-guofeng-day-du/anh/`: 103 PNG, đang untracked. Prompt và báo cáo của Muse nằm ở thư mục cha.

Đã xem đủ 103 hình bằng contact sheet, chỉ phóng to những hình đáng ngờ.

- **So với game tham chiếu:** tranh, boss, hồn thú, icon ngang hoặc chi tiết hơn; nét riêng và độ đồng bộ kém hơn. Đây là nhận xét bằng mắt, dựa trên ảnh trang chủ của họ.
- **Dáng đi:** khi đi ngang, 4 khung gần như giống nhau ở `char`, `charf`, `diepv`, `donthien2`, `liumy`, `thienco`, `tuyetvu`. Chênh lệch vùng chân giữa bước rộng và khép chân là 5–15, bộ hiện tại là 19–36. Đây là thước đo tự đặt, chỉ dùng để so hai bộ. Script tách sai hàng của `lamnghich` và nhiều sheet `cast`, đừng dùng số của những sheet đó.
- **Cỡ trong game (khoảng 90 px):** bộ mới và bộ hiện tại gần như không khác nhau.

## Script và ảnh tạm

Nằm ở `/private/tmp/claude-501/s/036681399987/scratchpad/`, có thể mất khi máy khởi động lại.

| Đường dẫn | Nội dung |
|---|---|
| `/private/tmp/claude-501/s/036681399987/scratchpad/py/contact.py` | Contact sheet, cỡ ảnh, màu nền |
| `/private/tmp/claude-501/s/036681399987/scratchpad/py/walk.py` | So khung đi |
| `/private/tmp/claude-501/s/036681399987/scratchpad/py/bg.py` | Màu bốn góc, hình chạm mép; chạy lại script này khi có hình mới của #10 |
| `/private/tmp/claude-501/s/036681399987/scratchpad/py/lib.mjs` | Điều khiển Chrome headless; `g2`–`g9.mjs` cùng thư mục là các kịch bản |
| `/private/tmp/claude-501/s/036681399987/scratchpad/sheets/` | Contact sheet 103 hình |
| `/private/tmp/claude-501/s/036681399987/scratchpad/cmp.png` | Bộ hiện tại và bộ mới đặt cạnh nhau |
| `/private/tmp/claude-501/s/036681399987/scratchpad/game/` | Ảnh chụp game; file `_*.png` là ảnh ghép |

Python cần Pillow, NumPy, SciPy: `uv run --no-project --with pillow --with numpy --with scipy python <script> <thư mục ảnh>`. `contact.py` và `walk.py` cần thêm thư mục xuất.

## Server test

`http://localhost:2568/`, chạy từ bản sao tạm `/private/tmp/claude-501/s/650003816071/scratchpad/vhk-sandbox/app` của một phiên khác, dùng DB riêng. Tài khoản test nằm trong `seed.mjs` ở thư mục đó; không chép vào tài liệu hay issue.

- `curl localhost:2568` bị từ chối thường là do sandbox của agent, không phải server tắt.
- `GET /dev` cho biết ai đang online. Người dùng có thể đang chơi: chỉ dời nhân vật `Test …` mình đăng nhập (`/dev?name=…&map=…&x=…&y=…`). Không đổi `hour` hay `weather`, vì cả server dùng chung.
- Phím gửi qua CDP không làm nhân vật di chuyển trong Chrome headless. Hãy `window.dispatchEvent(new KeyboardEvent('keydown', {code:'KeyD'}))`, rồi `keyup`; xem `g7.mjs`.
- Thử điện thoại phải bật `Emulation.setTouchEmulationEnabled`, nếu không CSS `pointer:coarse` không chạy; xem `g8.mjs`.

Đã xem: đăng nhập, 12 map, các bảng chính, đánh chiêu, điện thoại 844×390, dáng đi nữ mặc định. Không có lỗi JS.

**Phát hiện đã bỏ:** "Thời trang trên điện thoại không thấy món đồ" là sai, do lần thử đầu chưa bật touch. Bật touch thì món đồ hiện ngay. Đừng báo lại.

## Chưa kiểm

- Bí cảnh, nông trại, cảnh đêm.
- 12 Đạo Ảnh đi và đánh trong game.
- Game tham chiếu khi đang chạy.
- Hình cho #138 và #141 đã có trong bản phát hành nào chưa.
- #140 mới thấy một lần, ở Vực Khởi Nguyên, 1440×900. Hai map khác thử lại không bị che.

## Quyền và lưu ý

- `main` trên máy có thể chậm hơn `origin`: PR #6, #7 đã merge và đã có bản `v0.1.2-assets`. Fetch và so trước khi sửa.
- Hỏi trước khi commit, push, xoá hoặc di chuyển file có sẵn.
- Không sửa code game từ repo này, chỉ giao qua issue: liệt kê issue dự kiến rồi chờ người dùng đồng ý.
- Nhãn `agent-approved` là của chủ repo game.
- Trả lời người dùng bằng tiếng Việt.

## Suggested skills

Codex có thể không có các skill của Claude. Kiểm `.agents/skills/` trước; thiếu thì làm theo tài liệu ở mục "Đọc trước".

- `web-game-playtest`: review UI/animation trên server test.
- `mattpocock-skills:grill-with-docs`: khi còn điểm cần người dùng chốt.
- `ponytail:ponytail`: giữ thay đổi nhỏ nhất.
- `comfyui-catalog` (ở `.agents/skills/`): chỉ khi vẽ bằng ComfyUI, không dùng cho hình Muse.
