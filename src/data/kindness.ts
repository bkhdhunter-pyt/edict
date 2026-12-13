/**
 * Việc tốt mỗi ngày (ngoài màn hình) + Cây Yêu Thương của gia đình.
 * Mỗi việc tốt có một câu tiếng Anh ngắn để bé vừa làm vừa học.
 */

export type DeedCategory = "home" | "family" | "school" | "nature" | "community";

export interface GoodDeed {
  id: string;
  category: DeedCategory;
  emoji: string;
  en: string;
  vi: string;
}

export const DEED_CATEGORY_VI: Record<DeedCategory, string> = {
  home: "Việc nhà",
  family: "Gia đình",
  school: "Trường lớp",
  nature: "Thiên nhiên",
  community: "Mọi người xung quanh",
};

export const GOOD_DEEDS: GoodDeed[] = [
  { id: "table", category: "home", emoji: "🍽️", en: "Help set the table for dinner.", vi: "Phụ dọn bàn ăn tối." },
  { id: "dishes", category: "home", emoji: "🧽", en: "Wash your own bowl and cup after eating.", vi: "Tự rửa bát và cốc của mình sau khi ăn." },
  { id: "bed", category: "home", emoji: "🛏️", en: "Make your bed in the morning.", vi: "Gấp chăn, dọn giường buổi sáng." },
  { id: "toys", category: "home", emoji: "🧸", en: "Put your toys and books back in their places.", vi: "Cất đồ chơi và sách vở về đúng chỗ." },
  { id: "sweep", category: "home", emoji: "🧹", en: "Sweep the floor of one room.", vi: "Quét nhà một phòng." },
  { id: "laundry", category: "home", emoji: "👕", en: "Help fold the clean clothes.", vi: "Phụ gấp quần áo sạch." },
  { id: "shoes", category: "home", emoji: "👟", en: "Line up the family's shoes neatly.", vi: "Xếp giày dép cả nhà ngay ngắn." },
  { id: "grandparents", category: "family", emoji: "☎️", en: "Call your grandparents and ask how they are.", vi: "Gọi điện hỏi thăm ông bà." },
  { id: "hug", category: "family", emoji: "🤗", en: "Give your mum or dad a hug and say 'I love you'.", vi: "Ôm bố hoặc mẹ và nói \"Con yêu bố/mẹ\"." },
  { id: "water", category: "family", emoji: "🥤", en: "Bring a glass of water to someone who is tired.", vi: "Mang cốc nước cho người thân đang mệt." },
  { id: "sibling", category: "family", emoji: "🧒", en: "Help your brother or sister with something.", vi: "Giúp anh chị em một việc." },
  { id: "thanks-cook", category: "family", emoji: "🍲", en: "Say 'Thank you for the meal' to the person who cooked.", vi: "Cảm ơn người đã nấu bữa ăn." },
  { id: "card", category: "family", emoji: "💌", en: "Draw a small card for someone in your family.", vi: "Vẽ một tấm thiệp nhỏ tặng người thân." },
  { id: "massage", category: "family", emoji: "💆", en: "Give a short shoulder massage to a grandparent or parent.", vi: "Đấm lưng, bóp vai cho ông bà hoặc bố mẹ." },
  { id: "thanks-teacher", category: "school", emoji: "🧑‍🏫", en: "Say 'Thank you, teacher!' in English after class.", vi: "Nói \"Thank you, teacher!\" sau giờ học." },
  { id: "help-friend", category: "school", emoji: "✏️", en: "Lend a pencil or help a classmate who needs it.", vi: "Cho bạn mượn bút hoặc giúp bạn đang cần." },
  { id: "new-friend", category: "school", emoji: "👋", en: "Play with someone who is alone.", vi: "Rủ một bạn đang ngồi một mình cùng chơi." },
  { id: "clean-class", category: "school", emoji: "🗑️", en: "Pick up rubbish in your classroom.", vi: "Nhặt rác trong lớp học." },
  { id: "praise", category: "school", emoji: "🌟", en: "Say something nice about a friend's work.", vi: "Khen một điều tốt về bài làm của bạn." },
  { id: "sorry", category: "school", emoji: "🤝", en: "Say sorry if you hurt someone, and make up.", vi: "Xin lỗi nếu lỡ làm bạn buồn và làm lành." },
  { id: "plant", category: "nature", emoji: "🪴", en: "Water a plant.", vi: "Tưới một chậu cây." },
  { id: "lights", category: "nature", emoji: "💡", en: "Turn off the lights and fan when you leave a room.", vi: "Tắt đèn, tắt quạt khi ra khỏi phòng." },
  { id: "tap", category: "nature", emoji: "🚰", en: "Turn off the tap while brushing your teeth.", vi: "Khoá vòi nước khi đánh răng." },
  { id: "sort-trash", category: "nature", emoji: "♻️", en: "Put plastic bottles and paper in the recycling.", vi: "Phân loại chai nhựa, giấy để tái chế." },
  { id: "bag", category: "nature", emoji: "👜", en: "Bring a cloth bag when shopping with your family.", vi: "Mang túi vải khi đi chợ cùng gia đình." },
  { id: "pet", category: "nature", emoji: "🐾", en: "Feed a pet or give it fresh water.", vi: "Cho thú cưng ăn hoặc thay nước sạch." },
  { id: "neighbour", category: "community", emoji: "🏘️", en: "Greet your neighbours with a smile.", vi: "Chào hàng xóm với nụ cười." },
  { id: "elder", category: "community", emoji: "👵", en: "Help an older person carry something.", vi: "Giúp người lớn tuổi xách đồ." },
  { id: "share-food", category: "community", emoji: "🍊", en: "Share a snack with a friend.", vi: "Chia quà vặt với bạn." },
  { id: "donate", category: "community", emoji: "📚", en: "Give an old book or toy to someone who needs it.", vi: "Tặng sách hoặc đồ chơi cũ cho bạn cần hơn." },
];

