/** Vị khách lạ ghé đảo: khoảng 1/5 số ngày, kể 1 điều thú vị và tặng 1 bụi sao */
import { seededUnit } from "@/lib/rewards";

export interface Visitor {
  emoji: string;
  nameVi: string;
  en: string;
  vi: string;
}

export const VISITORS: Visitor[] = [
  { emoji: "🦥", nameVi: "Lười", en: "Sloths move so slowly that tiny plants can grow on their fur.", vi: "Con lười chậm đến mức rêu nhỏ mọc được trên bộ lông của nó." },
  { emoji: "🦩", nameVi: "Hồng hạc", en: "Flamingos are pink because of the food they eat.", vi: "Hồng hạc có màu hồng là nhờ thức ăn chúng ăn." },
  { emoji: "🐨", nameVi: "Gấu túi", en: "Koalas sleep up to 20 hours a day.", vi: "Gấu túi ngủ tới 20 tiếng mỗi ngày." },
  { emoji: "🦦", nameVi: "Rái cá", en: "Sea otters hold hands while they sleep so they don't float away.", vi: "Rái cá biển nắm tay nhau khi ngủ để không bị trôi mất." },
  { emoji: "🐌", nameVi: "Ốc sên", en: "A snail can sleep for three years.", vi: "Ốc sên có thể ngủ một mạch tới ba năm." },
  { emoji: "🦔", nameVi: "Nhím", en: "A baby hedgehog is called a hoglet.", vi: "Nhím con trong tiếng Anh gọi là \"hoglet\"." },
  { emoji: "🐙", nameVi: "Bạch tuộc", en: "An octopus can change colour in less than a second.", vi: "Bạch tuộc đổi màu chưa tới một giây." },
  { emoji: "🦉", nameVi: "Cú mèo", en: "A group of owls is called a parliament.", vi: "Một đàn cú trong tiếng Anh gọi là \"parliament\"." },
  { emoji: "🐝", nameVi: "Ong", en: "Bees have five eyes.", vi: "Ong có tới năm con mắt." },
  { emoji: "🦒", nameVi: "Hươu cao cổ", en: "Giraffes only need about two hours of sleep a day.", vi: "Hươu cao cổ chỉ cần ngủ khoảng hai tiếng mỗi ngày." },
  { emoji: "🐧", nameVi: "Chim cánh cụt", en: "Some penguins give pebbles as presents.", vi: "Một số loài chim cánh cụt tặng nhau viên sỏi làm quà." },
  { emoji: "🦘", nameVi: "Chuột túi", en: "Kangaroos cannot walk backwards.", vi: "Chuột túi không thể đi lùi." },
  { emoji: "🐳", nameVi: "Cá voi", en: "The songs of some whales can travel hundreds of kilometres.", vi: "Tiếng hát của một số loài cá voi vang xa hàng trăm cây số." },
  { emoji: "🦜", nameVi: "Vẹt", en: "Some parrots can learn more than 100 words.", vi: "Một số con vẹt học được hơn 100 từ." },
  { emoji: "🐢", nameVi: "Rùa", en: "Some tortoises can live for more than 150 years.", vi: "Có loài rùa sống được hơn 150 năm." },
  { emoji: "🦋", nameVi: "Bướm", en: "Monarch butterflies fly thousands of kilometres every year.", vi: "Bướm vua bay hàng nghìn cây số mỗi năm." },
];

export const VISITOR_CHANCE = 0.2;

/** Hôm nay có khách không (máy chủ và trình duyệt tính giống nhau) */
export function visitorFor(code: string, memberId: string, date: string): Visitor | null {
  const seed = `${code}:${memberId}:${date}:visitor`;
  if (seededUnit(seed) >= VISITOR_CHANCE) return null;
  return VISITORS[Math.floor(seededUnit(`${seed}:who`) * VISITORS.length) % VISITORS.length];
}
