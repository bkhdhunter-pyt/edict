import type { UnitLesson } from "./types";

const S1 = "Nhấn âm 1";
const S2 = "Nhấn âm 2";
const CONTENT = "Từ được nhấn (nội dung)";
const FUNCTION = "Từ đọc lướt (chức năng)";
const UP = "Lên giọng ↗";
const DOWN = "Xuống giọng ↘";

/** Bài học lớp 9 — nội dung tự soạn theo chủ điểm sách Global Success 9 */
export const GRADE_9_LESSONS: UnitLesson[] = [
  {
    u: 1,
    grammar: {
      title: "Từ để hỏi + to V; cụm động từ",
      patterns: [
        ["S + know / ask / wonder + what / where / how + to V", "Không biết làm gì / ở đâu / thế nào."],
        ["pass down, set up, look after... + O (đại từ đứng giữa: pass it down)", "Cụm động từ; đại từ tân ngữ phải đứng giữa động từ và tiểu từ."],
      ],
      dialogues: [
        ["Do you know where to buy pottery?", "Yes. Go to Bat Trang village.", "Bạn có biết mua đồ gốm ở đâu không?", "Có. Đến làng Bát Tràng nhé.", "Yes. Going to Bat Trang village."],
        ["Who passed down this craft to you?", "My grandfather passed it down to me.", "Ai đã truyền lại nghề này cho bạn?", "Ông mình đã truyền nghề lại cho mình.", "My grandfather passed down it to me."],
        ["What facilities does your community have?", "It has a library and a park.", "Cộng đồng nơi bạn sống có những cơ sở vật chất gì?", "Có một thư viện và một công viên.", "It have a library and a park."],
      ],
    },
    sound: {
      kind: "stress",
      title: "Trọng âm từ chủ đề cộng đồng",
      tip: "Danh từ ghép và nhiều danh từ nhấn âm 1 (HAN-di-craft, POT-ter-y). Từ có tiền tố như at-, pre-, com- thường nhấn âm 2 (at-TRAC-tion, pre-SERVE).",
      groups: [
        [S1, ["handicraft", "pottery", "workshop", "village", "firefighter"]],
        [S2, ["attraction", "preserve", "community", "museum", "artistic"]],
      ],
    },
  },
  {
    u: 2,
    grammar: {
      title: "So sánh kép",
      patterns: [
        ["adj-er and adj-er / more and more + adj", "Càng ngày càng... (busier and busier, more and more crowded)."],
        ["The + so sánh hơn + S + V, the + so sánh hơn + S + V", "Càng... càng..."],
      ],
      dialogues: [
        ["Is life in the city getting busier?", "Yes, it's getting busier and busier.", "Cuộc sống thành phố có ngày càng bận rộn không?", "Có, ngày càng bận rộn hơn.", "Yes, it's getting more busier and busier."],
        ["How do you get around the city?", "I usually take the metro.", "Bạn đi lại trong thành phố bằng gì?", "Mình thường đi tàu điện.", "I usually takes the metro."],
        ["What do you think of rush hour?", "The more cars there are, the slower traffic moves.", "Bạn nghĩ gì về giờ cao điểm?", "Càng nhiều xe thì giao thông càng chậm.", "The more cars there are, the more slow traffic moves."],
      ],
    },
    sound: {
      kind: "stress",
      title: "Trọng âm tính từ chủ đề thành phố",
      tip: "URB-an, CROWD-ed nhấn âm 1. Nhiều tính từ có tiền tố con-, pol-, ex- nhấn âm 2: con-GEST-ed, ex-CIT-ing.",
      groups: [
        [S1, ["metro", "traffic", "crowded", "urban", "skyscraper"]],
        [S2, ["congested", "convenient", "polluted", "exciting", "expensive"]],
      ],
    },
  },
  {
    u: 3,
    grammar: {
      title: "Lời khuyên: should, had better, It's a good idea to",
      patterns: [
        ["S + had better ('d better) + V (không có to)", "Tốt hơn hết là nên làm gì."],
        ["It's a good idea to + V", "Gợi ý một cách làm hay."],
      ],
      dialogues: [
        ["I have three deadlines this week.", "You'd better make a study plan.", "Tuần này mình có ba hạn nộp bài.", "Tốt nhất bạn nên lập kế hoạch học tập.", "You'd better to make a study plan."],
        ["How can I deal with stress?", "It's a good idea to talk to a counsellor.", "Làm sao để đối phó với căng thẳng?", "Nói chuyện với chuyên viên tư vấn là một ý hay.", "It's a good idea talking a counsellor to."],
        ["What distracts you when you study?", "My phone distracts me the most.", "Điều gì làm bạn mất tập trung khi học?", "Điện thoại làm mình xao nhãng nhất.", "My phone distract me the most."],
      ],
    },
    sound: {
      kind: "rhythm",
      title: "Nhịp điệu: từ nội dung và từ chức năng",
      tip: "Trong câu, danh từ, động từ chính, tính từ được đọc to, rõ; từ chức năng (to, for, and, the, of) đọc lướt, nhẹ. Ví dụ: MAKE a STUDY PLAN for the WEEK.",
      groups: [
        [CONTENT, ["stress", "healthy", "deadline", "routine", "exercise"]],
        [FUNCTION, ["to", "for", "and", "the", "of"]],
      ],
    },
  },
  {
    u: 4,
    grammar: {
      title: "used to + V",
      patterns: [
        ["S + used to + V", "Thói quen hoặc trạng thái trong quá khứ, nay không còn."],
        ["Did + S + use to + V? / S + didn't use to + V", "Câu hỏi và phủ định: “use to” (không có d)."],
      ],
      dialogues: [
        ["What did children use to do in the past?", "They used to play barefoot outside.", "Ngày xưa trẻ em thường làm gì?", "Các em thường chơi chân đất ngoài trời.", "They use to played barefoot outside."],
        ["Did people use to live in thatched houses?", "Yes, they did.", "Ngày xưa người ta có sống trong nhà tranh không?", "Có.", "Yes, they used."],
        ["Who built this ancient temple?", "People built it about a thousand years ago.", "Ai đã xây ngôi đền cổ này?", "Người xưa đã xây nó khoảng một nghìn năm trước.", "People build it about a thousand years ago."],
      ],
    },
    sound: {
      kind: "stress",
      title: "Trọng âm từ chủ đề lịch sử",
      tip: "EM-per-or, DY-nas-ty, AN-cient nhấn âm 1. his-TOR-i-cal, re-MEM-ber nhấn âm 2.",
      groups: [
        [S1, ["emperor", "dynasty", "ancient", "monument", "history"]],
        [S2, ["historical", "remember", "preserve", "recall", "believe"]],
      ],
    },
  },
  {
    u: 5,
    grammar: {
      title: "Hiện tại hoàn thành với ever, never, once, twice",
      patterns: [
        ["Have you ever + V3/ed? – Yes, I have. / No, I've never...", "Hỏi về trải nghiệm."],
        ["S + have / has + V3/ed + once / twice / three times", "Đã làm bao nhiêu lần."],
      ],
      dialogues: [
        ["Have you ever had an embarrassing experience?", "Yes, I have. I fell on stage once.", "Bạn đã bao giờ gặp chuyện xấu hổ chưa?", "Rồi. Có lần mình bị ngã trên sân khấu.", "Yes, I have. I fall on stage once."],
        ["What's your most memorable trip?", "It was my trip to Phu Quoc.", "Chuyến đi đáng nhớ nhất của bạn là gì?", "Đó là chuyến đi Phú Quốc.", "It were my trip to Phu Quoc."],
        ["How many times have you climbed a mountain?", "I've climbed a mountain twice.", "Bạn đã leo núi mấy lần rồi?", "Mình đã leo núi hai lần.", "I've climb a mountain two time."],
      ],
    },
    sound: {
      kind: "intonation",
      title: "Ngữ điệu câu hỏi về trải nghiệm",
      tip: "Câu hỏi Có / Không lên giọng ở cuối (Have you ever been abroad? ↗). Câu hỏi có từ để hỏi xuống giọng (Where did you go? ↘).",
      groups: [
        [UP, ["Have you ever been abroad?", "Was it memorable?", "Did you enjoy the trip?", "Have you ever climbed a mountain?", "Was it challenging?"]],
        [DOWN, ["What was your best experience?", "Where did you go?", "How did you feel?", "When did it happen?", "Why was it embarrassing?"]],
      ],
    },
  },
  {
    u: 6,
    grammar: {
      title: "Hiện tại hoàn thành với for / since",
      patterns: [
        ["S + have / has + V3/ed + for + khoảng thời gian", "for ten years, for a long time."],
        ["S + have / has + V3/ed + since + mốc thời gian", "since 2010, since I was a child."],
      ],
      dialogues: [
        ["How long have you lived in this city?", "I've lived here for ten years.", "Bạn sống ở thành phố này bao lâu rồi?", "Mình sống ở đây mười năm rồi.", "I've lived here since ten years."],
        ["How has Vietnamese life changed?", "Many families have moved to cities.", "Cuộc sống người Việt đã thay đổi thế nào?", "Nhiều gia đình đã chuyển lên thành phố.", "Many families has moved to cities."],
        ["Were families bigger in the past?", "Yes. Extended families were common.", "Ngày xưa gia đình có đông người hơn không?", "Có. Gia đình nhiều thế hệ rất phổ biến.", "Yes. Extended families was common."],
      ],
    },
    sound: {
      kind: "stress",
      title: "Trọng âm từ chủ đề lối sống",
      tip: "FAM-i-ly, TOL-er-ant nhấn âm 1. ex-TEND-ed, o-BE-di-ent nhấn âm 2.",
      groups: [
        [S1, ["family", "nuclear", "tolerant", "value", "modern"]],
        [S2, ["extended", "obedient", "compare", "improve", "respect"]],
      ],
    },
  },
  {
    u: 7,
    grammar: {
      title: "Câu bị động thì hiện tại đơn",
      patterns: [
        ["S + am / is / are + V3/ed (+ by O)", "Nhấn mạnh vào sự vật chịu tác động."],
        ["S + is / are + located in / known for ...", "Cụm bị động hay dùng khi tả kỳ quan."],
      ],
      dialogues: [
        ["Where is Ha Long Bay located?", "It is located in Quang Ninh.", "Vịnh Hạ Long nằm ở đâu?", "Vịnh nằm ở Quảng Ninh.", "It locates in Quang Ninh."],
        ["Is the rainforest visited by many tourists?", "Yes, it is visited every year.", "Khu rừng nhiệt đới có nhiều du khách đến thăm không?", "Có, năm nào cũng có người đến.", "Yes, it visits every year."],
        ["What is the Grand Canyon known for?", "It is known for its red rocks.", "Hẻm núi Grand Canyon nổi tiếng vì điều gì?", "Nơi đó nổi tiếng với những vách đá đỏ.", "It knows for its red rocks."],
      ],
    },
    sound: {
      kind: "stress",
      title: "Trọng âm từ chủ đề kỳ quan",
      tip: "CAN-yon, VAL-ley nhấn âm 1. mag-NIF-i-cent, spec-TAC-u-lar nhấn âm 2.",
      groups: [
        [S1, ["canyon", "glacier", "valley", "limestone", "rainforest"]],
        [S2, ["magnificent", "explore", "admire", "amazing", "spectacular"]],
      ],
    },
  },
  {
    u: 8,
    grammar: {
      title: "Mệnh đề quan hệ với who, which, that",
      patterns: [
        ["N (người) + who + V ...", "who thay cho người."],
        ["N (vật) + which / that + V ...", "which / that thay cho vật."],
      ],
      dialogues: [
        ["What is a backpacker?", "It's a traveller who carries a backpack.", "Dân du lịch ba lô là gì?", "Đó là người đi du lịch mang theo ba lô.", "It's a traveller which carry a backpack."],
        ["Which tour did you choose?", "The one that includes ecotourism.", "Bạn đã chọn tour nào?", "Tour có du lịch sinh thái.", "The one who includes ecotourism."],
        ["Where will you stay?", "In a hotel which is near the beach.", "Bạn sẽ ở đâu?", "Ở một khách sạn gần bãi biển.", "In a hotel who is near the beach."],
      ],
    },
    sound: {
      kind: "stress",
      title: "Trọng âm từ chủ đề du lịch",
      tip: "TOUR-ism, HOL-i-day nhấn âm 1. af-FORD-a-ble, i-TIN-er-ar-y nhấn âm 2.",
      groups: [
        [S1, ["tourism", "backpacker", "holiday", "journey", "package"]],
        [S2, ["affordable", "itinerary", "promote", "adventure", "exotic"]],
      ],
    },
  },
  {
    u: 9,
    grammar: {
      title: "Câu điều kiện loại 2",
      patterns: [
        ["If + S + V2/ed (were), S + would + V", "Giả định điều không có thật ở hiện tại."],
        ["If I were you, I would + V", "Đưa ra lời khuyên."],
      ],
      dialogues: [
        ["What would you do if you were fluent in English?", "I would travel around the world.", "Nếu nói tiếng Anh trôi chảy, bạn sẽ làm gì?", "Mình sẽ đi du lịch vòng quanh thế giới.", "I will travelled around the world."],
        ["How do you look up new words?", "I use an online dictionary.", "Bạn tra từ mới bằng cách nào?", "Mình dùng từ điển trực tuyến.", "I uses an online dictionary."],
        ["Why is English an international language?", "Because many countries use it.", "Vì sao tiếng Anh là ngôn ngữ quốc tế?", "Vì nhiều quốc gia sử dụng nó.", "Because many countries uses it."],
      ],
    },
    sound: {
      kind: "stress",
      title: "Trọng âm từ chủ đề ngôn ngữ",
      tip: "DI-a-lect, FLU-ent nhấn âm 1. im-MER-sion, com-MU-ni-cate nhấn âm 2.",
      groups: [
        [S1, ["dialect", "fluent", "language", "English", "practice"]],
        [S2, ["immersion", "communicate", "correct", "mistake", "abroad"]],
      ],
    },
  },
  {
    u: 10,
    grammar: {
      title: "Chỉ mục đích: to V, in order to, so that",
      patterns: [
        ["S + V + to / in order to + V", "Làm gì để làm gì."],
        ["S + V + so that + S + can / will + V", "Làm gì để ai đó có thể..."],
      ],
      dialogues: [
        ["Why do people plant trees?", "They plant trees to reduce pollution.", "Vì sao người ta trồng cây?", "Họ trồng cây để giảm ô nhiễm.", "They plant trees for reduce pollution."],
        ["How can we save endangered animals?", "We can protect their habitats.", "Làm sao để cứu các loài động vật bị đe doạ?", "Chúng ta có thể bảo vệ môi trường sống của chúng.", "We can protecting their habitats."],
        ["Is climate change a serious problem?", "Yes, it affects the whole planet.", "Biến đổi khí hậu có phải vấn đề nghiêm trọng không?", "Có, nó ảnh hưởng tới cả hành tinh.", "Yes, it affect the whole planet."],
      ],
    },
    sound: {
      kind: "stress",
      title: "Trọng âm từ chủ đề Trái Đất",
      tip: "PLAN-et, CLI-mate nhấn âm 1. sus-TAIN-a-ble, ex-TINCT nhấn âm 2.",
      groups: [
        [S1, ["planet", "climate", "continent", "polar", "ocean"]],
        [S2, ["sustainable", "extinct", "environment", "pollution", "survival"]],
      ],
    },
  },
  {
    u: 11,
    grammar: {
      title: "Câu tường thuật mệnh lệnh, yêu cầu",
      patterns: [
        ["S + told / asked + O + to V", "Tường thuật lời bảo ai làm gì."],
        ["S + told / asked + O + not to V", "Tường thuật lời bảo ai đừng làm gì."],
      ],
      dialogues: [
        ["What did your mum tell you?", "She told me to charge my laptop.", "Mẹ đã bảo bạn gì?", "Mẹ bảo mình sạc máy tính xách tay.", "She told me charge my laptop."],
        ["What did the teacher ask you to do?", "The teacher asked me to install the app.", "Thầy cô đã yêu cầu bạn làm gì?", "Thầy cô bảo mình cài ứng dụng.", "The teacher asked me install to the app."],
        ["Which device do you use most?", "I use my smartwatch every day.", "Bạn dùng thiết bị nào nhiều nhất?", "Mình dùng đồng hồ thông minh hằng ngày.", "I using my smartwatch every day."],
      ],
    },
    sound: {
      kind: "stress",
      title: "Trọng âm từ chủ đề thiết bị điện tử",
      tip: "LAP-top, GAD-get nhấn âm 1. Nhiều động từ 2 âm tiết nhấn âm 2: in-STALL, con-NECT.",
      groups: [
        [S1, ["laptop", "charger", "tablet", "gadget", "portable"]],
        [S2, ["install", "device", "recorder", "connect", "delete"]],
      ],
    },
  },
  {
    u: 12,
    grammar: {
      title: "Câu ước với wish",
      patterns: [
        ["S + wish + S + V2/ed (were)", "Ước điều không có thật ở hiện tại."],
        ["S + want / would like + to V", "Nói về nghề nghiệp mong muốn."],
      ],
      dialogues: [
        ["What job do you want to do in the future?", "I want to be an architect.", "Sau này bạn muốn làm nghề gì?", "Mình muốn làm kiến trúc sư.", "I want be an architect."],
        ["Do you know your future job yet?", "No. I wish I knew it now.", "Bạn đã biết nghề tương lai của mình chưa?", "Chưa. Ước gì bây giờ mình biết.", "No. I wish I know it now."],
        ["Why do you want to be a surgeon?", "Because I'm passionate about helping people.", "Sao bạn muốn làm bác sĩ phẫu thuật?", "Vì mình đam mê giúp đỡ mọi người.", "Because I'm passionate on help people."],
      ],
    },
    sound: {
      kind: "stress",
      title: "Trọng âm từ chủ đề nghề nghiệp",
      tip: "TAI-lor, AR-chi-tect nhấn âm 1. me-CHAN-ic, ca-REER nhấn âm 2.",
      groups: [
        [S1, ["tailor", "architect", "surgeon", "salary", "passionate"]],
        [S2, ["mechanic", "career", "apply", "designer", "vocational"]],
      ],
    },
  },
];
