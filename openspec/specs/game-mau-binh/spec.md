# game-mau-binh

## Purpose
Mậu binh 2–4 người, 13 lá xếp ba chi 3-5-5. Spec ghi luật và cách chơi game này trong app.

## Requirements

### Requirement: Xếp bài
Mọi người SHALL xếp đồng thời và nộp; bài binh lủng MUST bị từ chối.

#### Scenario: Chi trước mạnh hơn chi sau
- **WHEN** nộp bài
- **THEN** không nhận

### Requirement: Tính điểm
Từng cặp SHALL so từng chi ±1, thắng cả ba chi thì gấp đôi; điểm cộng dồn qua ván.

#### Scenario: So xong
- **WHEN** cả bàn đã nộp
- **THEN** tổng điểm thay đổi bằng 0
