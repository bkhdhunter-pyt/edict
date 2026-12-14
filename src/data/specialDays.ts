/** Ngày đặc biệt: mỗi ngày có một lời chào riêng, vài ngày có quà thêm */
import { SEASON_INFO, activeSeasons } from "@/data/cards";

export interface SpecialDay {
  emoji: string;
  titleVi: string;
  en: string;
  noteVi: string;
  /** Bụi sao nhân mấy lần hôm nay */
  dustMultiplier: number;
}

/** Ngày cố định trong năm (MM-DD) */
const FIXED: Record<string, Omit<SpecialDay, "dustMultiplier">> = {
  "01-01": { emoji: "🎆", titleVi: "Năm mới dương lịch", en: "Happy New Year!", noteVi: "Năm mới, mục tiêu mới — em muốn học thêm điều gì năm nay?" },
  "02-14": { emoji: "💌", titleVi: "Ngày của tình bạn", en: "Be kind to a friend today!", noteVi: "Hãy viết một lời cảm ơn tặng một người bạn nhé." },
  "03-08": { emoji: "💐", titleVi: "Quốc tế Phụ nữ", en: "Happy Women's Day!", noteVi: "Nói lời yêu thương với mẹ, bà và cô giáo: \"I love you, Mom!\"" },
  "03-20": { emoji: "😊", titleVi: "Ngày Quốc tế Hạnh phúc", en: "What makes you happy?", noteVi: "Kể cho Cáo Sao một điều làm em vui hôm nay." },
  "03-22": { emoji: "💧", titleVi: "Ngày Nước thế giới", en: "Save water, save life!", noteVi: "Nhớ khoá vòi nước khi đánh răng nhé." },
  "04-22": { emoji: "🌍", titleVi: "Ngày Trái Đất", en: "Happy Earth Day!", noteVi: "Hôm nay mọi việc tốt cho thiên nhiên đều đáng quý gấp đôi." },
  "04-23": { emoji: "📚", titleVi: "Ngày Sách thế giới", en: "Read a book today!", noteVi: "Đọc một trang sách tiếng Anh hoặc một thẻ Khám phá nhé." },
  "06-01": { emoji: "🎈", titleVi: "Quốc tế Thiếu nhi", en: "Happy Children's Day!", noteVi: "Chúc em một ngày thật vui — hôm nay bụi sao nhân đôi!" },
  "06-05": { emoji: "🌳", titleVi: "Ngày Môi trường thế giới", en: "Plant a tree, love the Earth!", noteVi: "Nhặt một mẩu rác bỏ đúng chỗ là em đã bảo vệ môi trường rồi." },
  "06-28": { emoji: "👨‍👩‍👧", titleVi: "Ngày Gia đình Việt Nam", en: "I love my family!", noteVi: "Hôm nay hãy ôm bố mẹ thật chặt nhé." },
  "09-05": { emoji: "🏫", titleVi: "Ngày khai giảng", en: "Welcome back to school!", noteVi: "Năm học mới, Cáo Sao đồng hành cùng em!" },
  "10-04": { emoji: "🐾", titleVi: "Ngày Động vật thế giới", en: "Be kind to animals!", noteVi: "Bạn đồng hành của em hôm nay vui lắm đấy." },
  "10-20": { emoji: "🌷", titleVi: "Ngày Phụ nữ Việt Nam", en: "Thank you, Mom!", noteVi: "Tặng mẹ một lời chúc bằng tiếng Anh nhé." },
  "10-31": { emoji: "🎃", titleVi: "Halloween", en: "Trick or treat!", noteVi: "Học từ mới: pumpkin (bí ngô), costume (trang phục hoá trang)." },
  "11-20": { emoji: "🍎", titleVi: "Ngày Nhà giáo Việt Nam", en: "Thank you, teacher!", noteVi: "Gửi thầy cô lời cảm ơn: \"Thank you for teaching me!\"" },
  "12-24": { emoji: "🎄", titleVi: "Đêm Giáng sinh", en: "Merry Christmas!", noteVi: "Học từ mới: gift (món quà), snowman (người tuyết)." },
  "12-25": { emoji: "🎁", titleVi: "Giáng sinh", en: "Merry Christmas!", noteVi: "Chúc em một ngày ấm áp bên gia đình." },
};

/** Ngày có quà nhân đôi bụi sao */
const DOUBLE_DUST = new Set(["04-22", "06-01", "10-04", "12-25", "01-01"]);

function weekday(date: string): number {
  return new Date(`${date}T00:00:00Z`).getUTCDay();
}

export function specialDayFor(date: string): SpecialDay | null {
  const md = date.slice(5);
  const fixed = FIXED[md];
  const friday = weekday(date) === 5;
  const mult = DOUBLE_DUST.has(md) || friday ? 2 : 1;
  if (fixed) return { ...fixed, dustMultiplier: mult };
  const seasons = activeSeasons(date);
  if (seasons.includes("tet")) {
    return { emoji: "🧧", titleVi: "Mùa Tết", en: "Happy Lunar New Year!", noteVi: "Album Tết đang mở — rương hôm nay có thể ra thẻ Tết!", dustMultiplier: mult };
  }
  if (seasons.includes("midautumn")) {
    return { emoji: "🏮", titleVi: "Mùa Trung thu", en: "Happy Mid-Autumn Festival!", noteVi: "Album Trung thu đang mở — săn thẻ đèn ông sao nào!", dustMultiplier: mult };
  }
  if (friday) {
    return { emoji: "✨", titleVi: "Thứ Sáu bụi sao", en: "Stardust Friday!", noteVi: "Hôm nay mọi bụi sao em nhận được đều nhân đôi.", dustMultiplier: 2 };
  }
  if (seasons.includes("winter")) {
    return { emoji: "❄️", titleVi: SEASON_INFO.winter.vi, en: "Stay warm and keep learning!", noteVi: "Album Mùa đông diệu kỳ đang mở trong rương.", dustMultiplier: mult };
  }
  return null;
}

export function dustMultiplier(date: string): number {
  return specialDayFor(date)?.dustMultiplier ?? 1;
}
