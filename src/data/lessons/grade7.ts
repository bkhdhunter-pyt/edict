import type { UnitLesson } from "./types";

const S1 = "Nhấn âm 1 (●○)";
const S2 = "Nhấn âm 2 (○●)";

/** Bài học lớp 7 — nội dung tự soạn theo chủ điểm sách Global Success 7 */
export const GRADE_7_LESSONS: UnitLesson[] = [
  {
    u: 1,
    grammar: {
      title: "Động từ chỉ sự yêu thích + V-ing",
      patterns: [
        ["S + love / like / enjoy / hate + V-ing", "Nói mình thích hoặc ghét làm gì."],
        ["What's your hobby? – My hobby is + V-ing / N.", "Hỏi và nói về sở thích."],
      ],
      dialogues: [
        ["What's your hobby?", "My hobby is gardening.", "Sở thích của bạn là gì?", "Sở thích của mình là làm vườn.", "My hobby is garden."],
        ["Do you enjoy making models?", "Yes, I do. It's fun.", "Bạn có thích làm mô hình không?", "Có. Vui lắm.", "Yes, I enjoy make."],
        ["Why do you like horse riding?", "Because it makes me feel free.", "Sao bạn thích cưỡi ngựa?", "Vì nó làm mình thấy tự do.", "Because it makes me feeling free."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "Âm /ə/ và /ɜː/",
      tip: "/ə/ là âm “ơ” rất nhẹ, ngắn, hay nằm ở âm không nhấn (sofa, teacher). /ɜː/ là âm “ơ” dài, rõ (bird, learn).",
      groups: [
        ["/ə/ (sofa)", ["sofa", "teacher", "banana", "collect", "along"]],
        ["/ɜː/ (bird)", ["bird", "work", "learn", "first", "girl"]],
      ],
    },
  },
  {
    u: 2,
    grammar: {
      title: "Lời khuyên giữ sức khoẻ; câu đơn",
      patterns: [
        ["You should / shouldn't + V", "Đưa ra lời khuyên về sức khoẻ."],
        ["S + V + O (câu đơn): I eat a lot of vegetables.", "Câu đơn có một chủ ngữ và một động từ chính."],
      ],
      dialogues: [
        ["What should I do to avoid sunburn?", "You should wear a hat.", "Mình nên làm gì để không bị cháy nắng?", "Bạn nên đội mũ.", "You should wearing a hat."],
        ["I often stay up late.", "You shouldn't do that. Go to bed early.", "Mình hay thức khuya.", "Bạn không nên như vậy. Đi ngủ sớm đi.", "You should do that. Go to bed late."],
        ["How do you keep fit?", "I go jogging every morning.", "Bạn giữ dáng khoẻ mạnh bằng cách nào?", "Mình chạy bộ mỗi sáng.", "I goes jogging every morning."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "Âm /f/ và /v/",
      tip: "Đặt răng trên chạm nhẹ môi dưới. /f/ chỉ thổi hơi (food). /v/ rung cổ họng (very, visit).",
      groups: [
        ["/f/ (food)", ["food", "fit", "fruit", "fresh", "five"]],
        ["/v/ (very)", ["very", "visit", "vitamin", "voice", "have"]],
      ],
    },
  },
  {
    u: 3,
    grammar: {
      title: "Quá khứ đơn – kể việc tình nguyện",
      patterns: [
        ["S + V-ed / V2 + ... (last week, two days ago)", "Kể việc đã làm trong quá khứ."],
        ["Did + S + V? – Yes, S did. / No, S didn't.", "Hỏi ai đó đã làm gì chưa."],
      ],
      dialogues: [
        ["What did you do last weekend?", "I cleaned up the park with my club.", "Cuối tuần trước bạn đã làm gì?", "Mình dọn dẹp công viên với câu lạc bộ.", "I clean up the park with my club tomorrow."],
        ["Did you donate books to the library?", "Yes, I did.", "Bạn đã tặng sách cho thư viện chưa?", "Rồi, mình đã tặng.", "Yes, I donated did."],
        ["Who did you help?", "We helped some elderly people.", "Các bạn đã giúp ai?", "Chúng mình đã giúp một số cụ già.", "We help some elderly people next week."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "Đuôi -ed: /t/, /d/, /ɪd/",
      tip: "Đọc /ɪd/ sau âm t, d (wanted); đọc /t/ sau âm p, k, f, s, sh, ch (helped); các trường hợp còn lại đọc /d/ (cleaned).",
      groups: [
        ["/t/ (helped)", ["helped", "watched", "cooked", "washed", "stopped"]],
        ["/d/ (cleaned)", ["cleaned", "played", "opened", "called", "lived"]],
        ["/ɪd/ (wanted)", ["wanted", "needed", "donated", "visited", "started"]],
      ],
    },
  },
  {
    u: 4,
    grammar: {
      title: "So sánh: (not) as ... as, the same as, different from",
      patterns: [
        ["S1 + is (not) as + adj + as + S2", "So sánh bằng / không bằng."],
        ["S1 + is the same as / different from + S2", "Giống hệt / khác với."],
      ],
      dialogues: [
        ["Is the piano as difficult as the guitar?", "No, it isn't as difficult as the guitar.", "Đàn piano có khó như đàn ghi-ta không?", "Không, không khó bằng đàn ghi-ta.", "No, it isn't as difficult than the guitar."],
        ["Is your painting the same as mine?", "No, it's different from yours.", "Bức tranh của bạn có giống của mình không?", "Không, nó khác với của bạn.", "No, it's different than of yours."],
        ["Who is the most talented musician in your class?", "Nam is. He plays three instruments.", "Ai là người chơi nhạc giỏi nhất lớp bạn?", "Là Nam. Bạn ấy chơi được ba loại nhạc cụ.", "Nam does. He play three instrument."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "Âm /ʃ/ và /ʒ/",
      tip: "Cả hai đều chu môi. /ʃ/ chỉ thổi hơi, không rung (show). /ʒ/ rung cổ họng (television, usually).",
      groups: [
        ["/ʃ/ (show)", ["show", "musician", "shine", "fashion", "wash"]],
        ["/ʒ/ (television)", ["television", "usually", "pleasure", "measure", "vision"]],
      ],
    },
  },
  {
    u: 5,
    grammar: {
      title: "How much / How many; some, a lot of",
      patterns: [
        ["How many + Ns đếm được? / How much + N không đếm được?", "Hỏi số lượng."],
        ["some / a lot of / lots of + N", "Một ít / nhiều."],
      ],
      dialogues: [
        ["How many eggs do we need for the omelette?", "We need three eggs.", "Làm trứng tráng cần mấy quả trứng?", "Cần ba quả trứng.", "We need three egg."],
        ["How much beef do you want?", "I want 300 grams, please.", "Bạn muốn mua bao nhiêu thịt bò?", "Cho mình 300 gam.", "I want three beefs, please."],
        ["What would you like to drink?", "I'd like some mineral water.", "Bạn muốn uống gì?", "Mình muốn uống một ít nước khoáng.", "I'd like a mineral waters."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "Âm /ɒ/ và /ɔː/",
      tip: "/ɒ/ ngắn, mở miệng tròn (hot, shop). /ɔː/ dài hơn, môi tròn hơn (pork, sport).",
      groups: [
        ["/ɒ/ (hot)", ["hot", "shop", "box", "lock", "bottle"]],
        ["/ɔː/ (pork)", ["pork", "fork", "horse", "short", "sport"]],
      ],
    },
  },
  {
    u: 6,
    grammar: {
      title: "Giới từ chỉ thời gian và nơi chốn",
      patterns: [
        ["at + giờ; on + ngày/thứ; in + tháng/năm/buổi", "at 7 o'clock, on Monday, in May, in the morning."],
        ["at / in / on + nơi chốn", "at school, in the lab, on the second floor."],
      ],
      dialogues: [
        ["When does the entrance exam take place?", "It takes place in June.", "Kỳ thi vào trường diễn ra khi nào?", "Kỳ thi diễn ra vào tháng Sáu.", "It takes place on June."],
        ["Where is the science lab?", "It's on the second floor.", "Phòng thí nghiệm khoa học ở đâu?", "Ở tầng hai.", "It's at the second floor of."],
        ["What time do classes start?", "They start at seven o'clock.", "Mấy giờ vào học?", "Bảy giờ vào học.", "They start in seven o'clock."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "Âm /tʃ/ và /dʒ/",
      tip: "/tʃ/ giống “ch” bật hơi, không rung (chair). /dʒ/ giống “ch” nhưng rung cổ họng (job, July).",
      groups: [
        ["/tʃ/ (chair)", ["chair", "teacher", "lunch", "watch", "children"]],
        ["/dʒ/ (job)", ["job", "jacket", "July", "bridge", "orange"]],
      ],
    },
  },
  {
    u: 7,
    grammar: {
      title: "It + khoảng cách; should / shouldn't khi tham gia giao thông",
      patterns: [
        ["How far is it from A to B? – It's about + khoảng cách.", "Dùng It để nói khoảng cách."],
        ["We should / shouldn't + V", "Nói việc nên hoặc không nên làm khi đi đường."],
      ],
      dialogues: [
        ["How far is it from your house to school?", "It's about two kilometres.", "Từ nhà bạn đến trường bao xa?", "Khoảng hai ki-lô-mét.", "There is about two kilometres."],
        ["What should we do at a red light?", "We should stop and wait.", "Gặp đèn đỏ chúng ta nên làm gì?", "Chúng ta nên dừng lại và chờ.", "We should going fast."],
        ["Should we wear a helmet on a motorbike?", "Yes, we should. It keeps us safe.", "Đi xe máy có nên đội mũ bảo hiểm không?", "Có. Mũ giúp ta an toàn.", "No, we shouldn't. It keeps us safe."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "Âm /aɪ/ và /eɪ/",
      tip: "/aɪ/ đi từ “a” sang “i” (bike, light). /eɪ/ đi từ “e” sang “i”, giống “ây” (train, station).",
      groups: [
        ["/aɪ/ (bike)", ["bike", "ride", "sign", "light", "drive"]],
        ["/eɪ/ (train)", ["train", "plane", "safely", "station", "way"]],
      ],
    },
  },
  {
    u: 8,
    grammar: {
      title: "although và however",
      patterns: [
        ["Although + mệnh đề 1, mệnh đề 2.", "Mặc dù ... nhưng (nối hai ý trái ngược trong một câu)."],
        ["Câu 1. However, câu 2.", "Tuy nhiên (nối hai câu có ý trái ngược)."],
      ],
      dialogues: [
        ["Did you like the horror film?", "Although it was scary, I enjoyed it.", "Bạn có thích bộ phim kinh dị đó không?", "Mặc dù đáng sợ, mình vẫn thích.", "Although it was scary, but I enjoyed it."],
        ["What kind of films do you like?", "I like animated films. They're funny.", "Bạn thích thể loại phim nào?", "Mình thích phim hoạt hình. Chúng vui lắm.", "I like animate films. They funny."],
        ["What do the reviews say about the film?", "They say it's gripping and moving.", "Các bài đánh giá nói gì về bộ phim?", "Họ nói phim hấp dẫn và cảm động.", "They says it gripping and moving."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "Âm /ɪə/ và /eə/",
      tip: "/ɪə/ đi từ “i” sang “ơ”, giống “ia” (near, idea). /eə/ đi từ “e” sang “ơ”, giống “e-ơ” (where, hair).",
      groups: [
        ["/ɪə/ (near)", ["near", "here", "cheer", "clear", "idea"]],
        ["/eə/ (where)", ["where", "wear", "hair", "square", "fair"]],
      ],
    },
  },
  {
    u: 9,
    grammar: {
      title: "Câu hỏi Yes/No và câu hỏi có từ để hỏi về lễ hội",
      patterns: [
        ["Do / Does / Did + S + V ...? – Yes / No", "Câu hỏi Có / Không."],
        ["What / Where / When / How + do / does / did + S + V?", "Hỏi thông tin về lễ hội."],
      ],
      dialogues: [
        ["When does Thanksgiving take place?", "It takes place in November.", "Lễ Tạ ơn diễn ra khi nào?", "Lễ diễn ra vào tháng Mười Một.", "It take place in November."],
        ["What do people do at Easter?", "They paint eggs and have a feast.", "Mọi người làm gì vào lễ Phục sinh?", "Họ tô trứng và ăn tiệc.", "They painting eggs and having a feast."],
        ["Did you watch the firework display?", "Yes, I did. It was amazing.", "Bạn có xem bắn pháo hoa không?", "Có. Đẹp tuyệt vời.", "Yes, I watched did."],
      ],
    },
    sound: {
      kind: "stress",
      title: "Trọng âm từ 2 âm tiết",
      tip: "Đa số danh từ 2 âm tiết nhấn âm đầu (LAN-tern, COS-tume). Nhiều động từ 2 âm tiết nhấn âm sau (per-FORM, at-TEND).",
      groups: [
        [S1, ["lantern", "costume", "Easter", "festive", "music"]],
        [S2, ["parade", "perform", "attend", "enjoy", "begin"]],
      ],
    },
  },
  {
    u: 10,
    grammar: {
      title: "Hiện tại tiếp diễn – việc đang diễn ra",
      patterns: [
        ["S + am / is / are + V-ing", "Việc đang diễn ra ở hiện tại hoặc giai đoạn này."],
        ["Are you + V-ing ...? – Yes, I am. / No, I'm not.", "Hỏi ai đó có đang làm gì không."],
      ],
      dialogues: [
        ["What is your family doing to save energy?", "We're using solar energy now.", "Gia đình bạn đang làm gì để tiết kiệm năng lượng?", "Nhà mình đang dùng năng lượng mặt trời.", "We use solar energy yesterday."],
        ["Are you turning off the lights?", "Yes, I am.", "Bạn đang tắt đèn đấy à?", "Đúng vậy.", "Yes, I do."],
        ["Is wind energy renewable?", "Yes, it is. It never runs out.", "Năng lượng gió có tái tạo được không?", "Có. Nó không bao giờ cạn.", "No, it isn't. It never runs out."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "Âm /k/ và /ɡ/",
      tip: "Cuống lưỡi chạm vòm họng rồi bật ra. /k/ bật hơi, không rung (coal). /ɡ/ rung cổ họng (gas).",
      groups: [
        ["/k/ (coal)", ["coal", "cook", "cool", "kitchen", "back"]],
        ["/ɡ/ (gas)", ["gas", "gold", "green", "glass", "game"]],
      ],
    },
  },
  {
    u: 11,
    grammar: {
      title: "Tương lai đơn; đại từ sở hữu",
      patterns: [
        ["S + will + V / S + won't + V", "Dự đoán về phương tiện đi lại tương lai."],
        ["mine, yours, his, hers, ours, theirs", "This flying car is mine. = This is my flying car."],
      ],
      dialogues: [
        ["How will people travel in the future?", "They will travel by flying car.", "Trong tương lai con người sẽ đi lại thế nào?", "Họ sẽ đi bằng ô tô bay.", "They will travelling by flying car."],
        ["Will driverless cars be safe?", "Yes, they will be very safe.", "Ô tô không người lái có an toàn không?", "Có, chúng sẽ rất an toàn.", "Yes, they will are very safe."],
        ["Is this bamboo-copter yours?", "No, it isn't mine. It's Minh's.", "Chong chóng tre này của bạn à?", "Không phải của mình. Của Minh đấy.", "No, it isn't my. It's Minh."],
      ],
    },
    sound: {
      kind: "stress",
      title: "Trọng âm: danh từ và động từ 2 âm tiết",
      tip: "Danh từ 2 âm tiết thường nhấn âm 1 (PI-lot, TRAF-fic). Động từ 2 âm tiết thường nhấn âm 2 (ar-RIVE, ex-PLORE).",
      groups: [
        [S1, ["traffic", "pilot", "future", "rocket", "planet"]],
        [S2, ["arrive", "explore", "machine", "invent", "repair"]],
      ],
    },
  },
  {
    u: 12,
    grammar: {
      title: "Mạo từ a / an / the",
      patterns: [
        ["a + phụ âm / an + nguyên âm (lần đầu nhắc tới)", "a koala, an island, an accent."],
        ["the + vật đã biết hoặc duy nhất", "the UK, the capital, the koala I saw."],
      ],
      dialogues: [
        ["What is the official language of Australia?", "It's English.", "Ngôn ngữ chính thức của Úc là gì?", "Là tiếng Anh.", "It's the English language of."],
        ["What did you see in Scotland?", "I saw an old castle.", "Bạn đã thấy gì ở Scotland?", "Mình đã thấy một lâu đài cổ.", "I saw a old castle."],
        ["What is the symbol of Canada?", "It's the maple leaf.", "Biểu tượng của Canada là gì?", "Là lá phong.", "It's a maple leaf of."],
      ],
    },
    sound: {
      kind: "stress",
      title: "Trọng âm từ có đuôi -ese, -ee",
      tip: "Từ có đuôi -ese, -ee nhấn vào chính đuôi đó: Vietna-MESE, refe-REE. Tên nước như ENG-land, CAN-ada nhấn âm 1.",
      groups: [
        ["Nhấn vào -ese / -ee", ["Japanese", "Chinese", "Vietnamese", "referee", "guarantee"]],
        [S1, ["England", "Scotland", "Canada", "Ireland", "London"]],
      ],
    },
  },
];
