# game-xi-to

## Purpose
Xì tố 2–6 người, bộ 32 lá từ 7 tới A, tố bằng điểm ảo. Spec ghi luật và cách chơi game này trong app.

## Requirements

### Requirement: Chia và tố
Mỗi người SHALL nhận 2 lá (lá đầu úp), thêm tới 5 lá, tố sau mỗi lần chia; bài ngửa cao nhất nói trước.

#### Scenario: Tố
- **WHEN** đã đủ 3 lần trong vòng
- **THEN** chỉ theo hoặc úp

### Requirement: So bài
Tay SHALL tính theo poker, A-2-3-4-5 là sảnh thứ nhì, sảnh và thùng chỉ tính khi đủ 5 lá.

#### Scenario: Còn từ hai người
- **WHEN** hết vòng cuối
- **THEN** lật bài so
