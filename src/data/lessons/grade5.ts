import type { UnitLesson } from "./types";

const S1 = "Nhấn âm 1 (●○)";
const S2 = "Nhấn âm 2 (○●)";
const CONTENT = "Từ được nhấn (nội dung)";
const FUNCTION = "Từ đọc lướt (chức năng)";
const UP = "Lên giọng ↗";
const DOWN = "Xuống giọng ↘";

const RHYTHM_TIP =
  "Trong câu, từ mang nghĩa chính (danh từ, động từ, tính từ) được đọc to và rõ; từ nhỏ (a, the, at, to, and, I...) đọc lướt nhanh. Ví dụ: We SWAM in the SEA.";

export const GRADE_5_LESSONS: UnitLesson[] = [
  {
    u: 1,
    grammar: {
      title: "Giới thiệu bản thân và sở thích",
      patterns: [
        ["Can you tell me about yourself? – I'm... I live in... I like...", "Giới thiệu bản thân khi mới gặp."],
        ["What's your favourite + danh từ? – It's / My favourite... is...", "Hỏi thứ yêu thích nhất."],
      ],
      dialogues: [
        ["Can you tell me about yourself?", "I'm Minh. I live in the countryside.", "Bạn có thể kể về bản thân không?", "Mình là Minh. Mình sống ở nông thôn.", "I Minh. I living in countryside."],
        ["What's your favourite animal?", "It's the dolphin.", "Con vật yêu thích của bạn là gì?", "Đó là cá heo.", "It favourite dolphin."],
        ["Are you a football fan?", "Yes, I am.", "Bạn có phải fan bóng đá không?", "Đúng vậy.", "Yes, I do."],
      ],
    },
    sound: {
      kind: "stress",
      title: "Trọng âm danh từ 2 âm tiết",
      tip: "Đa số danh từ 2 âm tiết nhấn âm đầu: PAN-da, DOL-phin. Một số từ mượn nhấn âm sau: gui-TAR, ho-TEL.",
      groups: [
        [S1, ["panda", "dolphin", "football", "baseball", "city"]],
        [S2, ["guitar", "hotel", "balloon", "shampoo", "July"]],
      ],
    },
  },
  {
    u: 2,
    grammar: {
      title: "Hỏi nơi ở và địa chỉ",
      patterns: [
        ["Where do you live? – I live in a + flat/house / in + nơi chốn.", "Hỏi bạn sống ở đâu."],
        ["What's your address? – It's + số nhà + tên đường.", "Hỏi địa chỉ."],
      ],
      dialogues: [
        ["What's your address?", "It's 25 Hoa Binh Street.", "Địa chỉ của bạn là gì?", "Số 25 phố Hoà Bình.", "It's in 25 Hoa Binh Street at."],
        ["Where do you live?", "I live in a flat in Ha Noi Tower.", "Bạn sống ở đâu?", "Mình sống trong căn hộ ở tòa tháp Hà Nội.", "I live at flat a Ha Noi Tower."],
        ["Is your home far from school?", "No, it isn't. It's near.", "Nhà bạn có xa trường không?", "Không, nhà mình ở gần.", "No, it far isn't."],
      ],
    },
    sound: {
      kind: "stress",
      title: "Trọng âm số đếm: -teen và -ty",
      tip: "Số -teen nhấn âm sau: thir-TEEN. Số -ty nhấn âm đầu: THIR-ty. Nhờ vậy người nghe không nhầm 13 với 30.",
      groups: [
        [S2, ["thirteen", "fourteen", "fifteen", "sixteen", "eighteen"]],
        [S1, ["thirty", "forty", "fifty", "sixty", "eighty"]],
      ],
    },
  },
  {
    u: 3,
    grammar: {
      title: "Quốc tịch và tính cách",
      patterns: [
        ["What nationality is he/she? – He's/She's + quốc tịch.", "Quốc tịch viết hoa: Japanese, British."],
        ["What's he/she like? – He's/She's + tính từ tính cách.", "Hỏi tính cách: friendly, clever, helpful..."],
      ],
      dialogues: [
        ["What nationality is Akiko?", "She's Japanese.", "Akiko mang quốc tịch gì?", "Bạn ấy là người Nhật.", "She's Japan."],
        ["What's your friend like?", "He's friendly and helpful.", "Bạn của bạn tính cách thế nào?", "Bạn ấy thân thiện và hay giúp đỡ.", "He like friendly."],
        ["Is Tom British?", "No, he isn't. He's Australian.", "Tom là người Anh à?", "Không, bạn ấy là người Úc.", "No, he Australia."],
      ],
    },
    sound: {
      kind: "stress",
      title: "Trọng âm tính từ tính cách",
      tip: "Hầu hết tính từ 2 âm tiết nhấn âm đầu: AC-tive, CLEV-er. Từ có tiền tố un-, a- thường nhấn âm sau: un-KIND, a-LONE.",
      groups: [
        [S1, ["active", "clever", "friendly", "helpful", "funny"]],
        [S2, ["polite", "unkind", "correct", "alone", "asleep"]],
      ],
    },
  },
  {
    u: 4,
    grammar: {
      title: "Hoạt động lúc rảnh rỗi",
      patterns: [
        ["What do you do in your free time? – I + always/often/usually/sometimes + V.", "Trạng từ tần suất đứng trước động từ thường."],
        ["What does he/she do at the weekend? – He/She often + V(s/es).", "Nhớ thêm -s/-es với he/she."],
      ],
      dialogues: [
        ["What do you do in your free time?", "I often read books.", "Lúc rảnh bạn làm gì?", "Mình thường đọc sách.", "I read often books."],
        ["What does she do at the weekend?", "She sometimes goes shopping.", "Cuối tuần bạn ấy làm gì?", "Bạn ấy thỉnh thoảng đi mua sắm.", "She sometimes go shopping."],
        ["Do you always water the flowers?", "Yes, I do. Every morning.", "Bạn có luôn tưới hoa không?", "Có, sáng nào mình cũng tưới.", "Yes, I always does."],
      ],
    },
    sound: {
      kind: "stress",
      title: "Trọng âm trạng từ chỉ tần suất",
      tip: "always, often, never nhấn âm đầu: AL-ways. Các từ như today, again nhấn âm sau: to-DAY.",
      groups: [
        [S1, ["always", "often", "never", "rarely", "usually"]],
        [S2, ["today", "tonight", "again", "along", "away"]],
      ],
    },
  },
  {
    u: 5,
    grammar: {
      title: "Nghề nghiệp tương lai",
      patterns: [
        ["What would you like to be in the future? – I'd like to be + a/an + nghề.", "I'd like = I would like (mình muốn)."],
        ["Why would you like to be...? – Because I'd like to + V.", "Nói lí do muốn làm nghề đó."],
      ],
      dialogues: [
        ["What would you like to be in the future?", "I'd like to be a firefighter.", "Sau này bạn muốn làm nghề gì?", "Mình muốn làm lính cứu hỏa.", "I like be firefighter."],
        ["Why would you like to be a dentist?", "Because I'd like to help sick people.", "Tại sao bạn muốn làm nha sĩ?", "Vì mình muốn giúp người bệnh.", "Because I like help sick people."],
        ["Would you like to be a writer?", "Yes, I would. I love writing stories.", "Bạn có muốn làm nhà văn không?", "Có. Mình thích viết truyện.", "Yes, I like would."],
      ],
    },
    sound: {
      kind: "stress",
      title: "Trọng âm danh từ chỉ nghề nghiệp",
      tip: "DEN-tist, FAR-mer nhấn âm đầu. re-POR-ter, mu-SI-cian nhấn âm thứ hai.",
      groups: [
        [S1, ["dentist", "farmer", "writer", "artist", "teacher"]],
        [S2, ["reporter", "musician", "designer", "mechanic", "police"]],
      ],
    },
  },
  {
    u: 6,
    grammar: {
      title: "Vị trí các phòng học",
      patterns: [
        ["Where's the + phòng? – It's on the + first/second... floor.", "Dùng on trước tầng: on the ground floor."],
        ["How can I get there? – Go upstairs/downstairs. Go along/past the...", "Chỉ đường trong trường."],
      ],
      dialogues: [
        ["Where's the computer room?", "It's on the second floor.", "Phòng máy tính ở đâu?", "Nó ở tầng hai.", "It's in second floor."],
        ["How can I get to the library?", "Go upstairs and go past the art room.", "Làm sao để đến thư viện?", "Đi lên tầng rồi đi qua phòng mĩ thuật.", "Go up stairs past go art room."],
        ["Is the gym on the ground floor?", "Yes, it is.", "Phòng thể chất ở tầng trệt à?", "Đúng vậy.", "Yes, it on."],
      ],
    },
    sound: {
      kind: "stress",
      title: "Trọng âm upstairs, downstairs",
      tip: "up-STAIRS, down-STAIRS, be-HIND nhấn âm sau. LI-bra-ry, CLASS-room nhấn âm đầu.",
      groups: [
        [S2, ["upstairs", "downstairs", "behind", "between", "along"]],
        [S1, ["library", "classroom", "office", "toilet", "music"]],
      ],
    },
  },
  {
    u: 7,
    grammar: {
      title: "Hoạt động ở trường yêu thích",
      patterns: [
        ["What school activity does he/she like? – He/She likes + V-ing.", "Sau like dùng V-ing."],
        ["Why does he/she like...? – Because it's + fun/useful/good for group work.", "Nói lí do thích."],
      ],
      dialogues: [
        ["What school activity does Nam like?", "He likes solving maths problems.", "Nam thích hoạt động nào ở trường?", "Bạn ấy thích giải toán.", "He like solve maths problems."],
        ["Why does she like doing projects?", "Because it's good for group work.", "Tại sao bạn ấy thích làm dự án?", "Vì nó tốt cho làm việc nhóm.", "Because it good group work for."],
        ["Do you like playing games at school?", "Yes, I do. It's fun.", "Bạn có thích chơi trò chơi ở trường không?", "Có, rất vui.", "Yes, I like do."],
      ],
    },
    sound: {
      kind: "stress",
      title: "Trọng âm danh từ đuôi -ing",
      tip: "Danh từ đuôi -ing nhấn vào phần gốc: READ-ing, DRAW-ing. Động từ như be-GIN, en-JOY nhấn âm sau.",
      groups: [
        [S1, ["reading", "drawing", "singing", "dancing", "painting"]],
        [S2, ["begin", "enjoy", "explain", "relax", "repeat"]],
      ],
    },
  },
  {
    u: 8,
    grammar: {
      title: "Trong lớp học",
      patterns: [
        ["Where's the + đồ vật? – It's above/beside/under/in front of the...", "Giới từ chỉ vị trí."],
        ["Whose + đồ vật + is this? – It's + tên's.", "Hỏi đồ của ai: It's Mai's."],
      ],
      dialogues: [
        ["Where's the map?", "It's above the board.", "Tấm bản đồ ở đâu?", "Nó ở phía trên bảng.", "It's above board the of."],
        ["Whose crayon is this?", "It's Lan's.", "Bút sáp màu này của ai?", "Nó là của Lan.", "It's Lan."],
        ["Where are the storybooks?", "They're in the study corner.", "Những quyển truyện ở đâu?", "Chúng ở góc học tập.", "It's in study corner."],
      ],
    },
    sound: {
      kind: "stress",
      title: "Trọng âm giới từ 2 âm tiết",
      tip: "a-BOVE, be-SIDE, be-HIND nhấn âm sau. UN-der, O-ver nhấn âm đầu.",
      groups: [
        [S2, ["above", "beside", "behind", "below", "between"]],
        [S1, ["under", "over", "crayon", "poster", "marker"]],
      ],
    },
  },
  {
    u: 9,
    grammar: {
      title: "Hoạt động ngoài trời hôm qua",
      patterns: [
        ["Where were you yesterday? – I was at the + địa điểm.", "Quá khứ của be: was/were."],
        ["What did you do there? – I + V2 (quá khứ).", "Động từ quá khứ: rode, watched, visited..."],
      ],
      dialogues: [
        ["Where were you yesterday?", "I was at the funfair.", "Hôm qua bạn ở đâu?", "Mình ở khu vui chơi.", "I am at the funfair yesterday."],
        ["What did you do there?", "I rode a horse.", "Bạn đã làm gì ở đó?", "Mình đã cưỡi ngựa.", "I ride a horse."],
        ["Did you visit the aquarium?", "Yes, I did. I watched the fish.", "Bạn có đi thủy cung không?", "Có. Mình đã ngắm cá.", "Yes, I visited did."],
      ],
    },
    sound: {
      kind: "stress",
      title: "Trọng âm danh từ chỉ địa điểm 3 âm tiết",
      tip: "CIN-e-ma, BA-ker-y nhấn âm đầu. a-QUAR-i-um, mu-SE-um nhấn âm thứ hai.",
      groups: [
        [S1, ["cinema", "bakery", "stadium", "library", "hospital"]],
        [S2, ["aquarium", "museum", "computer", "banana", "potato"]],
      ],
    },
  },
  {
    u: 10,
    grammar: {
      title: "Chuyến đi của trường",
      patterns: [
        ["Did you go to + địa điểm? – Yes, we did. / No, we didn't.", "Hỏi về chuyến đi đã qua."],
        ["What did you do there? – We + V2.", "Kể lại việc đã làm."],
      ],
      dialogues: [
        ["Did you go on a school trip last week?", "Yes, we did.", "Tuần trước các bạn có đi tham quan không?", "Có, chúng mình có đi.", "Yes, we went did."],
        ["Where did you go?", "We went to an amusement park.", "Các bạn đã đi đâu?", "Chúng mình đến công viên giải trí.", "We go to amusement park."],
        ["What did you do there?", "We walked around the lake.", "Các bạn đã làm gì ở đó?", "Chúng mình đi dạo quanh hồ.", "We walk around lake the."],
      ],
    },
    sound: {
      kind: "stress",
      title: "Trọng âm tên địa điểm",
      tip: "MAR-ket, TEM-ple nhấn âm đầu. pa-GO-da, ho-TEL nhấn âm thứ hai.",
      groups: [
        [S1, ["market", "temple", "mountain", "palace", "island"]],
        [S2, ["pagoda", "hotel", "lagoon", "bamboo", "canal"]],
      ],
    },
  },
  {
    u: 11,
    grammar: {
      title: "Thời gian bên gia đình",
      patterns: [
        ["Where did your family go last summer? – We went to + địa điểm.", "go → went."],
        ["What did you do there? – We + V2.", "Kể lại hoạt động cùng gia đình."],
      ],
      dialogues: [
        ["Where did your family go last summer?", "We went to Nha Trang.", "Hè vừa rồi gia đình bạn đi đâu?", "Gia đình mình đi Nha Trang.", "We goes to Nha Trang."],
        ["What did you do there?", "We collected seashells and ate seafood.", "Ở đó gia đình bạn làm gì?", "Chúng mình nhặt vỏ sò và ăn hải sản.", "We collect seashells and eat seafood."],
        ["Did you take a boat trip?", "Yes, we did. It was fun!", "Bạn có đi thuyền không?", "Có. Rất vui!", "Yes, we took did."],
      ],
    },
    sound: {
      kind: "rhythm",
      title: "Nhịp điệu: từ được nhấn trong câu",
      tip: RHYTHM_TIP,
      groups: [
        [CONTENT, ["seafood", "swam", "beach", "photos", "family"]],
        [FUNCTION, ["the", "at", "a", "we", "and"]],
      ],
    },
  },
  {
    u: 12,
    grammar: {
      title: "Tết của chúng mình",
      patterns: [
        ["What will you do at Tet? – I'll + V.", "Nói việc sẽ làm. I'll = I will."],
        ["Where will you go at Tet? – I'll go to + địa điểm.", "Nói nơi sẽ đến."],
      ],
      dialogues: [
        ["What will you do at Tet?", "I'll make banh chung with my family.", "Tết này bạn sẽ làm gì?", "Mình sẽ gói bánh chưng với gia đình.", "I'll making banh chung."],
        ["Where will you go at Tet?", "I'll go to my grandparents' house.", "Tết bạn sẽ đi đâu?", "Mình sẽ về nhà ông bà.", "I go will to grandparents."],
        ["Will you watch the fireworks?", "Yes, I will.", "Bạn có xem pháo hoa không?", "Có, mình sẽ xem.", "Yes, I do will."],
      ],
    },
    sound: {
      kind: "rhythm",
      title: "Nhịp điệu: câu nói về Tết",
      tip: RHYTHM_TIP + " Ví dụ: I'll MAKE BANH CHUNG with my FAMILY.",
      groups: [
        [CONTENT, ["make", "fireworks", "decorate", "flowers", "clothes"]],
        [FUNCTION, ["to", "my", "will", "for", "the"]],
      ],
    },
  },
  {
    u: 13,
    grammar: {
      title: "Những ngày đặc biệt",
      patterns: [
        ["What will we do on + ngày lễ? – We'll + V.", "Nói kế hoạch cho ngày đặc biệt."],
        ["What food will there be? – There will be + đồ ăn.", "Nói về đồ ăn ở bữa tiệc."],
      ],
      dialogues: [
        ["What will we do on Sports Day?", "We'll play tug of war.", "Ngày hội thể thao chúng mình sẽ làm gì?", "Chúng mình sẽ chơi kéo co.", "We play will tug of war."],
        ["What food will there be at the party?", "There will be pizza and sausages.", "Ở bữa tiệc sẽ có món gì?", "Sẽ có pizza và xúc xích.", "There will pizza and sausages."],
        ["What drinks will there be?", "There will be lemonade and milk tea.", "Sẽ có đồ uống gì?", "Sẽ có nước chanh và trà sữa.", "There is will lemonade."],
      ],
    },
    sound: {
      kind: "rhythm",
      title: "Nhịp điệu: kể về bữa tiệc",
      tip: RHYTHM_TIP + " Ví dụ: There'll be PIZZA and POPCORN.",
      groups: [
        [CONTENT, ["pizza", "popcorn", "party", "lemonade", "mango"]],
        [FUNCTION, ["there", "be", "and", "some", "at"]],
      ],
    },
  },
  {
    u: 14,
    grammar: {
      title: "Giữ gìn sức khoẻ",
      patterns: [
        ["What do you do to stay healthy? – I + V.", "Nói thói quen tốt cho sức khoẻ."],
        ["How often do you + V? – Every day / Once a week / Twice a week.", "Hỏi mức độ thường xuyên."],
      ],
      dialogues: [
        ["What do you do to stay healthy?", "I eat lots of vegetables.", "Bạn làm gì để khoẻ mạnh?", "Mình ăn nhiều rau.", "I eats lots vegetable."],
        ["How often do you do morning exercise?", "Every day.", "Bạn tập thể dục buổi sáng bao lâu một lần?", "Hằng ngày.", "Every days."],
        ["How often does he do judo?", "Twice a week.", "Bạn ấy tập judo bao lâu một lần?", "Hai lần một tuần.", "Two times in week."],
      ],
    },
    sound: {
      kind: "rhythm",
      title: "Nhịp điệu: thói quen lành mạnh",
      tip: RHYTHM_TIP + " Ví dụ: I DO YOGA TWICE a WEEK.",
      groups: [
        [CONTENT, ["exercise", "yoga", "healthy", "vegetables", "sleep"]],
        [FUNCTION, ["a", "of", "to", "I", "do"]],
      ],
    },
  },
  {
    u: 15,
    grammar: {
      title: "Hỏi thăm sức khoẻ và cho lời khuyên",
      patterns: [
        ["What's the matter? – I have a + bệnh.", "Hỏi ai đó bị làm sao: a headache, a toothache..."],
        ["You should + V. – OK, I will. / Thank you.", "Đưa ra lời khuyên với should."],
      ],
      dialogues: [
        ["What's the matter with you?", "I have a toothache.", "Bạn bị làm sao vậy?", "Mình bị đau răng.", "I have toothache a."],
        ["I have a sore throat.", "You should drink warm water.", "Mình bị đau họng.", "Bạn nên uống nước ấm.", "You should drinking warm water."],
        ["I feel tired.", "You should have a rest.", "Mình thấy mệt.", "Bạn nên nghỉ ngơi.", "You should to rest."],
      ],
    },
    sound: {
      kind: "rhythm",
      title: "Nhịp điệu: lời khuyên",
      tip: RHYTHM_TIP + " Ví dụ: You should GO to the DENTIST.",
      groups: [
        [CONTENT, ["dentist", "medicine", "rest", "headache", "warm"]],
        [FUNCTION, ["should", "the", "you", "a", "to"]],
      ],
    },
  },
  {
    u: 16,
    grammar: {
      title: "Các mùa và thời tiết",
      patterns: [
        ["What's the weather like in + mùa + in + nơi chốn? – It's + tính từ.", "Hỏi thời tiết theo mùa."],
        ["What do you usually wear in + mùa? – I usually wear + trang phục.", "Hỏi trang phục theo mùa."],
      ],
      dialogues: [
        ["What's the weather like in winter in Ha Noi?", "It's cold and dry.", "Mùa đông ở Hà Nội thời tiết thế nào?", "Trời lạnh và khô.", "It cold and dry is."],
        ["What do you usually wear in summer?", "I usually wear shorts and a T-shirt.", "Mùa hè bạn thường mặc gì?", "Mình thường mặc quần soóc và áo phông.", "I wear usually shorts."],
        ["Is it humid in spring?", "Yes, it is.", "Mùa xuân trời có ẩm không?", "Có, trời ẩm.", "Yes, it does."],
      ],
    },
    sound: {
      kind: "intonation",
      title: "Ngữ điệu câu kể và câu hỏi Yes/No",
      tip: "Câu kể (nói một điều gì đó) xuống giọng ở cuối ↘. Câu hỏi Yes/No lên giọng ở cuối ↗.",
      groups: [
        [DOWN, ["It's hot in summer.", "I wear a coat.", "It's rainy today.", "I like spring."]],
        [UP, ["Is it cold?", "Do you like winter?", "Is it windy today?", "Can you wear a scarf?"]],
      ],
    },
  },
  {
    u: 17,
    grammar: {
      title: "Truyện thiếu nhi",
      patterns: [
        ["Who's the main character in + truyện? – It's + nhân vật.", "Hỏi nhân vật chính."],
        ["What happened in the end? – The + nhân vật + V2.", "Kể lại kết thúc câu chuyện."],
      ],
      dialogues: [
        ["Who's your favourite character?", "It's the tortoise.", "Nhân vật bạn thích nhất là ai?", "Là chú rùa.", "It the tortoise is."],
        ["What happened in the end?", "The tortoise won the race.", "Cuối cùng chuyện gì đã xảy ra?", "Chú rùa đã thắng cuộc đua.", "The tortoise win the race."],
        ["What did the hare do?", "It fell asleep under a tree.", "Con thỏ đã làm gì?", "Nó ngủ quên dưới gốc cây.", "It fall asleep under tree."],
      ],
    },
    sound: {
      kind: "intonation",
      title: "Ngữ điệu câu hỏi Yes/No",
      tip: "Câu hỏi Yes/No (bắt đầu bằng Is, Do, Did, Can...) lên giọng ↗ ở cuối. Câu trả lời xuống giọng ↘.",
      groups: [
        [UP, ["Did the hare win?", "Is the fox clever?", "Can the crow sing?", "Do you like this story?"]],
        [DOWN, ["The tortoise won.", "The fox tricked the crow.", "The ant worked hard.", "I like the story."]],
      ],
    },
  },
  {
    u: 18,
    grammar: {
      title: "Phương tiện giao thông",
      patterns: [
        ["Where would you like to visit? – I'd like to visit + địa danh.", "Nói nơi muốn tham quan."],
        ["How can I get there? – You can go by + phương tiện / on foot.", "by bus, by taxi, by ferry, on foot."],
      ],
      dialogues: [
        ["Where would you like to visit?", "I'd like to visit Dragon Bridge.", "Bạn muốn đi tham quan ở đâu?", "Mình muốn thăm cầu Rồng.", "I like visit Dragon Bridge."],
        ["How can I get to the museum?", "You can go by bus.", "Mình đến bảo tàng bằng cách nào?", "Bạn có thể đi xe buýt.", "You can go on bus."],
        ["Can I go there on foot?", "Yes, you can. It's near.", "Mình đi bộ đến đó được không?", "Được, nó ở gần.", "Yes, you can by foot."],
      ],
    },
    sound: {
      kind: "intonation",
      title: "Ngữ điệu: câu hỏi Yes/No và câu trả lời",
      tip: "Can I...? / Is it...? lên giọng ↗. Câu trả lời và câu kể xuống giọng ↘.",
      groups: [
        [UP, ["Can I take a taxi?", "Is it far?", "Did you go by bus?", "Is the ferry fast?"]],
        [DOWN, ["You can go by taxi.", "It's very far.", "We went by bus.", "I got lost."]],
      ],
    },
  },
  {
    u: 19,
    grammar: {
      title: "Danh lam thắng cảnh",
      patterns: [
        ["What do you think of + địa danh? – I think it's + tính từ.", "Hỏi cảm nghĩ: beautiful, exciting, peaceful..."],
        ["How far is it from... to...? – It's about + số + kilometres.", "Hỏi khoảng cách."],
      ],
      dialogues: [
        ["What do you think of Ha Long Bay?", "I think it's beautiful.", "Bạn nghĩ gì về vịnh Hạ Long?", "Mình nghĩ nó rất đẹp.", "I think it beautiful is."],
        ["How far is it from here to the beach?", "It's about ten kilometres.", "Từ đây đến bãi biển bao xa?", "Khoảng mười ki-lô-mét.", "It's about ten kilometre far."],
        ["Is the park exciting?", "Yes, it is. There's a music show.", "Công viên có thú vị không?", "Có. Ở đó có buổi diễn ca nhạc.", "Yes, it exciting."],
      ],
    },
    sound: {
      kind: "intonation",
      title: "Ngữ điệu câu hỏi có từ để hỏi",
      tip: "Câu hỏi bắt đầu bằng What, Where, How... thường xuống giọng ↘ ở cuối. Câu hỏi Yes/No thì lên giọng ↗.",
      groups: [
        [DOWN, ["What do you think of it?", "How far is it?", "Where is the park?", "What can we do there?"]],
        [UP, ["Is it peaceful?", "Is it far?", "Do you like it?", "Can we swim there?"]],
      ],
    },
  },
  {
    u: 20,
    grammar: {
      title: "Kế hoạch kỳ nghỉ hè",
      patterns: [
        ["Where will you go this summer? – I'll go to + địa điểm.", "Nói về kế hoạch nghỉ hè."],
        ["What will you do there? – I'll + V.", "Nói việc sẽ làm."],
      ],
      dialogues: [
        ["Where will you go this summer?", "I'll go to Da Nang.", "Hè này bạn sẽ đi đâu?", "Mình sẽ đi Đà Nẵng.", "I'll going to Da Nang."],
        ["What will you do there?", "I'll build sandcastles on the beach.", "Bạn sẽ làm gì ở đó?", "Mình sẽ xây lâu đài cát trên bãi biển.", "I'll builds sandcastles."],
        ["Will you join a music club?", "Yes, I will. I'm so excited!", "Bạn có tham gia câu lạc bộ âm nhạc không?", "Có! Mình rất háo hức.", "Yes, I join will."],
      ],
    },
    sound: {
      kind: "intonation",
      title: "Ngữ điệu câu hỏi có từ để hỏi",
      tip: "Where will you go? ↘ — câu hỏi có từ để hỏi xuống giọng. Will you go camping? ↗ — câu hỏi Yes/No lên giọng.",
      groups: [
        [DOWN, ["Where will you go?", "What will you do?", "Who will you go with?", "How will you get there?"]],
        [UP, ["Will you go camping?", "Are you excited?", "Will you visit an eco-farm?", "Can you swim?"]],
      ],
    },
  },
];
