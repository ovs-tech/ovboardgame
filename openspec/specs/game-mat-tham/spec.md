# game-mat-tham

## Purpose
Mật thám 2–4 người: đoán dãy số của nhau với 24 thẻ 0–11 đen trắng.

## Requirements

### Requirement: Dãy thẻ
Hai người mỗi người 4 thẻ, nhiều hơn mỗi người 3; dãy SHALL xếp tăng dần, đen trước trắng khi bằng số.

#### Scenario: Thẻ mới
- **WHEN** chèn vào dãy
- **THEN** đúng vị trí

### Requirement: Đoán
Rút thẻ rồi đoán số một thẻ úp của đối thủ; đúng thì được đoán tiếp hoặc dừng, sai thì thẻ vừa rút MUST bị lật.

#### Scenario: Hết chồng rút mà đoán sai
- **WHEN** không có thẻ rút
- **THEN** lật một thẻ của mình

### Requirement: Thắng
Người cuối còn thẻ úp SHALL thắng.

#### Scenario: Bị lật hết
- **WHEN** thẻ cuối bị đoán trúng
- **THEN** bị loại
