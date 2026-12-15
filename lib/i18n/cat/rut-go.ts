// Bản dịch chữ của game "rut-go" (en, zh, ja). Khoá là câu tiếng Việt gốc.
import type { Cat } from '.';

export default {
  "Tháp 18 tầng, mỗi tầng 3 thanh. Tới lượt, rút một thanh dưới tầng đầy cao nhất, nó tự được đặt lên nóc.": ["An 18-level tower with 3 sticks per level. On your turn pull a stick from below the highest full level; it goes on top automatically.","18 层的塔，每层 3 根木条。轮到你，从最高的满层之下抽一根，它会自动放到塔顶。","18段のタワー、各段に3本。自分の番に、一番上の満杯の段より下から1本抜くと、自動で一番上に置かれます。"],
  "Giữ thanh gỗ và kéo ngang thật từ từ. Giật mạnh tay thì tháp lung lay nhiều.": ["Hold the stick and pull it out sideways very slowly. Yank it and the tower wobbles a lot.","按住木条，非常缓慢地横着抽出。猛地一拽，塔会摇晃得厉害。","棒を押さえて、とてもゆっくり横に引きます。急に引くとタワーが大きく揺れます。"],
  "Một tầng chỉ còn một thanh bên, hoặc tháp lung lay quá mức, là đổ. Ai làm đổ thì thua.": ["If a level is left with only one side stick, or the tower wobbles too much, it falls. Whoever topples it loses.","如果某层只剩一根边上的木条，或塔摇晃过度，就倒了。谁弄倒谁输。","段に端の1本しか残らない、またはタワーが揺れすぎると倒れます。倒した人の負け。"],
  "Làm đổ tháp!": ["Tower down!","塔倒了！","タワーが倒れた！"],
  "Kéo một thanh ra": ["Pull a stick out","抽出一根木条","棒を1本引き抜く"],
  "Đang rút…": ["Pulling…","正在抽…","引いています…"],
  "Xếp lại": ["Rebuild","重新堆","積み直す"],
  "Độ lung lay": ["Wobble","摇晃度","ぐらつき"],
  "Tháp gỗ": ["Wooden tower","木塔","木のタワー"],
  "Rút gỗ": ["Pull the Sticks","抽木条","棒抜きタワー"],
} satisfies Cat;
