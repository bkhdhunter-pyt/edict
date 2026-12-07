import type { UnitLesson } from "./types";

/** Bài học lớp 6 — nội dung tự soạn theo chủ điểm sách Global Success 6 */
export const GRADE_6_LESSONS: UnitLesson[] = [
  {
    u: 1,
    grammar: {
      title: "Hiện tại đơn và hiện tại tiếp diễn",
      patterns: [
        ["S + V(s/es) ... (usually, every day)", "Hiện tại đơn: thói quen, việc lặp đi lặp lại."],
        ["S + am/is/are + V-ing ... (now, at the moment)", "Hiện tại tiếp diễn: việc đang diễn ra lúc nói."],
      ],
      dialogues: [
        ["What do you usually do at break time?", "I usually play in the playground.", "Giờ ra chơi bạn thường làm gì?", "Mình thường chơi ở sân chơi.", "I usually playing in the playground."],
        ["What are you doing now?", "I'm doing my maths homework.", "Bây giờ bạn đang làm gì?", "Mình đang làm bài tập Toán.", "I do my maths homework yesterday."],
        ["Do you have a calculator?", "Yes, I do. Here you are.", "Bạn có máy tính bỏ túi không?", "Có. Của bạn đây.", "Yes, I does. Here you are."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "Âm /ɑː/ và /ʌ/",
      tip: "/ɑː/ là âm “a” dài, mở rộng miệng (art, party). /ʌ/ là âm ngắn, gần giống “ă” (lunch, Monday).",
      groups: [
        ["/ɑː/ (art)", ["art", "smart", "large", "party", "father"]],
        ["/ʌ/ (lunch)", ["lunch", "Monday", "brother", "study", "subject"]],
      ],
    },
  },
  {
    u: 2,
    grammar: {
      title: "Sở hữu cách và giới từ chỉ nơi chốn",
      patterns: [
        ["Danh từ + 's + danh từ (Mai's room)", "Sở hữu cách: đồ vật thuộc về ai."],
        ["There is a/an + N / There are + Ns + in/on/under/behind/between/next to", "Tả đồ vật trong nhà ở đâu."],
      ],
      dialogues: [
        ["Where is the cat?", "It's behind the sofa.", "Con mèo ở đâu?", "Nó ở phía sau ghế sofa.", "It's behind of the sofa."],
        ["Is there a fridge in your kitchen?", "Yes, there is.", "Trong bếp nhà bạn có tủ lạnh không?", "Có.", "Yes, there are."],
        ["Whose bedroom is this?", "It's my brother's bedroom.", "Đây là phòng ngủ của ai?", "Đó là phòng ngủ của anh trai mình.", "It's my brother bedroom's."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "Đuôi -s/-es: /s/, /z/, /ɪz/",
      tip: "Đọc /s/ sau âm p, t, k, f (lamps); đọc /ɪz/ sau âm s, z, sh, ch, dge (houses); các trường hợp còn lại đọc /z/ (beds).",
      groups: [
        ["/s/ (lamps)", ["lamps", "desks", "cups", "flats", "sinks"]],
        ["/z/ (beds)", ["beds", "rooms", "chairs", "tables", "windows"]],
        ["/ɪz/ (houses)", ["houses", "fridges", "dishes", "boxes", "glasses"]],
      ],
    },
  },
  {
    u: 3,
    grammar: {
      title: "Tả bạn bè; hiện tại tiếp diễn cho kế hoạch",
      patterns: [
        ["S + is/are + tính từ / S + has/have + tóc, mắt...", "Tả tính cách và ngoại hình."],
        ["S + am/is/are + V-ing + this Sunday / tomorrow", "Nói về kế hoạch đã sắp xếp trong tương lai gần."],
      ],
      dialogues: [
        ["What is your best friend like?", "Mai is kind and creative.", "Bạn thân của bạn là người thế nào?", "Mai tốt bụng và sáng tạo.", "Mai is kindly and creative."],
        ["What does Tom look like?", "Tom has short hair and big eyes.", "Tom trông như thế nào?", "Tom có tóc ngắn và mắt to.", "Tom have short hair and big eyes."],
        ["What are you doing this Sunday?", "We're going on a picnic.", "Chủ nhật này các bạn sẽ làm gì?", "Chúng mình sẽ đi dã ngoại.", "We went on a picnic last year."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "Âm /b/ và /p/",
      tip: "/p/ và /b/ đều mím môi rồi bật hơi. /p/ bật mạnh, không rung cổ họng; /b/ nhẹ hơn và rung cổ họng.",
      groups: [
        ["/b/ (book)", ["book", "big", "blue", "birthday", "board"]],
        ["/p/ (picnic)", ["picnic", "pen", "play", "park", "purple"]],
      ],
    },
  },
  {
    u: 4,
    grammar: {
      title: "So sánh hơn của tính từ",
      patterns: [
        ["Tính từ ngắn: adj-er + than (bigger than, noisier than)", "So sánh hơn với tính từ 1 âm tiết hoặc tận cùng -y."],
        ["Tính từ dài: more + adj + than (more peaceful than)", "So sánh hơn với tính từ từ 2 âm tiết trở lên."],
      ],
      dialogues: [
        ["Is the city noisier than the village?", "Yes, it is. It's much noisier.", "Thành phố có ồn hơn làng quê không?", "Có. Ồn hơn nhiều.", "Yes, it is. It's more noisier."],
        ["Which is more peaceful, the city or the countryside?", "The countryside is more peaceful.", "Thành phố hay nông thôn yên bình hơn?", "Nông thôn yên bình hơn.", "The countryside is peacefuler."],
        ["How can I get to the railway station?", "Go straight and turn left.", "Mình đến nhà ga bằng cách nào?", "Đi thẳng rồi rẽ trái.", "Going straight and turning left."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "Âm /ɪ/ và /iː/",
      tip: "/ɪ/ ngắn và thả lỏng (big, city). /iː/ dài, kéo môi sang hai bên như đang cười (street, clean).",
      groups: [
        ["/ɪ/ (big)", ["big", "city", "fish", "sit", "ship"]],
        ["/iː/ (street)", ["street", "clean", "cheap", "sea", "green"]],
      ],
    },
  },
  {
    u: 5,
    grammar: {
      title: "must / mustn't; danh từ đếm được và không đếm được",
      patterns: [
        ["You must + V / You mustn't + V", "must: bắt buộc phải làm; mustn't: không được làm."],
        ["a/an + N đếm được số ít; some + N không đếm được / Ns", "a torch, some water, some backpacks."],
      ],
      dialogues: [
        ["What must we bring to the cave?", "We must bring a torch.", "Chúng ta phải mang gì vào hang?", "Chúng ta phải mang đèn pin.", "We must to bring a torch."],
        ["Can I swim in this river?", "No, you mustn't. It's dangerous.", "Mình bơi ở con sông này được không?", "Không được. Nguy hiểm lắm.", "Yes, you must. It's dangerous."],
        ["What is Ha Long Bay famous for?", "It's famous for its beautiful islands.", "Vịnh Hạ Long nổi tiếng vì điều gì?", "Vịnh nổi tiếng vì những hòn đảo đẹp.", "It's famous of its beautiful islands."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "Âm /t/ và /st/",
      tip: "/st/ là hai âm đọc liền nhau: s kéo nhẹ rồi bật t (stone, forest). Đừng quên âm /s/ nhé!",
      groups: [
        ["/t/ (ten)", ["ten", "tent", "take", "ticket", "town"]],
        ["/st/ (stone)", ["stone", "stay", "best", "forest", "first"]],
      ],
    },
  },
  {
    u: 6,
    grammar: {
      title: "should / shouldn't; some / any",
      patterns: [
        ["S + should / shouldn't + V", "Khuyên nên hoặc không nên làm gì."],
        ["some trong câu khẳng định; any trong câu hỏi và câu phủ định", "We have some peach flowers. Do you have any lucky money?"],
      ],
      dialogues: [
        ["What should we do at Tet?", "We should visit our relatives.", "Dịp Tết chúng ta nên làm gì?", "Chúng ta nên đi thăm họ hàng.", "We should visiting our relatives."],
        ["Should I sweep the floor on the first day?", "No, you shouldn't. It's bad luck.", "Mùng Một mình có nên quét nhà không?", "Không nên. Như vậy là không may.", "Yes, you should. It's bad luck."],
        ["Do we have any peach flowers?", "Yes, we have some.", "Nhà mình có cành hoa đào nào không?", "Có, nhà mình có vài cành.", "Yes, we have any."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "Âm /s/ và /ʃ/",
      tip: "/s/ như tiếng rắn “xì” (sweet). /ʃ/ chu môi ra như khi bảo ai đó “suỵt” (wish, should).",
      groups: [
        ["/s/ (sweet)", ["sweet", "sing", "celebrate", "rice", "seven"]],
        ["/ʃ/ (wish)", ["wish", "shopping", "should", "special", "sugar"]],
      ],
    },
  },
  {
    u: 7,
    grammar: {
      title: "Từ để hỏi; liên từ and, but, so, because",
      patterns: [
        ["What / When / Where / Who / How often + trợ động từ + S + V?", "Hỏi thông tin về chương trình TV."],
        ["Câu 1 + and / but / so / because + câu 2", "Nối hai ý: và, nhưng, vì vậy, bởi vì."],
      ],
      dialogues: [
        ["What's your favourite TV programme?", "It's a game show for kids.", "Chương trình TV bạn thích nhất là gì?", "Đó là một trò chơi truyền hình cho thiếu nhi.", "It's game show a for kids."],
        ["How often do you watch TV?", "I watch TV twice a week.", "Bạn có hay xem TV không?", "Mình xem TV hai lần một tuần.", "I watch TV two times in week."],
        ["Why do you like that channel?", "Because it has many educational programmes.", "Sao bạn thích kênh đó?", "Vì kênh đó có nhiều chương trình bổ ích.", "So it has many educational programmes."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "Âm /θ/ và /ð/",
      tip: "Đặt đầu lưỡi giữa hai hàm răng. /θ/ chỉ thổi hơi, không rung (think). /ð/ rung cổ họng (this, mother).",
      groups: [
        ["/θ/ (think)", ["think", "thank", "three", "thirsty", "birthday"]],
        ["/ð/ (this)", ["this", "there", "mother", "weather", "those"]],
      ],
    },
  },
  {
    u: 8,
    grammar: {
      title: "Quá khứ đơn; câu mệnh lệnh",
      patterns: [
        ["S + V-ed / V cột 2 ... (yesterday, last week)", "Kể việc đã xảy ra và kết thúc trong quá khứ."],
        ["V + ... / Don't + V + ...", "Câu mệnh lệnh: bảo ai làm hoặc đừng làm gì."],
      ],
      dialogues: [
        ["Did you watch the marathon yesterday?", "Yes, I did. It was fantastic.", "Hôm qua bạn có xem cuộc thi chạy marathon không?", "Có. Tuyệt lắm.", "Yes, I watched. It is fantastic."],
        ["What sport did you play last weekend?", "I played badminton with my dad.", "Cuối tuần trước bạn chơi môn thể thao gì?", "Mình chơi cầu lông với bố.", "I play badminton with my dad tomorrow."],
        ["What are the rules in the gym?", "Wear sports shoes. Don't run inside.", "Phòng tập có những quy định gì?", "Đi giày thể thao. Không chạy trong phòng.", "Wearing sports shoes. Not run inside."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "Âm /e/ và /æ/",
      tip: "/e/ mở miệng vừa, giống “e” (bed). /æ/ mở miệng rộng hơn, giữa “a” và “e” (cat, racket).",
      groups: [
        ["/e/ (bed)", ["bed", "tennis", "red", "pen", "get"]],
        ["/æ/ (cat)", ["cat", "racket", "match", "bag", "hat"]],
      ],
    },
  },
  {
    u: 9,
    grammar: {
      title: "Hiện tại hoàn thành (đã từng); đại từ sở hữu",
      patterns: [
        ["Have you ever + V3/ed? – Yes, I have. / No, I haven't.", "Hỏi ai đó đã từng làm gì chưa."],
        ["mine, yours, his, hers, ours, theirs", "Đại từ sở hữu thay cho “tính từ sở hữu + danh từ”."],
      ],
      dialogues: [
        ["Have you ever been to Paris?", "Yes, I have. It's very beautiful.", "Bạn đã từng đến Paris chưa?", "Rồi. Nơi đó đẹp lắm.", "Yes, I did. It's very beautiful."],
        ["Is this postcard yours?", "No, it isn't. Mine is blue.", "Tấm bưu thiếp này của bạn à?", "Không phải. Của mình màu xanh.", "No, it isn't. My is blue."],
        ["What is Sydney famous for?", "It's famous for its opera house.", "Sydney nổi tiếng vì điều gì?", "Thành phố nổi tiếng vì nhà hát opera.", "It's famous for it's opera house."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "Âm /əʊ/ và /aʊ/",
      tip: "/əʊ/ bắt đầu từ “ơ” rồi tròn môi thành “u” (go, phone). /aʊ/ bắt đầu từ “a” rồi chuyển sang “u” (town, tower).",
      groups: [
        ["/əʊ/ (go)", ["go", "old", "postcard", "boat", "phone"]],
        ["/aʊ/ (town)", ["town", "tower", "house", "crowded", "mountain"]],
      ],
    },
  },
  {
    u: 10,
    grammar: {
      title: "will và might cho tương lai",
      patterns: [
        ["S + will + V", "Dự đoán chắc chắn hơn về tương lai."],
        ["S + might + V", "Có thể sẽ xảy ra, nhưng chưa chắc chắn."],
      ],
      dialogues: [
        ["What will your future house be like?", "It will be a smart home.", "Ngôi nhà tương lai của bạn sẽ thế nào?", "Đó sẽ là một ngôi nhà thông minh.", "It will is a smart home."],
        ["Will robots do the housework?", "Yes, they will.", "Người máy sẽ làm việc nhà chứ?", "Có, chúng sẽ làm.", "Yes, they do."],
        ["Where might you live in the future?", "I might live in a skyscraper.", "Trong tương lai bạn có thể sống ở đâu?", "Có thể mình sẽ sống trong một toà nhà chọc trời.", "I might lives in a skyscraper."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "Cụm âm /dr/ và /tr/",
      tip: "Đọc liền hai âm, không chêm âm “ơ” vào giữa. /dr/ rung cổ họng (dream). /tr/ bật hơi mạnh (tree).",
      groups: [
        ["/dr/ (dream)", ["dream", "drink", "dress", "draw", "dryer"]],
        ["/tr/ (tree)", ["tree", "train", "travel", "trip", "true"]],
      ],
    },
  },
  {
    u: 11,
    grammar: {
      title: "Câu điều kiện loại 1",
      patterns: [
        ["If + S + V(hiện tại), S + will + V", "Nếu điều kiện xảy ra thì kết quả sẽ xảy ra."],
        ["S + can / should + V + to help the environment", "Nói việc làm để bảo vệ môi trường."],
      ],
      dialogues: [
        ["What will happen if we recycle more?", "We will have less rubbish.", "Điều gì sẽ xảy ra nếu chúng ta tái chế nhiều hơn?", "Chúng ta sẽ có ít rác hơn.", "We will having less rubbish."],
        ["What can we do with old plastic bottles?", "We can reuse them as flower pots.", "Chúng ta có thể làm gì với chai nhựa cũ?", "Có thể dùng lại chúng làm chậu hoa.", "We can reuse it as a flower pots."],
        ["Should we use plastic bags?", "No. We should use reusable bags.", "Chúng ta có nên dùng túi ni-lông không?", "Không. Chúng ta nên dùng túi dùng lại được.", "Yes. We should use more plastic bags."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "Âm /ʊ/ và /uː/",
      tip: "/ʊ/ ngắn, môi hơi tròn (book, good). /uː/ dài, chu tròn môi (food, reuse).",
      groups: [
        ["/ʊ/ (book)", ["book", "good", "look", "cook", "foot"]],
        ["/uː/ (food)", ["food", "reuse", "blue", "June", "choose"]],
      ],
    },
  },
  {
    u: 12,
    grammar: {
      title: "can / could – khả năng ở hiện tại và quá khứ",
      patterns: [
        ["S + can / can't + V", "Khả năng ở hiện tại."],
        ["S + could / couldn't + V", "Khả năng trong quá khứ."],
      ],
      dialogues: [
        ["What can home robots do?", "They can clean the house and cook.", "Người máy gia đình làm được gì?", "Chúng có thể dọn nhà và nấu ăn.", "They can cleaning the house and cook."],
        ["Could robots talk to people in the past?", "No, they couldn't.", "Ngày xưa người máy có nói chuyện với người được không?", "Không, chúng không thể.", "Yes, they couldn't."],
        ["Can your robot water the plants?", "Yes, it can.", "Người máy của bạn có tưới cây được không?", "Có, nó làm được.", "Yes, it does can."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "Âm /ɔɪ/ và /aɪ/",
      tip: "/ɔɪ/ bắt đầu từ “o” rồi chuyển sang “i” (boy, toy). /aɪ/ bắt đầu từ “a” rồi chuyển sang “i” (like, fly).",
      groups: [
        ["/ɔɪ/ (boy)", ["boy", "toy", "noise", "enjoy", "point"]],
        ["/aɪ/ (like)", ["like", "write", "kite", "guide", "fly"]],
      ],
    },
  },
];
