import type { UnitLesson } from "./types";

export const GRADE_3_LESSONS: UnitLesson[] = [
  {
    u: 1,
    grammar: {
      title: "Chào hỏi và giới thiệu bản thân",
      patterns: [
        ["Hello. / Hi. I'm + tên.", "Chào và nói tên mình. I'm là viết gọn của I am."],
        ["How are you? – I'm fine, thank you.", "Hỏi thăm sức khoẻ và trả lời lịch sự."],
        ["Goodbye. / Bye.", "Chào tạm biệt khi ra về."],
      ],
      dialogues: [
        ["Hello. I'm Mai.", "Hi, Mai. I'm Ben.", "Xin chào. Mình là Mai.", "Chào Mai. Mình là Ben.", "Hi, Mai. I Ben."],
        ["How are you?", "I'm fine, thank you.", "Bạn có khoẻ không?", "Mình khoẻ, cảm ơn bạn.", "I fine, thank."],
        ["Goodbye, Lucy.", "Bye, Nam.", "Tạm biệt Lucy.", "Tạm biệt Nam.", "Hello, Nam. I'm fine."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "Chữ b /b/ và chữ h /h/",
      tip: "/b/: mím hai môi rồi bật hơi ra. /h/: há miệng, thở nhẹ ra như khi hà hơi vào kính.",
      groups: [
        ["b /b/", ["bye", "Ben", "bag", "ball", "book"]],
        ["h /h/", ["hello", "hi", "how", "hat", "hand"]],
      ],
    },
  },
  {
    u: 2,
    grammar: {
      title: "Hỏi tên và tuổi",
      patterns: [
        ["What's your name? – My name's + tên.", "Hỏi tên. What's = What is, name's = name is."],
        ["How old are you? – I'm + số + years old.", "Hỏi tuổi. Có thể trả lời ngắn: I'm eight."],
      ],
      dialogues: [
        ["What's your name?", "My name's Linh.", "Bạn tên là gì?", "Tên mình là Linh.", "My name Linh is."],
        ["How old are you?", "I'm eight years old.", "Bạn bao nhiêu tuổi?", "Mình tám tuổi.", "I eight years."],
        ["How do you spell your name?", "L-I-N-H.", "Bạn đánh vần tên mình thế nào?", "L-I-N-H.", "I'm Linh years old."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "Chữ m /m/ và chữ n /n/",
      tip: "/m/: ngậm môi, ngân âm qua mũi. /n/: đặt đầu lưỡi sau răng trên, ngân qua mũi.",
      groups: [
        ["m /m/", ["my", "Mary", "mum", "milk", "mouse"]],
        ["n /n/", ["name", "nine", "nose", "Nam", "nut"]],
      ],
    },
  },
  {
    u: 3,
    grammar: {
      title: "Giới thiệu bạn bè",
      patterns: [
        ["This is + tên. / That's + tên.", "This: người ở gần. That: người ở xa."],
        ["Is this/that + tên? – Yes, it is. / No, it isn't.", "Hỏi có phải là ai đó không."],
      ],
      dialogues: [
        ["Who's this?", "This is my friend Ben.", "Đây là ai?", "Đây là bạn mình, Ben.", "This my friend is Ben."],
        ["Is that Lucy?", "Yes, it is.", "Kia có phải Lucy không?", "Vâng, đúng rồi.", "Yes, it isn't."],
        ["Is this Mr Long?", "No, it isn't. It's Mr Loc.", "Đây có phải thầy Long không?", "Không phải. Đó là thầy Lộc.", "No, it is. It Mr Loc."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "Chữ th: âm /θ/ và /ð/",
      tip: "Đặt đầu lưỡi giữa hai hàm răng. /θ/ chỉ thổi hơi (không rung cổ), /ð/ có rung cổ họng.",
      groups: [
        ["th /θ/", ["thank", "three", "thin", "bath", "think"]],
        ["th /ð/", ["this", "that", "they", "mother", "brother"]],
      ],
    },
  },
  {
    u: 4,
    grammar: {
      title: "Hỏi bộ phận cơ thể và ra lệnh",
      patterns: [
        ["What's this? – It's + a/an + danh từ.", "Hỏi đây là cái gì. Dùng an trước nguyên âm: an ear, an eye."],
        ["Touch / Open your + bộ phận!", "Câu ra lệnh: động từ đứng đầu câu."],
      ],
      dialogues: [
        ["What's this?", "It's a nose.", "Đây là cái gì?", "Đó là cái mũi.", "It's nose a."],
        ["What's this?", "It's an eye.", "Đây là cái gì?", "Đó là con mắt.", "It's a eye."],
        ["Touch your ear, please!", "OK!", "Hãy chạm vào tai của em!", "Vâng ạ!", "Your touch ear!"],
      ],
    },
    sound: {
      kind: "phonics",
      title: "air /eə/ và ear /ɪə/",
      tip: "air /eə/: mở miệng như chữ e rồi lướt sang ơ. ear /ɪə/: bắt đầu như i rồi lướt sang ơ.",
      groups: [
        ["air /eə/", ["hair", "chair", "fair", "pair", "stairs"]],
        ["ear /ɪə/", ["ear", "hear", "near", "dear", "year"]],
      ],
    },
  },
  {
    u: 5,
    grammar: {
      title: "Hỏi về sở thích",
      patterns: [
        ["What's your hobby? – It's + V-ing.", "Hỏi sở thích. Thêm -ing vào động từ: swim → swimming."],
        ["My hobby is + V-ing. / I like + V-ing.", "Hai cách nói mình thích làm gì."],
      ],
      dialogues: [
        ["What's your hobby?", "It's singing.", "Sở thích của bạn là gì?", "Đó là ca hát.", "It's sing."],
        ["Do you like dancing?", "Yes, I do.", "Bạn có thích nhảy không?", "Có, mình thích.", "Yes, I like."],
        ["What's her hobby?", "Her hobby is drawing.", "Sở thích của bạn ấy là gì?", "Sở thích của bạn ấy là vẽ.", "She hobby drawing."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "Chữ p /p/ và chữ r /r/",
      tip: "/p/: mím môi rồi bật hơi mạnh (giống b nhưng không rung cổ). /r/: cong lưỡi, không chạm vòm miệng.",
      groups: [
        ["p /p/", ["paint", "pen", "pink", "pig", "park"]],
        ["r /r/", ["run", "red", "read", "rabbit", "ruler"]],
      ],
    },
  },
  {
    u: 6,
    grammar: {
      title: "Hỏi về các phòng ở trường",
      patterns: [
        ["Is this our + phòng? – Yes, it is. / No, it isn't.", "Hỏi đây có phải là phòng của trường mình không."],
        ["Let's go to the + phòng. – OK, let's go.", "Rủ bạn cùng đi đâu đó. Let's = Let us."],
      ],
      dialogues: [
        ["Is this our library?", "Yes, it is.", "Đây có phải thư viện của chúng mình không?", "Vâng, đúng rồi.", "Yes, it are."],
        ["Is this our gym?", "No, it isn't. It's our music room.", "Đây có phải phòng thể chất không?", "Không phải. Đó là phòng âm nhạc.", "No, it is. Our music room."],
        ["Let's go to the playground.", "OK, let's go.", "Chúng mình ra sân chơi đi.", "Được, đi thôi.", "OK, go let's."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "Cụm pl và cl",
      tip: "Đọc liền hai phụ âm, không chèn thêm âm ở giữa: pl như 'pờl' rất nhanh, cl như 'cờl' rất nhanh.",
      groups: [
        ["pl /pl/", ["play", "playground", "plane", "plate", "please"]],
        ["cl /kl/", ["class", "classroom", "clock", "clean", "climb"]],
      ],
    },
  },
  {
    u: 7,
    grammar: {
      title: "Hiệu lệnh trong lớp và xin phép",
      patterns: [
        ["Động từ + please!", "Lời đề nghị lịch sự: Stand up, please!"],
        ["May I + động từ? – Yes, you can. / No, you can't.", "Xin phép thầy cô làm gì đó."],
      ],
      dialogues: [
        ["May I come in?", "Yes, you can.", "Em vào lớp được không ạ?", "Được, em vào đi.", "Yes, you may can."],
        ["May I go out?", "No, you can't.", "Em ra ngoài được không ạ?", "Không, em không được ra.", "No, you can."],
        ["Sit down, please!", "Thank you, Miss Hoa.", "Các em ngồi xuống nào!", "Em cảm ơn cô Hoa.", "Down sit, thank."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "Cụm sp và st",
      tip: "Bắt đầu bằng tiếng xì nhẹ /s/ rồi bật ngay /p/ hoặc /t/, không đọc thành 'xờ-pờ'.",
      groups: [
        ["sp /sp/", ["speak", "spell", "sport", "spoon", "spider"]],
        ["st /st/", ["stand", "stop", "star", "story", "student"]],
      ],
    },
  },
  {
    u: 8,
    grammar: {
      title: "Nói về đồ dùng học tập",
      patterns: [
        ["I have + a/an + đồ vật.", "Nói mình có cái gì."],
        ["Do you have + a/an + đồ vật? – Yes, I do. / No, I don't.", "Hỏi bạn có cái gì không."],
      ],
      dialogues: [
        ["Do you have a ruler?", "Yes, I do.", "Bạn có thước kẻ không?", "Có, mình có.", "Yes, I have do."],
        ["Do you have an eraser?", "No, I don't.", "Bạn có cục tẩy không?", "Không, mình không có.", "No, I doesn't."],
        ["What do you have?", "I have a pencil case.", "Bạn có gì vậy?", "Mình có một hộp bút.", "I has a pencil case."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "Chữ oo /ʊ/ và chữ a /æ/",
      tip: "oo trong book /ʊ/: u ngắn, môi hơi tròn. a trong bag /æ/: mở miệng rộng, giữa a và e.",
      groups: [
        ["oo /ʊ/", ["book", "notebook", "look", "good", "cook"]],
        ["a /æ/", ["bag", "cat", "map", "hat", "black"]],
      ],
    },
  },
  {
    u: 9,
    grammar: {
      title: "Hỏi màu sắc",
      patterns: [
        ["What colour is it? – It's + màu.", "Hỏi màu của 1 vật."],
        ["What colour are they? – They're + màu.", "Hỏi màu của nhiều vật. They're = They are."],
      ],
      dialogues: [
        ["What colour is your bag?", "It's blue.", "Cặp của bạn màu gì?", "Nó màu xanh dương.", "They're blue."],
        ["What colour are your pens?", "They're red.", "Bút của bạn màu gì?", "Chúng màu đỏ.", "It's reds."],
        ["Is your ruler green?", "No, it isn't. It's yellow.", "Thước của bạn màu xanh lá à?", "Không, nó màu vàng.", "No, it is yellow."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "Cụm bl và br",
      tip: "bl: môi bật /b/ rồi lưỡi chạm răng trên cho /l/. br: bật /b/ rồi cong lưỡi cho /r/.",
      groups: [
        ["bl /bl/", ["black", "blue", "block", "blanket", "blow"]],
        ["br /br/", ["brown", "bread", "brother", "bring", "brush"]],
      ],
    },
  },
  {
    u: 10,
    grammar: {
      title: "Hoạt động giờ ra chơi",
      patterns: [
        ["What do you do at break time? – I + hoạt động.", "Hỏi bạn làm gì giờ ra chơi."],
        ["I play + môn thể thao / trò chơi.", "Với môn thể thao không dùng 'the': play football."],
      ],
      dialogues: [
        ["What do you do at break time?", "I play football.", "Giờ ra chơi bạn làm gì?", "Mình chơi bóng đá.", "I play the football at."],
        ["Do you play chess at break time?", "Yes, I do.", "Bạn có chơi cờ giờ ra chơi không?", "Có, mình có chơi.", "Yes, I play do."],
        ["What does Mai do at break time?", "She chats with her friends.", "Mai làm gì giờ ra chơi?", "Bạn ấy trò chuyện với bạn bè.", "She chat her friends."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "Chữ f /f/ và chữ v /v/",
      tip: "Cắn nhẹ môi dưới bằng răng trên. /f/ chỉ thổi hơi, /v/ thì rung cổ.",
      groups: [
        ["f /f/", ["football", "fish", "fine", "family", "fun"]],
        ["v /v/", ["volleyball", "van", "very", "violin", "vet"]],
      ],
    },
  },
  {
    u: 11,
    grammar: {
      title: "Giới thiệu người trong gia đình",
      patterns: [
        ["Who's this/that? – It's my + người thân.", "Hỏi đây/kia là ai trong ảnh."],
        ["How old is he/she? – He's/She's + số.", "Hỏi tuổi của người khác."],
      ],
      dialogues: [
        ["Who's that?", "It's my brother.", "Kia là ai?", "Đó là anh trai mình.", "It's me brother."],
        ["How old is your sister?", "She's twelve.", "Chị bạn bao nhiêu tuổi?", "Chị ấy mười hai tuổi.", "He's twelve years."],
        ["Is this your father?", "Yes, it is.", "Đây có phải bố bạn không?", "Vâng, đúng rồi.", "Yes, he are."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "Chữ o trong old /əʊ/ và ure trong sure /ʊə/",
      tip: "old /əʊ/: đọc ơ rồi tròn môi sang u. sure /ʊə/: bắt đầu u rồi trượt sang ơ.",
      groups: [
        ["o /əʊ/", ["old", "go", "no", "home", "nose"]],
        ["ure /ʊə/", ["sure", "pure", "cure", "tour", "poor"]],
      ],
    },
  },
  {
    u: 12,
    grammar: {
      title: "Hỏi về nghề nghiệp",
      patterns: [
        ["What's his/her job? – He's/She's + a/an + nghề.", "Hỏi nghề của ai đó."],
        ["Is he/she + a/an + nghề? – Yes, he/she is. / No, he/she isn't.", "Đoán nghề của ai đó."],
      ],
      dialogues: [
        ["What's her job?", "She's a nurse.", "Cô ấy làm nghề gì?", "Cô ấy là y tá.", "She's nurse a."],
        ["Is he a farmer?", "No, he isn't. He's a driver.", "Chú ấy là nông dân phải không?", "Không, chú ấy là tài xế.", "No, he is. Driver."],
        ["What's your father's job?", "He's a doctor.", "Bố bạn làm nghề gì?", "Bố mình là bác sĩ.", "He doctor is."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "Cụm er /ə/ và or /ɔː/",
      tip: "er ở cuối từ (teacher, farmer) đọc /ə/ rất nhẹ. or trong short, sport đọc /ɔː/ dài, tròn môi.",
      groups: [
        ["er /ə/", ["teacher", "farmer", "singer", "driver", "sister"]],
        ["or /ɔː/", ["for", "short", "sport", "fork", "horse"]],
      ],
    },
  },
  {
    u: 13,
    grammar: {
      title: "Hỏi vị trí đồ vật trong nhà",
      patterns: [
        ["Where's the + vật? – It's here/there.", "Hỏi vị trí của 1 vật."],
        ["Where are the + vật? – They're in/on the + chỗ.", "Hỏi vị trí của nhiều vật."],
      ],
      dialogues: [
        ["Where's the lamp?", "It's on the table.", "Cái đèn ở đâu?", "Nó ở trên bàn.", "They're on the table."],
        ["Where are the chairs?", "They're in the kitchen.", "Mấy cái ghế ở đâu?", "Chúng ở trong bếp.", "It's in kitchen the."],
        ["Is the bed in the bedroom?", "Yes, it is.", "Cái giường ở trong phòng ngủ à?", "Vâng, đúng rồi.", "Yes, they is."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "Cụm ou và ow /aʊ/",
      tip: "Cả hai đọc /aʊ/: mở miệng a rồi tròn môi về u, như 'ao'.",
      groups: [
        ["ou /aʊ/", ["house", "mouse", "out", "mouth", "cloud"]],
        ["ow /aʊ/", ["now", "how", "down", "brown", "cow"]],
      ],
    },
  },
  {
    u: 14,
    grammar: {
      title: "Miêu tả phòng ngủ",
      patterns: [
        ["There's + a/an + vật + in the room.", "Có 1 vật. There's = There is."],
        ["There are + số + vật (số nhiều).", "Có nhiều vật."],
        ["The + vật + is/are + tính từ.", "Miêu tả đồ vật: The bed is big."],
      ],
      dialogues: [
        ["What's in your bedroom?", "There's a desk and a bed.", "Phòng ngủ của bạn có gì?", "Có một cái bàn học và một cái giường.", "There are a desk."],
        ["How many windows are there?", "There are two windows.", "Có mấy cửa sổ?", "Có hai cửa sổ.", "There is two window."],
        ["Is your room big?", "No, it isn't. It's small.", "Phòng của bạn có rộng không?", "Không, nó nhỏ.", "No, it small is."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "Chữ oo: /uː/ dài và /ʊ/ ngắn",
      tip: "room, school đọc /uː/ dài. book, look đọc /ʊ/ ngắn và nhanh.",
      groups: [
        ["oo /uː/", ["room", "school", "moon", "food", "zoo"]],
        ["oo /ʊ/", ["book", "look", "good", "foot", "wood"]],
      ],
    },
  },
  {
    u: 15,
    grammar: {
      title: "Mời và gọi đồ ăn, đồ uống",
      patterns: [
        ["Would you like some + đồ ăn? – Yes, please. / No, thanks.", "Mời ai đó ăn uống lịch sự."],
        ["What would you like to eat/drink? – I'd like some + món, please.", "Hỏi muốn ăn/uống gì. I'd = I would."],
      ],
      dialogues: [
        ["Would you like some milk?", "Yes, please.", "Con uống chút sữa nhé?", "Vâng ạ.", "Yes, I like please."],
        ["What would you like to eat?", "I'd like some rice, please.", "Con muốn ăn gì?", "Con muốn ăn cơm ạ.", "I like eat rice."],
        ["Would you like some fish?", "No, thanks.", "Con ăn chút cá nhé?", "Dạ thôi ạ, con cảm ơn.", "No, I would."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "Cụm ea: /iː/ và /e/",
      tip: "Đa số ea đọc /iː/ dài (eat, meat). Một số từ đọc /e/ ngắn: bread, head.",
      groups: [
        ["ea /iː/", ["eat", "meat", "bean", "tea", "sea"]],
        ["ea /e/", ["bread", "head", "breakfast", "weather", "ready"]],
      ],
    },
  },
  {
    u: 16,
    grammar: {
      title: "Hỏi về thú cưng",
      patterns: [
        ["Do you have any + con vật (số nhiều)? – Yes, I do. / No, I don't.", "Hỏi bạn có nuôi con gì không."],
        ["How many + con vật + do you have? – I have + số + con vật.", "Hỏi số lượng."],
      ],
      dialogues: [
        ["Do you have any cats?", "Yes, I do.", "Bạn có nuôi mèo không?", "Có, mình có.", "Yes, I does."],
        ["How many dogs do you have?", "I have two dogs.", "Bạn có mấy con chó?", "Mình có hai con chó.", "I have two dog."],
        ["Do you have any parrots?", "No, I don't. I have a rabbit.", "Bạn có con vẹt nào không?", "Không, mình có một con thỏ.", "No, I not have."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "Chữ o: /ɒ/ ngắn và /əʊ/",
      tip: "dog, box đọc /ɒ/ ngắn, miệng tròn. go, home đọc /əʊ/ trượt từ ơ sang u.",
      groups: [
        ["o /ɒ/", ["dog", "box", "hot", "frog", "clock"]],
        ["o /əʊ/", ["go", "home", "goldfish", "bone", "rose"]],
      ],
    },
  },
  {
    u: 17,
    grammar: {
      title: "Nói về đồ chơi",
      patterns: [
        ["He/She/It has + đồ vật.", "Ngôi thứ ba số ít dùng has."],
        ["I/We/You/They have + đồ vật.", "Các ngôi còn lại dùng have."],
      ],
      dialogues: [
        ["What toys does she have?", "She has a teddy bear.", "Bạn ấy có đồ chơi gì?", "Bạn ấy có một con gấu bông.", "She have a teddy bear."],
        ["What toys do they have?", "They have two kites.", "Họ có đồ chơi gì?", "Họ có hai con diều.", "They has two kite."],
        ["Does he have a car?", "Yes, he does. He has a red car.", "Bạn ấy có ô tô đồ chơi không?", "Có. Bạn ấy có một chiếc ô tô màu đỏ.", "Yes, he have."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "Chữ i /aɪ/ và oy /ɔɪ/",
      tip: "kite /aɪ/: đọc 'ai'. toy /ɔɪ/: đọc 'oi' tròn môi.",
      groups: [
        ["i /aɪ/", ["kite", "bike", "five", "nine", "white"]],
        ["oy /ɔɪ/", ["toy", "boy", "joy", "enjoy", "soy"]],
      ],
    },
  },
  {
    u: 18,
    grammar: {
      title: "Hỏi ai đó đang làm gì",
      patterns: [
        ["What are you doing? – I'm + V-ing.", "Hỏi việc đang diễn ra lúc nói (thì hiện tại tiếp diễn)."],
        ["Are you + V-ing? – Yes, I am. / No, I'm not.", "Đoán bạn đang làm gì."],
      ],
      dialogues: [
        ["What are you doing?", "I'm reading.", "Bạn đang làm gì vậy?", "Mình đang đọc sách.", "I reading."],
        ["Are you watching TV?", "No, I'm not. I'm drawing a picture.", "Bạn đang xem TV à?", "Không, mình đang vẽ tranh.", "No, I not. I draw."],
        ["Are you listening to music?", "Yes, I am.", "Bạn đang nghe nhạc à?", "Ừ, đúng rồi.", "Yes, I do."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "Chữ n /n/ và ng /ŋ/",
      tip: "/n/: đầu lưỡi chạm răng trên. ng /ŋ/: cuống lưỡi chạm vòm mềm, như 'ng' trong 'ngủ' nhưng ở cuối từ.",
      groups: [
        ["n /n/", ["nine", "net", "pen", "run", "ten"]],
        ["ng /ŋ/", ["sing", "song", "reading", "long", "king"]],
      ],
    },
  },
  {
    u: 19,
    grammar: {
      title: "Hỏi ai đó đang làm gì ngoài trời",
      patterns: [
        ["What's he/she doing? – He's/She's + V-ing.", "Hỏi người khác đang làm gì."],
        ["Is he/she + V-ing? – Yes, he/she is. / No, he/she isn't.", "Đoán người khác đang làm gì."],
      ],
      dialogues: [
        ["What's she doing?", "She's skipping.", "Bạn ấy đang làm gì?", "Bạn ấy đang nhảy dây.", "She skipping."],
        ["What's he doing?", "He's flying a kite.", "Bạn ấy đang làm gì?", "Bạn ấy đang thả diều.", "He's fly a kite."],
        ["Is Nam cycling?", "No, he isn't. He's skating.", "Nam đang đạp xe à?", "Không, bạn ấy đang trượt pa-tanh.", "No, he not skate."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "Cụm fl và fr",
      tip: "fl: cắn môi thổi /f/ rồi lưỡi chạm răng cho /l/. fr: thổi /f/ rồi cong lưỡi cho /r/.",
      groups: [
        ["fl /fl/", ["fly", "flower", "flag", "floor", "flat"]],
        ["fr /fr/", ["frog", "friend", "fruit", "Friday", "free"]],
      ],
    },
  },
  {
    u: 20,
    grammar: {
      title: "Ở vườn thú",
      patterns: [
        ["What can you see? – I can see + con vật.", "Hỏi bạn nhìn thấy gì."],
        ["What's the + con vật + doing? – It's + V-ing.", "Hỏi con vật đang làm gì."],
      ],
      dialogues: [
        ["What can you see?", "I can see a tiger.", "Bạn nhìn thấy gì?", "Mình nhìn thấy một con hổ.", "I can sees a tiger."],
        ["What's the monkey doing?", "It's climbing.", "Con khỉ đang làm gì?", "Nó đang leo trèo.", "It climbing."],
        ["What are the elephants doing?", "They're counting.", "Những con voi đang làm gì?", "Chúng đang đếm số.", "It's count."],
      ],
    },
    sound: {
      kind: "phonics",
      title: "Chữ a: /ɑː/ dài và /æ/",
      tip: "park, car đọc /ɑː/ dài, mở miệng rộng. cat, hat đọc /æ/ bẹt miệng, ngắn.",
      groups: [
        ["a /ɑː/", ["park", "car", "farm", "star", "garden"]],
        ["a /æ/", ["cat", "hat", "bag", "elephant", "apple"]],
      ],
    },
  },
];
