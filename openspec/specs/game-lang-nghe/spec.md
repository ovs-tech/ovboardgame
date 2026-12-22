# game-lang-nghe

## Purpose
Làng nghề 2–4 người: xây bộ bài và đặt thợ, 8 vòng hoặc 10 điểm.

## Requirements

### Requirement: Đặt thợ hoặc lộ bài
Mỗi người 2 thợ, 5 lá; SHALL đặt lá kèm thợ vào ô cùng dấu, hoặc lộ bài để nghỉ vòng và mua lá bằng sức mua.

#### Scenario: Sai dấu
- **WHEN** chọn ô
- **THEN** không đặt được

### Requirement: Tranh làng
Mỗi vòng so lực (lá cộng 2 mỗi quân); hoà nhất thì các bên nhận giải nhì và SHALL không ai nhận giải kế.

#### Scenario: Lực cao nhất một người
- **WHEN** cuối vòng
- **THEN** nhận giải nhất

### Requirement: Thanh danh và thắng
Thanh danh SHALL tối đa 6, mốc 3 được 1 điểm, cuối ván người dẫn một mình từ 4 thêm 1; hoà so xu cộng gạo.

#### Scenario: Đạt 10 điểm
- **WHEN** cuối vòng
- **THEN** ván kết thúc
