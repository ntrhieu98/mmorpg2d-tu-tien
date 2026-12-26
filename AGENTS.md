## Agent skills

### Issue tracker

Issues about story and catalog live in GitHub Issues of `ntrhieu98/van-hon-van-dao-story-catalog`; issues about game code go to `giathanh/van-hon-ky`, see "Phạm vi repo và issue cho source game" below. Both use the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Domain docs

Single-context layout (`GLOSSARY.md` + `docs/adr/` at the repo root). See `docs/agents/domain.md`.

### Catalog

`catalog/van-hon-van-dao-catalog-tong.html` is generated: never edit it by hand. Edit `data/`, `assets/` or `docs/story/`, then run `node tools/build-catalog.mjs`. See `README.md`.

## Phân công Claude và Codex

| Agent | Nhiệm vụ | Không làm |
|---|---|---|
| **Codex** | Tạo ảnh bằng ImageGen: vẽ sheet, vẽ lại hình lỗi, tách nền và cắt sprite. | Tạo issue. Có đề xuất thì ghi vào bản bàn giao. |
| **Claude** | Tổng hợp, kiểm tra hình và catalog, lên ý tưởng, viết prompt và yêu cầu vẽ, tạo issue. | Tạo hoặc vẽ lại ảnh, kể cả gọi Codex hay ComfyUI để vẽ. Cần hình thì giao Codex. |

- Chỉ chủ dự án duyệt hình. Chưa duyệt thì không ghi đè bộ đang dùng, không phát hành và không commit vào repo này, kể cả bằng `git add -f`. Xem mục "Hình chưa duyệt" trong `README.md`.
- Người dùng giao trực tiếp việc khác với bảng trên thì làm theo người dùng.

### Tự động bàn giao

Gặp một trong các trường hợp sau thì viết bản bàn giao ngay trong lượt đó, không chờ người dùng nhắc:

| Khi nào | Ai viết | Làm gì |
|---|---|---|
| Claude phát hiện hình lỗi, thiếu hình hoặc cần vẽ lại | Claude | Tìm issue trùng, tạo issue ở repo catalog nếu chưa có, rồi giao Codex. |
| Codex vẽ xong, bị chặn, hoặc thấy việc ngoài phần vẽ | Codex | Giao Claude kiểm tra hoặc tạo issue. |
| Người dùng muốn chuyển việc cho agent hay phiên khác, hoặc phiên dừng khi việc còn dở | Agent đang làm | Giao phần còn lại. |

Không cần bàn giao khi chỉ trả lời câu hỏi, hoặc agent đang làm tự xong được việc trong phiên. Issue ở repo game vẫn theo mục "Phạm vi repo và issue cho source game": liệt kê rồi chờ người dùng.

1. Đọc bản mới nhất từ `handoff/README.md`. Việc nào trong đó chưa xong thì chuyển sang bản mới, không để mất.
2. Lưu bản cũ vào `lich-su/`, viết bản mới và cập nhật liên kết theo mục "Cập nhật" của file đó.
3. Bản mới ghi: ai nhận, việc cần làm, link issue, tiêu chí hoàn thành, đã kiểm và chưa kiểm gì, tệp nào không được ghi đè. Giao việc vẽ thì thêm ảnh mẫu, prompt và nơi lưu bản thử. Codex giao lại hình thì kèm prompt đã dùng.
4. Dẫn link tới tài liệu có sẵn thay vì chép lại. Repo công khai nên không ghi token, email, tài khoản hay đường dẫn trên máy.
5. Báo người dùng link bản bàn giao và câu cần nhắn cho agent nhận: "Đọc handoff mới nhất rồi tiếp tục." Không tự gọi agent kia, không tự commit hay push.

Làm theo các bước này thay cho skill `handoff` cài chung trên máy: skill đó không tự kích hoạt và lưu ra ngoài repo.

## Quy ước Git: Commit & Branch

