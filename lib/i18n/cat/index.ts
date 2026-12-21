// Bản dịch chữ trong game, gom từ các tệp theo từng game. Khoá là câu tiếng Việt gốc (xem `tr`);
// giá trị là [en, zh, ja]. Thêm game mới thì thêm tệp rồi nạp ở đây.
import c_ascii from './ascii';
import c_caro_thuyen from './caro-thuyen';
import c_bai_cao from './bai-cao';
import c_bom_hen_gio from './bom-hen-gio';
import c_ca_ngua from './ca-ngua';
import c_cho_noi from './cho-noi';
import c_cat_te from './cat-te';
import c_co_tuong from './co-tuong';
import c_co_vua from './co-vua';
import c_dao_hoang from './dao-hoang';
import c_dau_sung from './dau-sung';
import c_ghep_dat from './ghep-dat';
import c_giu_ai from './giu-ai';
import c_ky_quan from './ky-quan';
import c_lap_ban from './lap-ban';
import c_lat_gach from './lat-gach';
import c_lieng from './lieng';
import c_lo_to from './lo-to';
import c_ma_soi from './ma-soi';
import c_mam_com from './mam-com';
import c_mat_danh from './mat-danh';
import c_mat_tham from './mat-tham';
import c_mau_binh from './mau-binh';
import c_noi_gian from './noi-gian';
import c_o_an_quan from './o-an-quan';
import c_pho_cho from './pho-cho';
import c_phom from './phom';
import c_result from './result';
import c_rut_go from './rut-go';
import c_sac_mau from './sac-mau';
import c_song_thanh from './song-thanh';
import c_shared from './shared';
import c_thap_den from './thap-den';
import c_tho_ngoc from './tho-ngoc';
import c_ti_phu from './ti-phu';
import c_tien_len from './tien-len';
import c_tranh_mong from './tranh-mong';
import c_tru_yeu from './tru-yeu';
import c_xi_lat from './xi-lat';
import c_xi_to from './xi-to';

export type Entry = readonly [en: string, zh: string, ja: string];
export type Cat = Record<string, Entry>;

const parts: Cat[] = [c_ascii, c_caro_thuyen, c_bai_cao, c_bom_hen_gio, c_ca_ngua, c_cat_te, c_co_tuong, c_co_vua, c_dao_hoang, c_dau_sung, c_ghep_dat, c_giu_ai, c_ky_quan, c_lap_ban, c_cho_noi, c_lang_nghe, c_lat_gach, c_lieng, c_lo_to, c_ma_soi, c_mam_com, c_mat_danh, c_mat_tham, c_mau_binh, c_noi_gian, c_o_an_quan, c_pho_cho, c_phom, c_result, c_rut_go, c_sac_mau, c_shared, c_song_thanh, c_thap_den, c_tho_ngoc, c_ti_phu, c_tien_len, c_tranh_mong, c_tru_yeu, c_xi_lat, c_xi_to];

export const CATALOG = new Map<string, Entry>(parts.flatMap((p) => Object.entries(p)));
