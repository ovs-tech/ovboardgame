---
name: release
description: Phát hành phiên bản mới - tăng version, tạo PR, merge, publish GitHub Release và deploy GitHub Pages. Dùng khi người dùng gõ /release [patch|minor|major|x.y.z] hoặc yêu cầu release.
---

# /release [patch|minor|major|x.y.z]

Người dùng gọi /release là đã đồng ý push, tạo PR, merge và publish. Dừng và hỏi khi gặp một trong các trường hợp nêu dưới đây.

`.github/workflows/release.yml` làm phần publish: khi `main` có version chưa được gắn tag, nó test, build, deploy, rồi tạo tag và GitHub Release. Không tự tạo tag hay release bằng tay.

## 1. Kiểm tra

- `gh api repos/{owner}/{repo} --jq .permissions.push` phải là `true`. Nếu không, dừng và nhờ người dùng chạy `gh auth switch` sang tài khoản có quyền ghi. Không tự lấy token của tài khoản khác.
- `git fetch origin --tags`
- `git status --short`: nếu có thay đổi chưa commit, hỏi người dùng đưa phần nào vào bản release. Không tự `git add -A`, không stash hay xoá thay đổi.
- Nhánh hiện tại phải chứa `origin/main`; nếu bị tụt lại thì dừng và báo.
- Nếu không có gì mới so với tag gần nhất, dừng và báo.

## 2. Chọn version

- Chưa có tag nào: dùng nguyên version trong `package.json`, không tăng.
- Có tham số: dùng đúng tham số.
- Không có tham số: xem `git log <tag gần nhất>..HEAD` và phần sẽ commit. Có `feat` hoặc game mới thì `minor`, còn lại `patch`. Chỉ dùng `major` khi người dùng yêu cầu.

## 3. Tạo PR

1. `pnpm test && pnpm exec tsc --noEmit && pnpm run build`. Lỗi thì dừng.
2. Tính version mới rồi tạo nhánh `release/vX.Y.Z` từ HEAD.
3. Commit phần người dùng đã chọn (nếu có).
4. `pnpm version <bump> --no-git-tag-version` (bỏ qua nếu giữ nguyên version), commit `chore: release vX.Y.Z` gồm `package.json`. Nếu `package.json` còn thay đổi không được chọn đưa vào release, chỉ stage dòng version.
5. `git push -u origin release/vX.Y.Z`
6. `gh pr create --base main --title "release: vX.Y.Z"`, mô tả liệt kê các thay đổi.

## 4. Merge

- `gh pr checks <số PR> --watch --fail-fast`. Nếu báo chưa có check nào, đợi vài giây rồi chạy lại.
- Check lỗi: dừng, đọc `gh run view <id> --log-failed` và báo. Không merge.
- `gh pr merge <số PR> --squash --delete-branch`.
- Bị chặn vì branch protection: được thêm `--admin` chỉ khi thứ còn chặn là thiếu người duyệt (`gh pr view <số PR> --json reviewDecision` là `REVIEW_REQUIRED`), mọi check đã qua, PR không xung đột, không tụt sau `main`, không còn bình luận review chưa giải quyết và không ai `CHANGES_REQUESTED`. Câu trả lời cuối phải nói là đã merge bằng `--admin`. Trường hợp khác, hoặc tài khoản không có quyền bypass: dừng và báo.

## 5. Publish và xác nhận

1. Tìm run của commit đã squash: `gh run list --workflow release.yml --commit <sha> --json databaseId`, rồi `gh run watch <id> --exit-status`.
2. `gh release view vX.Y.Z` phải tồn tại.
3. URL lấy từ `gh api repos/{owner}/{repo}/pages --jq .html_url`, `curl` phải trả về 200.
4. `git switch main && git pull --ff-only`.
5. Trả lời ngắn: version, link PR, link release, link web.

Deploy lỗi thì chạy lại bằng `gh run rerun <id> --failed`; tag chỉ được tạo sau khi deploy xong.
