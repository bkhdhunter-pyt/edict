import type { UnitLesson } from "./types";

export const GRADE_4_LESSONS: UnitLesson[] = [
  {
    u: 1,
    grammar: {
      title: "Hỏi bạn đến từ đâu",
      patterns: [
        ["Where are you from? – I'm from + đất nước.", "Hỏi quê hương, đất nước của bạn."],
        ["Where's he/she from? – He's/She's from + đất nước.", "Hỏi người khác đến từ đâu."],
      ],
      dialogues: [
        ["Where are you from?", "I'm from Viet Nam.", "Bạn đến từ đâu?", "Mình đến từ Việt Nam.", "I from Viet Nam."],
        ["Where's she from?", "She's from Japan.", "Bạn ấy đến từ đâu?", "Bạn ấy đến từ Nhật Bản.", "She's to Japan."],
        ["Is he from Australia?", "No, he isn't. He's from Britain.", "Bạn ấy đến từ Úc phải không?", "Không, bạn ấy đến từ Anh.", "No, he is. From Britain."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "Chữ a: /æ/ và /eɪ/",
      tip: "flag, map: a /æ/ bẹt miệng. name, game: a /eɪ/ đọc như 'ây'.",
      groups: [
        ["a /æ/", ["flag", "map", "Japan", "Thailand", "happy"]],
        ["a /eɪ/", ["name", "game", "cake", "Malaysia", "lake"]],
      ],
    },
  },
  {
    u: 2,
    grammar: {
      title: "Hỏi giờ và thói quen hằng ngày",
      patterns: [
        ["What time is it? – It's + giờ.", "Hỏi bây giờ là mấy giờ: It's seven o'clock / seven fifteen."],
        ["What time do you + hoạt động? – I + hoạt động + at + giờ.", "Hỏi bạn làm gì lúc mấy giờ."],
      ],
      dialogues: [
        ["What time is it?", "It's eight thirty.", "Bây giờ là mấy giờ?", "Bây giờ là 8 giờ 30.", "It eight thirty is."],
        ["What time do you get up?", "I get up at six o'clock.", "Bạn ngủ dậy lúc mấy giờ?", "Mình dậy lúc 6 giờ.", "I get up in six o'clock."],
        ["What time do you go to bed?", "At nine forty-five.", "Bạn đi ngủ lúc mấy giờ?", "Lúc 9 giờ 45.", "On nine forty-five."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "Chữ t /t/ và chữ d /d/",
      tip: "Cả hai đặt đầu lưỡi sau răng trên. /t/ bật hơi không rung cổ, /d/ có rung cổ.",
      groups: [
        ["t /t/", ["time", "two", "ten", "toast", "take"]],
        ["d /d/", ["dinner", "day", "dog", "door", "do"]],
      ],
    },
  },
  {
    u: 3,
    grammar: {
      title: "Hỏi về các ngày trong tuần",
      patterns: [
        ["What day is it today? – It's + thứ. / Today is + thứ.", "Hỏi hôm nay là thứ mấy. Thứ luôn viết hoa."],
        ["What do you do on + thứ? – I + hoạt động.", "Dùng on trước các ngày: on Monday."],
      ],
      dialogues: [
        ["What day is it today?", "It's Wednesday.", "Hôm nay là thứ mấy?", "Hôm nay là thứ Tư.", "It's on Wednesday day."],
        ["What do you do on Saturdays?", "I do housework.", "Bạn làm gì vào thứ Bảy?", "Mình làm việc nhà.", "I does housework."],
        ["Do you go to school on Sundays?", "No, I don't.", "Bạn có đi học vào Chủ nhật không?", "Không, mình không đi.", "No, I am not go."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "Âm /ʌ/ và âm /e/",
      tip: "Sunday, Monday: /ʌ/ đọc như 'ă' ngắn. Wednesday, red: /e/ đọc như 'e'.",
      groups: [
        ["/ʌ/", ["Sunday", "Monday", "lunch", "fun", "mum"]],
        ["/e/", ["Wednesday", "ten", "red", "bed", "pen"]],
      ],
    },
  },
  {
    u: 4,
    grammar: {
      title: "Sinh nhật và tiệc sinh nhật",
      patterns: [
        ["When's your birthday? – It's in + tháng.", "Dùng in trước tháng: in March."],
        ["What do you want to eat/drink? – I want + đồ ăn/uống.", "Hỏi bạn muốn ăn/uống gì ở bữa tiệc."],
      ],
      dialogues: [
        ["When's your birthday?", "It's in January.", "Sinh nhật của bạn vào khi nào?", "Vào tháng Một.", "It's on January."],
        ["What do you want to drink?", "I want some lemonade.", "Bạn muốn uống gì?", "Mình muốn uống nước chanh.", "I wants some lemonade."],
        ["What do you want to eat?", "I want some chips and grapes.", "Bạn muốn ăn gì?", "Mình muốn ăn khoai tây chiên và nho.", "I want eat chips."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "ch /tʃ/ và j /dʒ/",
      tip: "Cả hai chu môi về trước. ch /tʃ/ chỉ bật hơi (chips), j /dʒ/ có rung cổ (jam).",
      groups: [
        ["ch /tʃ/", ["chips", "chicken", "cheese", "chair", "lunch"]],
        ["j /dʒ/", ["jam", "juice", "January", "June", "July"]],
      ],
    },
  },
  {
    u: 5,
    grammar: {
      title: "Nói về những việc mình làm được",
      patterns: [
        ["Can you + động từ? – Yes, I can. / No, I can't.", "Hỏi bạn có làm được không. Sau can là động từ nguyên mẫu."],
        ["I can + V, but I can't + V.", "Nói việc làm được và chưa làm được."],
      ],
      dialogues: [
        ["Can you swim?", "Yes, I can.", "Bạn biết bơi không?", "Có, mình biết bơi.", "Yes, I can swim do."],
        ["Can you play the piano?", "No, I can't. But I can play the guitar.", "Bạn biết chơi đàn piano không?", "Không, nhưng mình biết chơi đàn ghi-ta.", "No, I can't plays."],
        ["What can she do?", "She can ride a horse.", "Bạn ấy làm được gì?", "Bạn ấy biết cưỡi ngựa.", "She cans ride a horse."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "Chữ i: /aɪ/ và /ɪ/",
      tip: "ride, bike: i /aɪ/ đọc 'ai'. swim, sing: i /ɪ/ đọc 'i' ngắn.",
      groups: [
        ["i /aɪ/", ["ride", "bike", "kite", "fine", "like"]],
        ["i /ɪ/", ["swim", "pink", "sing", "fish", "chips"]],
      ],
    },
  },
  {
    u: 6,
    grammar: {
      title: "Hỏi về trường của em",
      patterns: [
        ["Where's your school? – It's in the + nơi chốn.", "Hỏi trường ở đâu: in the city / village / town."],
        ["How many + danh từ + are there? – There is one... / There are + số...", "Hỏi có bao nhiêu thứ gì."],
      ],
      dialogues: [
        ["Where's your school?", "It's in the village.", "Trường của bạn ở đâu?", "Trường mình ở trong làng.", "It's on village the."],
        ["How many classrooms are there?", "There are twenty classrooms.", "Trường có bao nhiêu phòng học?", "Có hai mươi phòng học.", "There is twenty classroom."],
        ["How many computer rooms are there?", "There is one computer room.", "Có bao nhiêu phòng máy tính?", "Có một phòng máy tính.", "There are one computer rooms."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "ou/ow /aʊ/ và oo /uː/",
      tip: "town, mountain: /aʊ/ đọc 'ao'. school, room: /uː/ đọc 'u' kéo dài.",
      groups: [
        ["ou/ow /aʊ/", ["town", "mountain", "playground", "down", "house"]],
        ["oo /uː/", ["school", "room", "pool", "food", "zoo"]],
      ],
    },
  },
  {
    u: 7,
    grammar: {
      title: "Hỏi về thời khoá biểu",
      patterns: [
        ["What subjects do you have today? – I have + môn học.", "Môn học luôn viết hoa chữ cái đầu: Maths, English."],
        ["When do you have + môn? – I have it on + thứ.", "Hỏi học môn đó vào thứ mấy."],
      ],
      dialogues: [
        ["What subjects do you have today?", "I have Maths and English.", "Hôm nay bạn có môn gì?", "Mình có môn Toán và Tiếng Anh.", "I has Maths and English."],
        ["When do you have Science?", "I have it on Tuesdays and Fridays.", "Khi nào bạn có môn Khoa học?", "Mình học vào thứ Ba và thứ Sáu.", "I have it in Tuesdays."],
        ["Do you have Music today?", "Yes, I do.", "Hôm nay bạn có môn Âm nhạc không?", "Có, mình có.", "Yes, I have do."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "th /θ/ và s /s/",
      tip: "th /θ/: đưa đầu lưỡi ra giữa hai hàm răng rồi thổi. s /s/: lưỡi ở sau răng, xì hơi.",
      groups: [
        ["th /θ/", ["Maths", "Thursday", "three", "think", "thank"]],
        ["s /s/", ["science", "sit", "sing", "Saturday", "six"]],
      ],
    },
  },
  {
    u: 8,
    grammar: {
      title: "Môn học yêu thích",
      patterns: [
        ["What's your favourite subject? – It's + môn học.", "Hỏi môn học yêu thích."],
        ["Why do you like + môn? – Because I want to be + a/an + nghề.", "Hỏi lí do. Because = bởi vì."],
      ],
      dialogues: [
        ["What's your favourite subject?", "It's Art.", "Môn học yêu thích của bạn là gì?", "Là môn Mĩ thuật.", "It's a Art subject."],
        ["Why do you like Art?", "Because I want to be a painter.", "Tại sao bạn thích Mĩ thuật?", "Vì mình muốn trở thành họa sĩ.", "Because I want be painter."],
        ["Who's your English teacher?", "It's Miss Hien.", "Giáo viên tiếng Anh của bạn là ai?", "Là cô Hiền.", "She Miss Hien is."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "ai/ay /eɪ/ và i_e /aɪ/",
      tip: "painter, play: /eɪ/ đọc 'ây'. like, why: /aɪ/ đọc 'ai'.",
      groups: [
        ["ai/ay /eɪ/", ["painter", "play", "day", "rain", "paint"]],
        ["i /aɪ/", ["like", "why", "bike", "nice", "time"]],
      ],
    },
  },
  {
    u: 9,
    grammar: {
      title: "Ngày hội thể thao",
      patterns: [
        ["When's your sports day? – It's in + tháng.", "Hỏi ngày hội thể thao vào tháng mấy."],
        ["Is your sports day in + tháng? – Yes, it is. / No, it isn't.", "Đoán tháng."],
      ],
      dialogues: [
        ["When's your sports day?", "It's in October.", "Ngày hội thể thao của bạn vào khi nào?", "Vào tháng Mười.", "It's at October."],
        ["Is your sports day in May?", "No, it isn't. It's in June.", "Ngày hội thể thao vào tháng Năm à?", "Không, vào tháng Sáu.", "No, it is. In June."],
        ["What are you going to do on sports day?", "I'm going to play basketball.", "Bạn sẽ làm gì vào ngày hội thể thao?", "Mình sẽ chơi bóng rổ.", "I going play basketball."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "-ay /eɪ/ và -er /ə/ ở cuối từ",
      tip: "May, day: /eɪ/ rõ ràng. September, number: -er đọc /ə/ rất nhẹ ở cuối.",
      groups: [
        ["-ay /eɪ/", ["May", "day", "play", "today", "birthday"]],
        ["-er /ə/", ["September", "October", "November", "December", "number"]],
      ],
    },
  },
  {
    u: 10,
    grammar: {
      title: "Kỳ nghỉ hè đã qua",
      patterns: [
        ["Where were you + thời gian quá khứ? – I was + in/at/on + nơi chốn.", "was/were là quá khứ của am/is/are."],
        ["Were you + nơi chốn + last weekend? – Yes, I was. / No, I wasn't.", "Hỏi bạn có ở đâu đó không."],
      ],
      dialogues: [
        ["Where were you last summer?", "I was at the beach.", "Hè năm ngoái bạn ở đâu?", "Mình ở bãi biển.", "I am at the beach."],
        ["Were you in the countryside last weekend?", "Yes, I was.", "Cuối tuần trước bạn ở nông thôn à?", "Ừ, đúng vậy.", "Yes, I were."],
        ["Where was he yesterday?", "He was at the campsite.", "Hôm qua bạn ấy ở đâu?", "Bạn ấy ở khu cắm trại.", "He were at the campsite."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "ea/ee /iː/ và a /æ/",
      tip: "beach, tree: /iː/ đọc 'i' dài. campsite, last: /æ/ bẹt miệng.",
      groups: [
        ["ea/ee /iː/", ["beach", "sea", "tree", "see", "green"]],
        ["a /æ/", ["campsite", "camp", "hat", "bag", "cat"]],
      ],
    },
  },
  {
    u: 11,
    grammar: {
      title: "Hỏi nơi sinh sống",
      patterns: [
        ["Where do you live? – I live in/on + nơi chốn.", "in + thành phố/làng, on + tên đường."],
        ["What's it like? – It's + tính từ.", "Hỏi nơi đó như thế nào: big, quiet, busy..."],
      ],
      dialogues: [
        ["Where do you live?", "I live in Ha Noi.", "Bạn sống ở đâu?", "Mình sống ở Hà Nội.", "I lives in Ha Noi."],
        ["What street do you live on?", "I live on Tran Phu Street.", "Bạn sống ở phố nào?", "Mình sống ở phố Trần Phú.", "I live in on Tran Phu."],
        ["Does she live in a city?", "No, she doesn't. She lives in a village.", "Bạn ấy sống ở thành phố à?", "Không, bạn ấy sống ở làng.", "No, she don't."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "i /ɪ/ và ee /iː/",
      tip: "city, live: /ɪ/ ngắn. street, tree: /iː/ dài, kéo môi sang hai bên như cười.",
      groups: [
        ["i /ɪ/", ["city", "live", "village", "big", "sit"]],
        ["ee /iː/", ["street", "tree", "green", "see", "sleep"]],
      ],
    },
  },
  {
    u: 12,
    grammar: {
      title: "Nghề nghiệp và nơi làm việc",
      patterns: [
        ["What does your father/mother do? – He's/She's + a/an + nghề.", "Hỏi nghề của bố mẹ."],
        ["Where does he/she work? – He/She works in/at + nơi làm việc.", "Ngôi thứ ba thêm -s: works."],
      ],
      dialogues: [
        ["What does your mother do?", "She's a nurse.", "Mẹ bạn làm nghề gì?", "Mẹ mình là y tá.", "She's nurse."],
        ["Where does she work?", "She works in a hospital.", "Mẹ bạn làm việc ở đâu?", "Mẹ mình làm ở bệnh viện.", "She work in a hospital."],
        ["What does your uncle do?", "He's an actor.", "Chú của bạn làm nghề gì?", "Chú ấy là diễn viên.", "He's a actor."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "ar /ɑː/ và ur /ɜː/",
      tip: "farmer, car: /ɑː/ mở rộng miệng 'a' dài. nurse, turn: /ɜː/ đọc 'ơ' dài.",
      groups: [
        ["ar /ɑː/", ["farmer", "car", "park", "garden", "star"]],
        ["ur /ɜː/", ["nurse", "turn", "purple", "hurt", "Thursday"]],
      ],
    },
  },
  {
    u: 13,
    grammar: {
      title: "Hỏi về ngoại hình",
      patterns: [
        ["What does he/she look like? – He's/She's + tính từ.", "Hỏi ai đó trông như thế nào: tall, short, slim..."],
        ["He/She has + tính từ + bộ phận.", "Miêu tả: She has long hair."],
      ],
      dialogues: [
        ["What does your brother look like?", "He's tall and slim.", "Anh trai bạn trông như thế nào?", "Anh ấy cao và gầy.", "He look tall and slim."],
        ["What does Mai look like?", "She has long hair and big eyes.", "Mai trông như thế nào?", "Bạn ấy có tóc dài và mắt to.", "She have long hairs."],
        ["Is your teacher short?", "No, she isn't. She's tall.", "Cô giáo bạn thấp à?", "Không, cô ấy cao.", "No, she is tall not."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "l /l/ và r /r/",
      tip: "/l/: đầu lưỡi chạm lợi trên. /r/: cong lưỡi lên nhưng không chạm, môi hơi tròn.",
      groups: [
        ["l /l/", ["long", "little", "leg", "look", "lion"]],
        ["r /r/", ["round", "red", "run", "rabbit", "rice"]],
      ],
    },
  },
  {
    u: 14,
    grammar: {
      title: "Hoạt động hằng ngày",
      patterns: [
        ["What do you do in the morning/afternoon/evening? – I + hoạt động.", "Dùng in the trước buổi trong ngày."],
        ["What does he/she do in the evening? – He/She + V(s/es).", "Ngôi thứ ba: watches, does, goes."],
      ],
      dialogues: [
        ["What do you do in the morning?", "I go to school.", "Buổi sáng bạn làm gì?", "Mình đi học.", "I goes to school."],
        ["What does your sister do in the evening?", "She watches TV.", "Chị bạn làm gì vào buổi tối?", "Chị ấy xem TV.", "She watch TV."],
        ["What do you do in the afternoon?", "I play football with my friends.", "Buổi chiều bạn làm gì?", "Mình đá bóng với bạn bè.", "I playing football with friends."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "tch /tʃ/ và sh /ʃ/",
      tip: "watch: /tʃ/ bật nhanh như 'ch'. shop: /ʃ/ xì hơi kéo dài 'sh-'.",
      groups: [
        ["tch /tʃ/", ["watch", "catch", "kitchen", "match", "lunch"]],
        ["sh /ʃ/", ["shop", "shower", "fish", "shoe", "wash"]],
      ],
    },
  },
  {
    u: 15,
    grammar: {
      title: "Cuối tuần của gia đình",
      patterns: [
        ["What does your mother do at the weekend? – She + V(s/es).", "Hỏi người thân làm gì vào cuối tuần."],
        ["Where does he go on Sundays? – He goes to the + nơi chốn.", "go → goes với he/she."],
      ],
      dialogues: [
        ["What does your father do at the weekend?", "He cooks meals.", "Bố bạn làm gì vào cuối tuần?", "Bố mình nấu ăn.", "He cook meals."],
        ["Where does your mother go on Saturdays?", "She goes to the shopping centre.", "Mẹ bạn đi đâu vào thứ Bảy?", "Mẹ mình đi trung tâm mua sắm.", "She go to shopping centre."],
        ["Do you go to the cinema at the weekend?", "Yes, I do.", "Bạn có đi xem phim cuối tuần không?", "Có, mình có đi.", "Yes, I go do."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "s đọc /s/ và s đọc /z/",
      tip: "Đầu từ hoặc sau âm không rung (sports, bus): /s/. Sau âm rung hoặc nguyên âm (goes, plays, is): /z/.",
      groups: [
        ["s /s/", ["sports", "swim", "sun", "seven", "bus"]],
        ["s /z/", ["goes", "plays", "is", "his", "does"]],
      ],
    },
  },
  {
    u: 16,
    grammar: {
      title: "Hỏi về thời tiết",
      patterns: [
        ["What's the weather like today? – It's + tính từ.", "Hỏi thời tiết: sunny, rainy, cloudy, windy."],
        ["Is it + tính từ + today? – Yes, it is. / No, it isn't.", "Đoán thời tiết."],
      ],
      dialogues: [
        ["What's the weather like today?", "It's sunny.", "Hôm nay thời tiết thế nào?", "Trời nắng.", "It sunny is."],
        ["Is it rainy in Ha Noi?", "No, it isn't. It's cloudy.", "Ở Hà Nội trời có mưa không?", "Không, trời nhiều mây.", "No, it is cloud."],
        ["What was the weather like yesterday?", "It was windy.", "Hôm qua thời tiết thế nào?", "Trời có gió.", "It is windy yesterday."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "y cuối từ: /i/ và /aɪ/",
      tip: "sunny, windy: y đọc /i/ nhẹ. sky, why: y đọc /aɪ/ như 'ai'.",
      groups: [
        ["y /i/", ["sunny", "windy", "cloudy", "rainy", "happy"]],
        ["y /aɪ/", ["sky", "fly", "why", "my", "try"]],
      ],
    },
  },
  {
    u: 17,
    grammar: {
      title: "Chỉ đường trong thành phố",
      patterns: [
        ["Where's the + nơi chốn? – Go straight / Turn left / Turn right.", "Hỏi và chỉ đường đơn giản."],
        ["How can I get to the + nơi chốn? – ...", "Một cách hỏi đường khác lịch sự hơn."],
      ],
      dialogues: [
        ["Excuse me, where's the bookshop?", "Go straight. It's on the left.", "Xin lỗi, hiệu sách ở đâu ạ?", "Đi thẳng. Nó ở bên trái.", "Straight go. It left."],
        ["How can I get to the park?", "Turn right at the corner.", "Làm sao để đến công viên?", "Rẽ phải ở góc đường.", "Turn at right corner the."],
        ["Is the museum near here?", "Yes, it is. Turn left and go straight.", "Bảo tàng có gần đây không?", "Có. Rẽ trái rồi đi thẳng.", "Yes, it near is."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "Âm cuối /t/ và /n/",
      tip: "Đừng bỏ âm cuối! left, right kết thúc bằng /t/ bật nhẹ; turn, town kết thúc bằng /n/ ngân qua mũi.",
      groups: [
        ["/t/ cuối", ["left", "right", "street", "straight", "get"]],
        ["/n/ cuối", ["turn", "town", "down", "green", "ten"]],
      ],
    },
  },
  {
    u: 18,
    grammar: {
      title: "Hỏi vị trí ở trung tâm mua sắm",
      patterns: [
        ["Where's the + cửa hàng? – It's next to / behind / opposite / between + ...", "Dùng giới từ chỉ vị trí."],
        ["Is there a + cửa hàng + near here? – Yes, there is.", "Hỏi có cửa hàng nào gần đây không."],
      ],
      dialogues: [
        ["Where's the bakery?", "It's next to the bookshop.", "Tiệm bánh ở đâu?", "Nó ở cạnh hiệu sách.", "It's next the bookshop."],
        ["Where's the toy shop?", "It's between the cinema and the café.", "Cửa hàng đồ chơi ở đâu?", "Nó ở giữa rạp phim và quán cà phê.", "It's between the cinema with café."],
        ["Is there a pharmacy near here?", "Yes, there is. It's opposite the park.", "Có hiệu thuốc nào gần đây không?", "Có, nó đối diện công viên.", "Yes, it there is."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "o /ɒ/ và o /ʌ/",
      tip: "shop, box: /ɒ/ tròn môi ngắn. money, mother: /ʌ/ đọc như 'ă'.",
      groups: [
        ["o /ɒ/", ["opposite", "shop", "clock", "doll", "box"]],
        ["o /ʌ/", ["money", "Monday", "mother", "brother", "son"]],
      ],
    },
  },
  {
    u: 19,
    grammar: {
      title: "Thế giới động vật",
      patterns: [
        ["What animals are these? – They're + con vật (số nhiều).", "Hỏi những con này là con gì."],
        ["Why do you like + con vật? – Because they + V + trạng từ.", "Trạng từ đuôi -ly: quickly, loudly, beautifully."],
      ],
      dialogues: [
        ["What animals are these?", "They're giraffes.", "Đây là những con gì?", "Đây là những con hươu cao cổ.", "It's giraffe."],
        ["Why do you like lions?", "Because they roar loudly.", "Tại sao bạn thích sư tử?", "Vì chúng gầm rất to.", "Because they roars loud."],
        ["Why do you like peacocks?", "Because they dance beautifully.", "Tại sao bạn thích công?", "Vì chúng múa rất đẹp.", "Because they dance beautiful."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "l /l/ và qu /kw/",
      tip: "lion: /l/ chạm lưỡi. quick: qu đọc /kw/ như 'quờ' nhanh, môi tròn.",
      groups: [
        ["l /l/", ["lion", "loudly", "lovely", "leg", "long"]],
        ["qu /kw/", ["quick", "quickly", "queen", "quiet", "question"]],
      ],
    },
  },
  {
    u: 20,
    grammar: {
      title: "Ở trại hè",
      patterns: [
        ["What's he/she doing? – He's/She's + V-ing.", "Hỏi một người đang làm gì."],
        ["What are they doing? – They're + V-ing.", "Hỏi nhiều người đang làm gì."],
      ],
      dialogues: [
        ["What are they doing?", "They're putting up a tent.", "Họ đang làm gì?", "Họ đang dựng lều.", "They putting up a tent."],
        ["What's she doing?", "She's taking a photo.", "Bạn ấy đang làm gì?", "Bạn ấy đang chụp ảnh.", "She's take a photo."],
        ["Are they singing songs?", "Yes, they are.", "Họ đang hát à?", "Đúng vậy.", "Yes, they do."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "-ing /ɪŋ/ và -ink /ɪŋk/",
      tip: "singing: kết thúc bằng /ŋ/ ngân mũi. think, pink: thêm /k/ bật nhẹ ở cuối.",
      groups: [
        ["-ing /ɪŋ/", ["singing", "dancing", "camping", "taking", "telling"]],
        ["-ink /ɪŋk/", ["think", "pink", "drink", "sink", "wink"]],
      ],
    },
  },
];
