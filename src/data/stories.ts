/**
 * "Cáo Sao và những lựa chọn": truyện chọn lối đi.
 * Không bao giờ thua — chọn tử tế thì mở được Kết thúc vàng, chọn khác thì Cáo Sao học được một bài học.
 */

export interface StoryChoice {
  en: string;
  vi: string;
  next: string;
  kind: boolean;
  /** Lời Cáo Sao nói ngay sau lựa chọn */
  replyVi: string;
}

export interface StoryNode {
  en: string;
  vi: string;
  emoji: string;
  choices?: [StoryChoice, StoryChoice];
}

export interface Story {
  id: string;
  emoji: string;
  titleVi: string;
  titleEn: string;
  valueVi: string;
  start: string;
  nodes: Record<string, StoryNode>;
  best: { en: string; vi: string };
  ok: { en: string; vi: string };
  /** Từ vựng mới trong truyện */
  words: Array<[string, string]>;
}

export const STORY_XP = 25;

export const STORIES: Story[] = [
  {
    id: "kitten",
    emoji: "🐱",
    titleVi: "Chú mèo con dưới mưa",
    titleEn: "The Kitten in the Rain",
    valueVi: "Lòng tốt",
    start: "a",
    nodes: {
      a: {
        emoji: "🌧️",
        en: "It is raining. Star Fox hears a small sound: \"Meow…\" A wet kitten is under a bench.",
        vi: "Trời đang mưa. Cáo Sao nghe một tiếng nhỏ: \"Meo…\" Một chú mèo con ướt sũng đang nấp dưới ghế đá.",
        choices: [
          { en: "Stop and help the kitten.", vi: "Dừng lại giúp mèo con.", next: "b", kind: true, replyVi: "Mèo con run run nhìn Cáo Sao. Nó cần một người bạn!" },
          { en: "Walk away. I'm getting wet!", vi: "Đi tiếp thôi, mình bị ướt mất!", next: "b2", kind: false, replyVi: "Cáo Sao đi được vài bước… nhưng cứ nghĩ mãi về mèo con." },
        ],
      },
      b2: {
        emoji: "🤔",
        en: "Star Fox stops. \"The kitten is cold and alone. How would I feel?\" Star Fox goes back.",
        vi: "Cáo Sao dừng lại. \"Mèo con vừa lạnh vừa một mình. Nếu là mình thì sao nhỉ?\" Cáo Sao quay lại.",
        choices: [
          { en: "Cover the kitten with my coat.", vi: "Lấy áo khoác che cho mèo con.", next: "c", kind: true, replyVi: "Mèo con nép vào áo ấm. Quay lại cũng là dũng cảm đấy!" },
          { en: "Just look at it.", vi: "Chỉ đứng nhìn thôi.", next: "c", kind: false, replyVi: "Mèo con vẫn run. Cáo Sao biết mình có thể làm nhiều hơn." },
        ],
      },
      b: {
        emoji: "🧥",
        en: "Star Fox puts the kitten inside a warm coat. The kitten stops shaking. \"Purr, purr.\"",
        vi: "Cáo Sao ủ mèo con trong áo khoác ấm. Mèo con hết run. \"Rừ, rừ.\"",
        choices: [
          { en: "Ask a grown-up for help.", vi: "Nhờ người lớn giúp.", next: "c", kind: true, replyVi: "Đúng rồi! Khi gặp chuyện khó, hỏi người lớn là cách khôn ngoan." },
          { en: "Hide the kitten in my room secretly.", vi: "Lén giấu mèo trong phòng.", next: "c", kind: false, replyVi: "Ơ… giấu bố mẹ thì không ổn lắm. Có khi chủ của mèo đang đi tìm đấy." },
        ],
      },
      c: {
        emoji: "📢",
        en: "Mom sees a poster: \"LOST KITTEN. Name: Mochi.\" A little girl is crying. She misses her kitten.",
        vi: "Mẹ nhìn thấy tờ thông báo: \"TÌM MÈO LẠC. Tên: Mochi.\" Một bé gái đang khóc vì nhớ mèo.",
        choices: [
          { en: "Give Mochi back to the girl.", vi: "Trả Mochi cho bé gái.", next: "end", kind: true, replyVi: "Bé gái ôm chầm lấy Mochi, cười rạng rỡ!" },
          { en: "Keep Mochi. She is so cute!", vi: "Giữ Mochi lại, nó dễ thương quá!", next: "end", kind: false, replyVi: "Cáo Sao thấy bé gái buồn quá… Mochi cũng nhớ nhà." },
        ],
      },
      end: { emoji: "🏁", en: "", vi: "" },
    },
    best: {
      en: "The girl says, \"Thank you, Star Fox!\" Now Star Fox can visit Mochi every Sunday. Kindness made two new friends!",
      vi: "Bé gái nói: \"Cảm ơn Cáo Sao!\" Từ nay Cáo Sao được đến chơi với Mochi mỗi Chủ nhật. Lòng tốt mang lại hai người bạn mới!",
    },
    ok: {
      en: "In the end, Mochi goes home. Star Fox learns: helping quickly and kindly makes everyone happy.",
      vi: "Cuối cùng Mochi cũng về nhà. Cáo Sao hiểu ra: giúp đỡ nhanh và tử tế làm mọi người đều vui.",
    },
    words: [["kitten", "mèo con"], ["wet", "ướt"], ["coat", "áo khoác"], ["lost", "bị lạc"], ["grown-up", "người lớn"]],
  },
  {
    id: "vase",
    emoji: "🏺",
    titleVi: "Chiếc bình bị vỡ",
    titleEn: "The Broken Vase",
    valueVi: "Trung thực",
    start: "a",
    nodes: {
      a: {
        emoji: "⚽",
        en: "Star Fox plays football in the living room. Oops! The ball hits Grandma's blue vase. CRASH!",
        vi: "Cáo Sao đá bóng trong phòng khách. Ối! Quả bóng trúng chiếc bình xanh của bà. CHOANG!",
        choices: [
          { en: "Tell Grandma: \"It was me. I'm sorry.\"", vi: "Nói với bà: \"Là cháu làm. Cháu xin lỗi.\"", next: "b", kind: true, replyVi: "Tim Cáo Sao đập thình thịch, nhưng nói thật làm lòng nhẹ hẳn." },
          { en: "Hide the pieces under the sofa.", vi: "Giấu mảnh vỡ dưới gầm ghế.", next: "b2", kind: false, replyVi: "Cáo Sao giấu xong… nhưng bụng cứ thấy nằng nặng." },
        ],
      },
      b2: {
        emoji: "😟",
        en: "Grandma looks for her vase. \"Has anyone seen my blue vase?\" Star Fox's tummy feels funny.",
        vi: "Bà đi tìm chiếc bình. \"Có ai thấy bình xanh của bà đâu không?\" Cáo Sao thấy bụng cồn cào.",
        choices: [
          { en: "Say the truth now.", vi: "Nói thật ngay bây giờ.", next: "c", kind: true, replyVi: "Muộn một chút vẫn tốt hơn không bao giờ. Cáo Sao thật dũng cảm!" },
          { en: "Say: \"Maybe the cat did it.\"", vi: "Nói: \"Chắc con mèo làm đấy ạ.\"", next: "c", kind: false, replyVi: "Con mèo bị mắng oan… Cáo Sao càng thấy khó chịu hơn." },
        ],
      },
      b: {
        emoji: "👵",
        en: "Grandma is sad, but she hugs Star Fox. \"Thank you for telling the truth.\"",
        vi: "Bà buồn, nhưng vẫn ôm Cáo Sao. \"Cảm ơn cháu đã nói thật.\"",
        choices: [
          { en: "Help Grandma clean up carefully.", vi: "Giúp bà dọn dẹp cẩn thận.", next: "c", kind: true, replyVi: "Hai bà cháu cùng dọn, vừa làm vừa kể chuyện." },
          { en: "Run outside to play again.", vi: "Chạy ra ngoài chơi tiếp.", next: "c", kind: false, replyVi: "Bà phải dọn một mình… Cáo Sao ngoái lại nhìn bà." },
        ],
      },
      c: {
        emoji: "💡",
        en: "Star Fox has an idea to make Grandma happy again.",
        vi: "Cáo Sao nảy ra một ý để bà vui trở lại.",
        choices: [
          { en: "Make a new vase from clay for Grandma.", vi: "Nặn một chiếc bình đất sét tặng bà.", next: "end", kind: true, replyVi: "Chiếc bình hơi méo, nhưng đầy tình yêu thương!" },
          { en: "Forget about it.", vi: "Thôi, quên chuyện đó đi.", next: "end", kind: false, replyVi: "Cáo Sao nghĩ: lần sau mình sẽ làm khác." },
        ],
      },
      end: { emoji: "🏁", en: "", vi: "" },
    },
    best: {
      en: "Grandma puts the clay vase on the table. \"This is my favourite vase now!\" Honesty made their love even stronger.",
      vi: "Bà đặt chiếc bình đất sét lên bàn. \"Giờ đây là chiếc bình bà thích nhất!\" Sự trung thực làm tình thương thêm bền chặt.",
    },
    ok: {
      en: "Star Fox learns: telling the truth quickly is brave, and saying sorry helps fix things.",
      vi: "Cáo Sao hiểu ra: nói thật sớm là dũng cảm, và lời xin lỗi giúp hàn gắn mọi chuyện.",
    },
    words: [["vase", "cái bình"], ["truth", "sự thật"], ["sorry", "xin lỗi"], ["clay", "đất sét"], ["clean up", "dọn dẹp"]],
  },
  {
    id: "newfriend",
    emoji: "🎒",
    titleVi: "Bạn mới trong lớp",
    titleEn: "The New Classmate",
    valueVi: "Tình bạn",
    start: "a",
    nodes: {
      a: {
        emoji: "🏫",
        en: "A new student, Bin, comes to class. He doesn't know anyone. He sits alone at break time.",
        vi: "Lớp có bạn mới tên Bin. Bin chưa quen ai, giờ ra chơi bạn ngồi một mình.",
        choices: [
          { en: "Say: \"Hi! Do you want to play with us?\"", vi: "Nói: \"Chào cậu! Chơi cùng bọn tớ nhé?\"", next: "b", kind: true, replyVi: "Bin ngẩng lên, mắt sáng rực." },
          { en: "Play with my old friends only.", vi: "Chỉ chơi với nhóm bạn cũ thôi.", next: "b2", kind: false, replyVi: "Cáo Sao chơi vui, nhưng thỉnh thoảng lại nhìn về phía Bin." },
        ],
      },
      b2: {
        emoji: "🙁",
        en: "Some kids laugh at Bin's accent. Bin looks down at his shoes.",
        vi: "Vài bạn cười giọng nói của Bin. Bin cúi gằm nhìn đôi giày.",
        choices: [
          { en: "Say: \"Stop. That's not kind.\"", vi: "Nói: \"Dừng lại đi, như vậy không tử tế.\"", next: "c", kind: true, replyVi: "Các bạn im lặng. Bin khẽ mỉm cười với Cáo Sao." },
          { en: "Laugh too.", vi: "Cười theo.", next: "c", kind: false, replyVi: "Cáo Sao cười theo… rồi thấy không vui chút nào." },
        ],
      },
      b: {
        emoji: "⚽",
        en: "Bin plays football very well! But he doesn't know the rules of the class game.",
        vi: "Bin đá bóng rất giỏi! Nhưng bạn chưa biết luật trò chơi của lớp.",
        choices: [
          { en: "Explain the rules slowly.", vi: "Giải thích luật chơi thật chậm.", next: "c", kind: true, replyVi: "Bin hiểu ngay và ghi bàn đầu tiên!" },
          { en: "Say: \"You're doing it wrong!\"", vi: "Nói: \"Cậu chơi sai rồi!\"", next: "c", kind: false, replyVi: "Bin đỏ mặt. Cáo Sao nghĩ: mình nói nhẹ nhàng hơn thì tốt." },
        ],
      },
      c: {
        emoji: "🎂",
        en: "It is Star Fox's birthday party on Saturday. Star Fox is writing the invitations.",
        vi: "Thứ Bảy là sinh nhật Cáo Sao. Cáo Sao đang viết thiệp mời.",
        choices: [
          { en: "Invite Bin too.", vi: "Mời cả Bin nữa.", next: "end", kind: true, replyVi: "Bin cầm tấm thiệp, cười tươi rói!" },
          { en: "Only invite old friends.", vi: "Chỉ mời bạn cũ.", next: "end", kind: false, replyVi: "Bữa tiệc vui, nhưng thiếu một người bạn mới." },
        ],
      },
      end: { emoji: "🏁", en: "", vi: "" },
    },
    best: {
      en: "At the party, Bin gives Star Fox a drawing: two friends holding hands. \"You are my first friend here!\"",
      vi: "Ở bữa tiệc, Bin tặng Cáo Sao một bức tranh: hai người bạn nắm tay nhau. \"Cậu là người bạn đầu tiên của tớ ở đây!\"",
    },
    ok: {
      en: "Star Fox learns: a friendly \"Hi!\" can change someone's whole day. Next time, Star Fox will say it first.",
      vi: "Cáo Sao hiểu ra: một câu \"Chào cậu!\" thân thiện có thể làm thay đổi cả ngày của ai đó. Lần sau Cáo Sao sẽ chào trước.",
    },
    words: [["new", "mới"], ["alone", "một mình"], ["rules", "luật chơi"], ["invite", "mời"], ["party", "bữa tiệc"]],
  },
  {
    id: "picnic",
    emoji: "🧺",
    titleVi: "Buổi dã ngoại ở công viên",
    titleEn: "The Park Picnic",
    valueVi: "Yêu thiên nhiên",
    start: "a",
    nodes: {
      a: {
        emoji: "🌳",
        en: "Star Fox has a picnic in the park. After lunch, there are plastic bags and bottles on the grass.",
        vi: "Cáo Sao đi dã ngoại ở công viên. Ăn trưa xong, trên cỏ còn túi ni lông và chai nhựa.",
        choices: [
          { en: "Put the rubbish in the bin.", vi: "Bỏ rác vào thùng.", next: "b", kind: true, replyVi: "Bãi cỏ sạch tinh. Mấy chú chim sẻ sà xuống nhảy nhót." },
          { en: "Leave it. Someone else will clean.", vi: "Để đó, sẽ có người khác dọn.", next: "b2", kind: false, replyVi: "Gió thổi một chiếc túi bay xuống hồ…" },
        ],
      },
      b2: {
        emoji: "🦆",
        en: "A duck in the lake gets caught in the plastic bag! \"Quack! Quack!\"",
        vi: "Một chú vịt dưới hồ bị mắc vào túi ni lông! \"Cạc! Cạc!\"",
        choices: [
          { en: "Ask the park keeper to help the duck.", vi: "Gọi chú bảo vệ công viên giúp vịt.", next: "c", kind: true, replyVi: "Chú bảo vệ gỡ túi ra. Vịt bơi đi, vẫy cánh cảm ơn." },
          { en: "Look away.", vi: "Quay đi chỗ khác.", next: "c", kind: false, replyVi: "Cáo Sao quay đi, nhưng tiếng vịt kêu cứ vang trong đầu." },
        ],
      },
      b: {
        emoji: "🌸",
        en: "Star Fox sees beautiful flowers. \"I want to take some home!\"",
        vi: "Cáo Sao thấy những bông hoa thật đẹp. \"Mình muốn hái mang về nhà!\"",
        choices: [
          { en: "Take a photo instead.", vi: "Chụp ảnh thay vì hái.", next: "c", kind: true, replyVi: "Hoa vẫn nở cho mọi người cùng ngắm. Ảnh cũng đẹp lắm!" },
          { en: "Pick lots of flowers.", vi: "Hái thật nhiều hoa.", next: "c", kind: false, replyVi: "Hoa héo rất nhanh… Cáo Sao thấy hơi tiếc." },
        ],
      },
      c: {
        emoji: "🌱",
        en: "The park keeper says: \"We are planting trees next Sunday. Do you want to join?\"",
        vi: "Chú bảo vệ nói: \"Chủ nhật tới công viên trồng cây. Cháu có muốn tham gia không?\"",
        choices: [
          { en: "Yes! I'll bring my family.", vi: "Có ạ! Cháu sẽ rủ cả nhà.", next: "end", kind: true, replyVi: "Cả nhà Cáo Sao cùng cầm xẻng nhỏ ra công viên." },
          { en: "No, I want to watch TV.", vi: "Thôi, cháu muốn xem ti vi.", next: "end", kind: false, replyVi: "Cáo Sao ở nhà, nhưng vẫn nghĩ về những cây non." },
        ],
      },
      end: { emoji: "🏁", en: "", vi: "" },
    },
    best: {
      en: "Star Fox plants a little tree and names it \"Hope\". Every year, Hope grows taller — just like Star Fox!",
      vi: "Cáo Sao trồng một cây non và đặt tên là \"Hy Vọng\". Mỗi năm cây lại cao thêm — giống như Cáo Sao vậy!",
    },
    ok: {
      en: "Star Fox learns: the Earth is our home, and small actions like using the bin really matter.",
      vi: "Cáo Sao hiểu ra: Trái Đất là ngôi nhà chung, và việc nhỏ như bỏ rác đúng chỗ thật sự quan trọng.",
    },
    words: [["picnic", "dã ngoại"], ["rubbish", "rác"], ["bin", "thùng rác"], ["duck", "con vịt"], ["plant", "trồng cây"]],
  },
  {
    id: "lastcake",
    emoji: "🍰",
    titleVi: "Miếng bánh cuối cùng",
    titleEn: "The Last Piece of Cake",
    valueVi: "Biết chia sẻ",
    start: "a",
    nodes: {
      a: {
        emoji: "🍰",
        en: "There is one piece of cake left. Star Fox and little brother Kit both want it.",
        vi: "Chỉ còn một miếng bánh. Cáo Sao và em trai Kit đều muốn ăn.",
        choices: [
          { en: "Cut it in half and share.", vi: "Cắt đôi, mỗi người một nửa.", next: "b", kind: true, replyVi: "Kit vỗ tay: \"Anh tuyệt nhất!\"" },
          { en: "Eat it fast before Kit sees.", vi: "Ăn thật nhanh trước khi Kit thấy.", next: "b2", kind: false, replyVi: "Bánh ngon… nhưng Kit bắt đầu mếu máo." },
        ],
      },
      b2: {
        emoji: "😢",
        en: "Kit cries: \"I wanted some too!\" Mom looks at Star Fox.",
        vi: "Kit oà khóc: \"Em cũng muốn ăn mà!\" Mẹ nhìn Cáo Sao.",
        choices: [
          { en: "Say sorry and give Kit my cookie.", vi: "Xin lỗi và tặng Kit chiếc bánh quy của mình.", next: "c", kind: true, replyVi: "Kit nín khóc, ôm anh một cái." },
          { en: "Say: \"I was first!\"", vi: "Nói: \"Anh thấy trước mà!\"", next: "c", kind: false, replyVi: "Kit vẫn buồn. Cáo Sao bắt đầu thấy áy náy." },
        ],
      },
      b: {
        emoji: "🧸",
        en: "Later, Kit wants to play with Star Fox's new robot.",
        vi: "Lát sau, Kit muốn chơi chú rô-bốt mới của Cáo Sao.",
        choices: [
          { en: "Let's play together!", vi: "Mình cùng chơi nhé!", next: "c", kind: true, replyVi: "Hai anh em chế ra cả một trò chơi mới." },
          { en: "No! It's mine!", vi: "Không! Của anh!", next: "c", kind: false, replyVi: "Rô-bốt chạy một mình, chẳng vui bằng có em." },
        ],
      },
      c: {
        emoji: "👵",
        en: "Grandma brings a big box of sweets. \"Can you share them with your friends next door?\"",
        vi: "Bà mang đến một hộp kẹo to. \"Cháu chia cho các bạn hàng xóm được không?\"",
        choices: [
          { en: "Share them fairly with everyone.", vi: "Chia đều cho mọi người.", next: "end", kind: true, replyVi: "Cả xóm rộn tiếng cười." },
          { en: "Keep the best sweets for me.", vi: "Giữ phần ngon nhất cho mình.", next: "end", kind: false, replyVi: "Cáo Sao có nhiều kẹo, nhưng ăn một mình chẳng vui." },
        ],
      },
      end: { emoji: "🏁", en: "", vi: "" },
    },
    best: {
      en: "That evening, the neighbours bring a big cake to say thank you. \"When we share, joy gets bigger!\" says Grandma.",
      vi: "Tối đó, hàng xóm mang sang một chiếc bánh to để cảm ơn. Bà cười: \"Biết chia sẻ thì niềm vui lớn hơn!\"",
    },
    ok: {
      en: "Star Fox learns: things taste better when we share them with the people we love.",
      vi: "Cáo Sao hiểu ra: món gì cũng ngon hơn khi được chia cùng những người mình thương.",
    },
    words: [["piece", "miếng"], ["share", "chia sẻ"], ["brother", "anh/em trai"], ["fairly", "công bằng"], ["neighbour", "hàng xóm"]],
  },
];

export function findStory(id: string): Story | undefined {
  return STORIES.find((s) => s.id === id);
}
