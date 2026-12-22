# offline-and-updates

## Purpose
App cài được, chơi offline và tự nhận bản mới. Spec ghi hành vi người dùng thấy được.

## Requirements

### Requirement: Chơi offline
Bản phát hành SHALL tải trước mọi file và phục vụ từ cache; cần HTTPS và một lần tải thành công.

#### Scenario: Mất mạng sau lần đầu
- **WHEN** mở app
- **THEN** chơi được trên một máy

### Requirement: Cài bản mới nguyên vẹn
Service worker mới MUST chỉ kích hoạt khi mọi file đúng mã hash; file không đổi chép từ cache cũ.

#### Scenario: CDN trả file cũ
- **WHEN** hash không khớp
- **THEN** không cài, bản đang dùng còn nguyên

### Requirement: Tự áp bản mới
Khi bản mới nắm quyền app SHALL tải lại, ván đang chơi vẫn còn.

#### Scenario: Có release
- **WHEN** app đang mở và có mạng
- **THEN** chuyển sang bản mới
