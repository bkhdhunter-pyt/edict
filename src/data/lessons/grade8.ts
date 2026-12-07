import type { UnitLesson } from "./types";

const S1 = "Nhấn âm 1";
const S2 = "Nhấn âm 2";
const S3 = "Nhấn âm 3";
const UP = "Lên giọng ↗";
const DOWN = "Xuống giọng ↘";

/** Bài học lớp 8 — nội dung tự soạn theo chủ điểm sách Global Success 8 */
export const GRADE_8_LESSONS: UnitLesson[] = [
  {
    u: 1,
    grammar: {
      title: "Động từ chỉ sự yêu thích + V-ing",
      patterns: [
        ["S + love / enjoy / detest / don't mind + V-ing", "Nói mức độ thích hoặc ghét một hoạt động."],
        ["S + be keen on / be fond of / be interested in + V-ing", "Cụm từ chỉ sự yêu thích, theo sau là V-ing."],
      ],
      dialogues: [
        ["What do you like doing in your free time?", "I'm keen on knitting.", "Lúc rảnh bạn thích làm gì?", "Mình rất mê đan len.", "I'm keen on knit."],
        ["Do you enjoy DIY?", "Yes, I'm fond of making things.", "Bạn có thích tự làm đồ không?", "Có, mình thích tự làm đồ vật.", "Yes, I'm fond of make things."],
        ["What do you detest doing?", "I detest doing housework.", "Bạn ghét làm việc gì?", "Mình ghét làm việc nhà.", "I detest to doing housework."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "Cụm âm /br/ và /pr/",
      tip: "Đọc liền hai âm, không chêm “ơ” vào giữa. /br/ rung cổ họng (bring). /pr/ bật hơi mạnh (prize).",
      groups: [
        ["/br/ (bring)", ["bring", "bread", "brother", "brown", "break"]],
        ["/pr/ (prize)", ["prize", "price", "present", "problem", "project"]],
      ],
    },
  },
  {
    u: 2,
    grammar: {
      title: "So sánh hơn của trạng từ",
      patterns: [
        ["Trạng từ ngắn: adv-er + than (harder, faster, earlier)", "So sánh cách làm việc của hai người/nhóm."],
        ["Trạng từ dài: more + adv + than (more slowly, more carefully)", "Dùng với trạng từ đuôi -ly."],
      ],
      dialogues: [
        ["Do people in the countryside live more slowly?", "Yes, they live more slowly than city people.", "Người ở nông thôn có sống chậm hơn không?", "Có, họ sống chậm hơn người thành phố.", "Yes, they live slowlier than city people."],
        ["Who works harder, farmers or office workers?", "Farmers work harder, I think.", "Ai làm việc vất vả hơn, nông dân hay nhân viên văn phòng?", "Mình nghĩ nông dân làm vất vả hơn.", "Farmers work more hard, I think."],
        ["What do children do in the countryside?", "They herd buffaloes and fly kites.", "Trẻ em ở nông thôn làm gì?", "Các em chăn trâu và thả diều.", "They herding buffaloes and fly kites."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "Cụm âm /bl/ và /kl/",
      tip: "Bật /b/ hoặc /k/ rồi đưa lưỡi lên chạm răng trên để đọc /l/ ngay: blue, clean.",
      groups: [
        ["/bl/ (blue)", ["blue", "black", "blanket", "blow", "blossom"]],
        ["/kl/ (clean)", ["clean", "climb", "clever", "cloud", "close"]],
      ],
    },
  },
  {
    u: 3,
    grammar: {
      title: "Câu đơn và câu ghép (and, but, or, so)",
      patterns: [
        ["Mệnh đề 1, and / but / or / so + mệnh đề 2", "Câu ghép: nối hai câu đơn bằng liên từ."],
        ["S + have / has + V3/ed (I've joined the club.)", "Hiện tại hoàn thành: việc vừa làm, còn liên quan hiện tại."],
      ],
      dialogues: [
        ["Do you use social media?", "Yes, but I only use it at weekends.", "Bạn có dùng mạng xã hội không?", "Có, nhưng mình chỉ dùng vào cuối tuần.", "Yes, so I only use it at weekends."],
        ["How do you feel before exams?", "I feel stressed, so I take short breaks.", "Trước kỳ thi bạn cảm thấy thế nào?", "Mình thấy căng thẳng nên mình nghỉ giải lao ngắn.", "I feel stressed, or I takes short breaks."],
        ["Which club have you joined?", "I've joined the art club.", "Bạn đã tham gia câu lạc bộ nào?", "Mình đã vào câu lạc bộ mỹ thuật.", "I've join the art club."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "Cụm âm /sp/ và /sk/",
      tip: "Kéo nhẹ âm /s/ rồi đọc liền /p/ hoặc /k/ (không bật hơi mạnh): speak, school.",
      groups: [
        ["/sp/ (speak)", ["speak", "sport", "space", "spend", "spoon"]],
        ["/sk/ (school)", ["school", "sky", "skirt", "skill", "desk"]],
      ],
    },
  },
  {
    u: 4,
    grammar: {
      title: "Câu hỏi với từ để hỏi",
      patterns: [
        ["How many + Ns + are there ...?", "Hỏi số lượng."],
        ["What / Where / Which / Who + do / does + S + V?", "Hỏi thông tin về các dân tộc."],
      ],
      dialogues: [
        ["How many ethnic groups are there in Viet Nam?", "There are fifty-four.", "Việt Nam có bao nhiêu dân tộc?", "Có năm mươi tư dân tộc.", "There is fifty-four."],
        ["What do the Ede people live in?", "They live in long houses.", "Người Ê-đê sống trong kiểu nhà nào?", "Họ sống trong nhà dài.", "They live in long house."],
        ["Where do the Hmong mainly live?", "They mainly live in the highlands.", "Người Mông sống chủ yếu ở đâu?", "Họ sống chủ yếu ở vùng núi cao.", "They mainly lives in the highlands."],
      ],
    },
    sound: {
      kind: "stress",
      title: "Trọng âm từ 3 âm tiết",
      tip: "Nhiều từ 3 âm tiết nhấn âm 1 (HER-i-tage, FES-ti-val). Từ có đuôi -tion, -ant nhấn ngay âm đứng trước đuôi (tra-DI-tion, im-POR-tant).",
      groups: [
        [S1, ["heritage", "family", "colourful", "beautiful", "festival"]],
        [S2, ["tradition", "important", "museum", "musician", "together"]],
      ],
    },
  },
  {
    u: 5,
    grammar: {
      title: "Phong tục: have to, should; It's a custom to...",
      patterns: [
        ["It's a custom / tradition (for sb) + to V", "Nói về một phong tục."],
        ["S + have to / has to + V; S + should / shouldn't + V", "Bắt buộc phải làm / nên hoặc không nên làm."],
      ],
      dialogues: [
        ["Is it a custom to give lucky money at Tet?", "Yes, it is.", "Lì xì ngày Tết có phải là phong tục không?", "Đúng vậy.", "Yes, it does."],
        ["What do we have to do at the dinner table?", "We have to wait for the elders.", "Ở bàn ăn chúng ta phải làm gì?", "Chúng ta phải chờ người lớn tuổi.", "We has to wait for the elders."],
        ["Can I stick my chopsticks in the rice?", "No, you shouldn't. It's bad manners.", "Mình cắm đũa vào bát cơm được không?", "Không nên. Như vậy là bất lịch sự.", "Yes, you should. It's good manners."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "Cụm âm /spr/ và /str/",
      tip: "Ba phụ âm đọc liền một hơi, không chêm “ơ”: spring, street.",
      groups: [
        ["/spr/ (spring)", ["spring", "spread", "spray", "sprout", "sprint"]],
        ["/str/ (street)", ["street", "strong", "string", "straight", "strange"]],
      ],
    },
  },
  {
    u: 6,
    grammar: {
      title: "will cho dự đoán; prefer + V-ing",
      patterns: [
        ["S + will / won't + V (I think..., Maybe...)", "Dự đoán về lối sống trong tương lai."],
        ["S + prefer + V-ing / N (+ to + V-ing / N)", "Thích cái gì hơn."],
      ],
      dialogues: [
        ["Do you prefer online learning or classroom learning?", "I prefer classroom learning.", "Bạn thích học trực tuyến hay học trên lớp hơn?", "Mình thích học trên lớp hơn.", "I prefer learn in classroom."],
        ["Will more people work remotely in the future?", "Yes, I think they will.", "Trong tương lai sẽ có nhiều người làm việc từ xa hơn chứ?", "Có, mình nghĩ vậy.", "Yes, I think they do."],
        ["How do people greet each other in Japan?", "They bow to each other.", "Người Nhật chào nhau thế nào?", "Họ cúi chào nhau.", "They bows to each other."],
      ],
    },
    sound: {
      kind: "stress",
      title: "Trọng âm từ có đuôi -tion, -ic",
      tip: "Từ có đuôi -tion và -ic nhấn vào âm tiết đứng ngay trước đuôi: lo-CA-tion, fan-TAS-tic, ed-u-CA-tion.",
      groups: [
        [S2, ["traditional", "location", "electric", "fantastic", "connection"]],
        [S3, ["education", "information", "scientific", "economic", "competition"]],
      ],
    },
  },
  {
    u: 7,
    grammar: {
      title: "Câu phức với mệnh đề thời gian (when, before, after)",
      patterns: [
        ["Mệnh đề chính + when / before / after / as soon as + mệnh đề phụ", "Nói hai việc xảy ra theo thứ tự thời gian."],
        ["If + S + V, S + will + V", "Câu điều kiện loại 1: hậu quả với môi trường."],
      ],
      dialogues: [
        ["When do you turn off the lights?", "I turn them off when I leave the room.", "Bạn tắt đèn khi nào?", "Mình tắt đèn khi rời khỏi phòng.", "I turn off them when I leave the room."],
        ["What will happen if we cut down forests?", "Many species will lose their homes.", "Điều gì sẽ xảy ra nếu ta chặt phá rừng?", "Nhiều loài sẽ mất nhà.", "Many species will losing their homes."],
        ["How can we reduce our carbon footprint?", "We can walk or cycle more.", "Làm sao để giảm lượng khí thải các-bon của chúng ta?", "Chúng ta có thể đi bộ hoặc đạp xe nhiều hơn.", "We can walking or cycle more."],
      ],
    },
    sound: {
      kind: "stress",
      title: "Trọng âm từ chủ đề môi trường",
      tip: "Danh từ 2 âm tiết thường nhấn âm 1 (FOR-est). Từ có đuôi -tion nhấn trước đuôi (pol-LU-tion); en-VI-ron-ment nhấn âm 2.",
      groups: [
        [S1, ["species", "carbon", "forest", "natural", "plastic"]],
        [S2, ["pollution", "protection", "environment", "endangered", "conserve"]],
      ],
    },
  },
  {
    u: 8,
    grammar: {
      title: "Trạng từ chỉ tần suất; hiện tại đơn cho lịch trình",
      patterns: [
        ["S + always / usually / often / sometimes / never + V", "Trạng từ tần suất đứng trước động từ thường."],
        ["The shop / train + opens / leaves + at + giờ", "Hiện tại đơn cho thời gian biểu cố định."],
      ],
      dialogues: [
        ["How often do you go shopping?", "I sometimes go on Saturdays.", "Bạn có hay đi mua sắm không?", "Thỉnh thoảng mình đi vào thứ Bảy.", "I sometimes goes on Saturdays."],
        ["What time does the shopping centre open?", "It opens at nine o'clock.", "Trung tâm mua sắm mấy giờ mở cửa?", "Chín giờ mở cửa.", "It opening at nine o'clock."],
        ["Can I have a receipt, please?", "Sure. Here you are.", "Cho tôi xin hoá đơn được không?", "Vâng. Của bạn đây.", "Sure. Here are you."],
      ],
    },
    sound: {
      kind: "stress",
      title: "Trọng âm: danh từ và động từ khi mua sắm",
      tip: "Danh từ thường nhấn âm 1 (BAR-gain, CUS-tom-er). Động từ 2 âm tiết thường nhấn âm 2 (af-FORD, com-PARE).",
      groups: [
        [S1, ["bookshop", "discount", "bargain", "customer", "supermarket"]],
        [S2, ["afford", "receive", "compare", "return", "decide"]],
      ],
    },
  },
  {
    u: 9,
    grammar: {
      title: "Quá khứ tiếp diễn",
      patterns: [
        ["S + was / were + V-ing", "Việc đang diễn ra tại một thời điểm trong quá khứ."],
        ["S + was / were + V-ing + when + S + V2/ed", "Một việc đang xảy ra thì việc khác chen vào."],
      ],
      dialogues: [
        ["What were you doing when the storm came?", "I was doing my homework.", "Bạn đang làm gì khi cơn bão đến?", "Mình đang làm bài tập.", "I did doing my homework."],
        ["What should we put in an emergency kit?", "Water, food, a torch and medicine.", "Nên để gì trong túi đồ dùng khẩn cấp?", "Nước, đồ ăn, đèn pin và thuốc.", "Toys, games and a big TV."],
        ["Were people hurt in the earthquake?", "Yes, rescue workers helped many victims.", "Có ai bị thương trong trận động đất không?", "Có, lực lượng cứu hộ đã giúp nhiều nạn nhân.", "Yes, rescue workers was helping many victim."],
      ],
    },
    sound: {
      kind: "stress",
      title: "Trọng âm từ chủ đề thiên tai",
      tip: "Nghe kỹ âm được đọc to, rõ nhất: DAN-ger-ous nhấn âm 1, tor-NA-do nhấn âm 2.",
      groups: [
        [S1, ["dangerous", "terrible", "hurricane", "injury", "damage"]],
        [S2, ["tornado", "volcano", "disaster", "emergency", "tsunami"]],
      ],
    },
  },
  {
    u: 10,
    grammar: {
      title: "Tương lai tiếp diễn",
      patterns: [
        ["S + will be + V-ing", "Việc sẽ đang diễn ra tại một thời điểm trong tương lai."],
        ["Will + S + be + V-ing ...?", "Hỏi về việc sẽ đang diễn ra."],
      ],
      dialogues: [
        ["What will you be doing at 8 p.m. tomorrow?", "I'll be having a video conference.", "8 giờ tối mai bạn sẽ đang làm gì?", "Mình sẽ đang họp trực tuyến.", "I'll having a video conference."],
        ["Will people be using telepathy in 2100?", "They might be using it.", "Năm 2100 con người sẽ đang dùng thần giao cách cảm chứ?", "Có thể họ sẽ dùng.", "They might using it."],
        ["Why do people use emojis?", "They show our feelings quickly.", "Sao mọi người dùng biểu tượng cảm xúc?", "Chúng thể hiện cảm xúc thật nhanh.", "They shows our feelings quickly."],
      ],
    },
    sound: {
      kind: "stress",
      title: "Trọng âm từ chủ đề giao tiếp",
      tip: "MES-sage, LAN-guage nhấn âm 1; com-MU-ni-cate, te-LE-pa-thy nhấn âm 2.",
      groups: [
        [S1, ["message", "language", "hologram", "conference", "mobile"]],
        [S2, ["communicate", "telepathy", "translation", "connected", "emoji"]],
      ],
    },
  },
  {
    u: 11,
    grammar: {
      title: "Câu tường thuật (câu kể)",
      patterns: [
        ["S + said (that) + S + V (lùi thì)", "is → was, are → were, will → would, can → could."],
        ["S + told + O + (that) + S + V (lùi thì)", "told phải có tân ngữ: told me, told us."],
      ],
      dialogues: [
        ["What did the teacher say about AI?", "The teacher said AI was changing our lives.", "Thầy cô đã nói gì về trí tuệ nhân tạo?", "Thầy cô nói AI đang thay đổi cuộc sống của chúng ta.", "The teacher said AI is change our lives."],
        ["What did Nam say about the experiment?", "Nam said the experiment was a success.", "Nam đã nói gì về thí nghiệm?", "Nam nói thí nghiệm đã thành công.", "Nam said the experiment were a success."],
        ["Who invented the telephone?", "Alexander Graham Bell invented it.", "Ai đã phát minh ra điện thoại?", "Alexander Graham Bell đã phát minh ra nó.", "Alexander Graham Bell invents it tomorrow."],
      ],
    },
    sound: {
      kind: "stress",
      title: "Trọng âm từ có đuôi -ity, -ogy, -ery",
      tip: "Từ có đuôi -ity, -ogy, -ery thường nhấn âm tiết thứ ba tính từ cuối lên: a-BIL-i-ty, tech-NOL-o-gy, e-lec-TRIC-i-ty.",
      groups: [
        [S2, ["ability", "activity", "technology", "discovery", "experiment"]],
        [S3, ["electricity", "scientific", "university", "opportunity", "engineer"]],
      ],
    },
  },
  {
    u: 12,
    grammar: {
      title: "Câu hỏi tường thuật",
      patterns: [
        ["S + asked + if / whether + S + V (lùi thì)", "Tường thuật câu hỏi Có / Không."],
        ["S + asked + từ để hỏi + S + V (lùi thì)", "Tường thuật câu hỏi có từ để hỏi (không đảo ngữ)."],
      ],
      dialogues: [
        ["What did the astronaut ask?", "The astronaut asked if there was oxygen.", "Nhà du hành vũ trụ đã hỏi gì?", "Nhà du hành hỏi liệu có ô-xy không.", "The astronaut asked was there oxygen."],
        ["Is there life on other planets?", "Scientists don't know yet.", "Có sự sống trên các hành tinh khác không?", "Các nhà khoa học vẫn chưa biết.", "Scientists doesn't know yet."],
        ["Why do astronauts float in space?", "Because there is very little gravity.", "Sao các nhà du hành lại lơ lửng trong vũ trụ?", "Vì ở đó trọng lực rất nhỏ.", "Because there are very little gravity."],
      ],
    },
    sound: {
      kind: "intonation",
      title: "Ngữ điệu câu hỏi",
      tip: "Câu hỏi Có / Không thường lên giọng ở cuối (Is there life on Mars? ↗). Câu hỏi có từ để hỏi (What, Where, Why...) thường xuống giọng (Where do aliens live? ↘).",
      groups: [
        [UP, ["Is there life on Mars?", "Can aliens breathe oxygen?", "Have you seen a spaceship?", "Is the planet habitable?", "Do astronauts float?"]],
        [DOWN, ["Where do aliens live?", "What is gravity?", "How big is the galaxy?", "Why do astronauts need oxygen?", "Who was the first astronaut?"]],
      ],
    },
  },
];
