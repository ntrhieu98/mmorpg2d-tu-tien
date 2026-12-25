## Agent skills

### Issue tracker

Issues live in GitHub Issues of `ntrhieu98/van-hon-van-dao-story-catalog`, managed with the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Domain docs

Single-context layout (`GLOSSARY.md` + `docs/adr/` at the repo root). See `docs/agents/domain.md`.

## Quy ước Git: Commit & Branch

- Commit theo [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/). `type` được dùng: `feat`, `fix`, `build`, `chore`, `ci`, `docs`, `style`, `refactor`, `perf`, `test`, `revert`.
- Nhánh theo [Conventional Branch 1.1.0](https://conventionalbranch.org/). `type` được dùng: `feature/` hoặc `feat/`, `bugfix/` hoặc `fix/`, `hotfix/`, `release/`, `chore/`; nhánh do AI agent tạo dùng thêm `ai/`, `claude/`, `codex/`, `copilot/`, `cursor/`. Có số ticket thì đưa vào tên, ví dụ `feature/issue-123-new-login`.
- **Ngôn ngữ bắt buộc (tiếng Anh)**: mọi tên nhánh (branch name), commit message, và comment (comment trong code, PR/issue comment) do agent tạo phải viết bằng **tiếng Anh** (không dùng tiếng Việt có dấu hoặc không dấu).
- **Issue viết bằng tiếng Việt**: tiêu đề và nội dung issue do agent tạo hoặc sửa phải là **tiếng Việt có dấu**, dễ hiểu với người không đọc code, kể cả tên các mục (`Cần làm gì`, `Tiêu chí hoàn thành`, `Bị chặn bởi`). Giữ nguyên tên file, hàm, lệnh, nhãn, thông báo lỗi và tiền tố `type(scope):` nếu có, ví dụ `fix(farm): bỏ phản hồi nông trại cũ sau khi đăng xuất`. Câu hỏi gửi người dùng trong comment của issue cũng viết bằng tiếng Việt; các comment khác vẫn theo quy tắc tiếng Anh ở trên.