const BY_ID = new Map(GOOD_DEEDS.map((d) => [d.id, d]));
export function findDeed(id: string): GoodDeed | undefined {
  return BY_ID.get(id);
}

function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** 3 gợi ý việc tốt hôm nay, khác nhau theo ngày và theo bé */
export function deedSuggestions(date: string, who: string, count = 3): GoodDeed[] {
  const list = [...GOOD_DEEDS];
  let h = hashString(`${date}:${who}`);
  const out: GoodDeed[] = [];
  while (out.length < count && list.length > 0) {
    h = (Math.imul(h, 1103515245) + 12345) >>> 0;
    out.push(list.splice(h % list.length, 1)[0]);
  }
  return out;
}

/** Mỗi bé tự báo tối đa bấy nhiêu việc tốt một ngày */
export const MAX_DEEDS_PER_DAY = 3;
/** Ghép đủ số mảnh này thành 1 thẻ Trái tim vàng */
export const HEART_PIECES_PER_CARD = 3;
/** Tiền vàng cho mỗi việc tốt được bố mẹ xác nhận */
export const DEED_COINS = 1;

/* ---------- Cây Yêu Thương ---------- */

export interface TreeStage {
  leaves: number;
  nameVi: string;
  emoji: string;
}

export const TREE_STAGES: TreeStage[] = [
  { leaves: 0, nameVi: "Hạt giống", emoji: "🌰" },
  { leaves: 1, nameVi: "Mầm non", emoji: "🌱" },
  { leaves: 5, nameVi: "Cây con", emoji: "🌿" },
  { leaves: 15, nameVi: "Cây nhỏ", emoji: "🌳" },
  { leaves: 30, nameVi: "Cây lớn", emoji: "🌳" },
  { leaves: 60, nameVi: "Cây ra hoa", emoji: "🌸" },
  { leaves: 100, nameVi: "Cây kết trái", emoji: "🍊" },
  { leaves: 200, nameVi: "Cây cổ thụ", emoji: "🏞️" },
];

export function treeStageIndex(leaves: number): number {
  let idx = 0;
  TREE_STAGES.forEach((s, i) => {
    if (leaves >= s.leaves) idx = i;
  });
  return idx;
}

export type Season = "spring" | "summer" | "autumn" | "winter";
export const SEASON_VI: Record<Season, string> = {
  spring: "Mùa xuân",
  summer: "Mùa hạ",
  autumn: "Mùa thu",
  winter: "Mùa đông",
};

export function seasonOf(date: string): Season {
  const m = Number(date.slice(5, 7));
  if (m >= 2 && m <= 4) return "spring";
  if (m >= 5 && m <= 7) return "summer";
  if (m >= 8 && m <= 10) return "autumn";
  return "winter";
}