- Commit theo [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/). `type` được dùng: `feat`, `fix`, `build`, `chore`, `ci`, `docs`, `style`, `refactor`, `perf`, `test`, `revert`.
- Nhánh theo [Conventional Branch 1.1.0](https://conventionalbranch.org/). `type` được dùng: `feature/` hoặc `feat/`, `bugfix/` hoặc `fix/`, `hotfix/`, `release/`, `chore/`; nhánh do AI agent tạo dùng thêm `ai/`, `claude/`, `codex/`, `copilot/`, `cursor/`. Có số ticket thì đưa vào tên, ví dụ `feature/issue-123-new-login`.
- **Ngôn ngữ bắt buộc (tiếng Anh)**: mọi tên nhánh (branch name), commit message, và comment (comment trong code, PR/issue comment) do agent tạo phải viết bằng **tiếng Anh** (không dùng tiếng Việt có dấu hoặc không dấu).
- **Issue viết bằng tiếng Việt**: tiêu đề và nội dung issue do agent tạo hoặc sửa phải là **tiếng Việt có dấu**, dễ hiểu với người không đọc code, kể cả tên các mục (`Cần làm gì`, `Tiêu chí hoàn thành`, `Bị chặn bởi`). Giữ nguyên tên file, hàm, lệnh, nhãn, thông báo lỗi và tiền tố `type(scope):` nếu có, ví dụ `fix(farm): bỏ phản hồi nông trại cũ sau khi đăng xuất`. Câu hỏi gửi người dùng trong comment của issue cũng viết bằng tiếng Việt; các comment khác vẫn theo quy tắc tiếng Anh ở trên.

## Phạm vi repo và issue cho source game

Repo này chỉ chứa **cốt truyện và catalog** (gồm hình, prompt vẽ và công cụ dựng catalog). Source game nằm ở [giathanh/van-hon-ky](https://github.com/giathanh/van-hon-ky): từ repo này chỉ đọc source để tra cứu, còn mọi thay đổi code game đều giao qua issue ở repo đó.

Khi bàn xong một việc cần sửa code game, liệt kê các issue dự kiến (tiêu đề, một dòng nội dung, bị chặn bởi) rồi chờ. Khi người dùng bảo "tạo issues", đó là lệnh đăng: tạo luôn các issue đã chốt, không hỏi lại. Chỉ hỏi khi còn điểm chưa chốt làm thay đổi nội dung issue.

1. Đọc code liên quan trên nhánh `main` của `giathanh/van-hon-ky`, và tìm issue trùng, cả đang mở lẫn đã đóng: `gh issue list -R giathanh/van-hon-ky --state all --search "<từ khóa>"`. Đã có issue đang mở cho cùng việc thì báo người dùng thay vì tạo thêm.
2. Mỗi issue là một thay đổi làm và kiểm được độc lập. Tạo issue chặn trước để có số điền vào issue bị chặn.
3. Tạo bằng `gh issue create -R giathanh/van-hon-ky --title "..." --body-file <file>`, theo mẫu dưới. Nhãn: `bug` cho lỗi, `enhancement` cho tính năng hoặc cải tiến. Nhãn `agent-approved` để chủ repo tự gắn, vì nó khởi động agent viết code.
4. Xong khi mọi issue đã chốt đều có link; gửi người dùng danh sách link, kèm ảnh nào họ cần tự kéo vào issue.

Tiêu đề: `type(scope): <kết quả mong muốn>`, `type` theo mục Quy ước Git. Nội dung:

```markdown
## Cần làm gì

<Hiện tại sai hoặc thiếu gì, người chơi thấy thế nào, và kết quả mong muốn. Lỗi thì thêm cách tái hiện. Nêu file hoặc hàm liên quan nếu đã đọc và chắc chắn.>

## Tiêu chí hoàn thành

- [ ] <Điều kiện kiểm được, có số đo nếu có.>
- [ ] <Thay đổi nhìn thấy được: có ảnh trước và sau, chuyển động thì có clip chạy thật trong game.>
- [ ] Typecheck, build và các test hiện có vẫn đạt.

## Bị chặn bởi

- <#số issue, hoặc điều kiện như "hình được duyệt ở repo catalog". Không có thì ghi "Không có, làm được ngay.">
```

Repo game đang công khai: nội dung issue chỉ dùng đường dẫn tương đối trong repo, không ghi đường dẫn trên máy, email hay token.
