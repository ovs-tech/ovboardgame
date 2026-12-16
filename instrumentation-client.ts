// Next chạy file này trên trình duyệt trước khi app khởi động.
import { startFirebase, trackPage } from './lib/firebase';

startFirebase();

export const onRouterTransitionStart = (url: string) => trackPage(url);
