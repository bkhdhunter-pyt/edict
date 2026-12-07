import type { ReadingPassage } from "./types";

/** Bài đọc lớp 3 — mỗi Unit một đoạn ngắn 4–5 câu */
export const READING_3: Record<number, ReadingPassage> = {
  1: {
    title: "A new friend",
    lines: [
      ["Hello. I'm Lucy.", "Xin chào. Mình là Lucy."],
      ["This morning I meet a new boy at school.", "Sáng nay mình gặp một bạn trai mới ở trường."],
      ["He says, \"Hi, Lucy. I'm Ben.\"", "Bạn ấy nói: \"Chào Lucy. Mình là Ben.\""],
      ["I ask, \"How are you, Ben?\"", "Mình hỏi: \"Bạn có khoẻ không, Ben?\""],
      ["Ben says, \"I'm fine, thank you.\"", "Ben trả lời: \"Mình khoẻ, cảm ơn bạn.\""],
    ],
    questions: [
      ["What is the new boy's name?", "Ben", "Lucy", "Nam"],
      ["Where do they meet?", "At school", "At home", "At the zoo"],
      ["How is Ben?", "He's fine.", "He's sad.", "He's eight."],
    ],
  },
  2: {
    title: "My name is Mary",
    lines: [
      ["Hi! My name's Mary.", "Chào! Tên mình là Mary."],
      ["I'm eight years old.", "Mình tám tuổi."],
      ["My friend's name is Bill.", "Tên bạn của mình là Bill."],
      ["Bill is nine years old.", "Bill chín tuổi."],
      ["We are in the same class.", "Chúng mình học cùng lớp."],
    ],
    questions: [
      ["How old is Mary?", "Eight", "Nine", "Ten"],
      ["Who is Mary's friend?", "Bill", "Ben", "Nam"],
      ["How old is Bill?", "Nine", "Eight", "Seven"],
    ],
  },
  3: {
    title: "My friends",
    lines: [
      ["This is my friend Mai.", "Đây là bạn mình, Mai."],
      ["That is my friend Nam.", "Kia là bạn mình, Nam."],
      ["Mai is happy. She likes to sing.", "Mai rất vui vẻ. Bạn ấy thích hát."],
      ["And that is Ms Hoa. She is our teacher.", "Còn kia là cô Hoa. Cô là cô giáo của chúng mình."],
    ],
    questions: [
      ["Who likes to sing?", "Mai", "Nam", "Ms Hoa"],
      ["Who is the teacher?", "Ms Hoa", "Mai", "Nam"],
      ["Is Nam a teacher?", "No, he isn't.", "Yes, he is."],
    ],
  },
  4: {
    title: "Simon says",
    lines: [
      ["We play a game in class.", "Chúng mình chơi một trò chơi trong lớp."],
      ["The teacher says, \"Touch your nose!\"", "Cô giáo nói: \"Chạm vào mũi!\""],
      ["Then she says, \"Open your mouth!\"", "Sau đó cô nói: \"Há miệng ra!\""],
      ["Then, \"Touch your ears!\"", "Rồi: \"Chạm vào tai!\""],
      ["We laugh a lot. It's fun!", "Chúng mình cười rất nhiều. Thật vui!"],
    ],
    questions: [
      ["What do they touch first?", "Their noses", "Their ears", "Their hands"],
      ["What do they open?", "Their mouths", "Their eyes", "Their books"],
      ["Is the game fun?", "Yes, it is.", "No, it isn't."],
    ],
  },
  5: {
    title: "Our hobbies",
    lines: [
      ["My name is Linh.", "Mình tên là Linh."],
      ["My hobby is drawing. I draw every day.", "Sở thích của mình là vẽ. Mình vẽ mỗi ngày."],
      ["My brother's hobby is swimming.", "Sở thích của anh trai mình là bơi."],
      ["My friend Mai likes dancing.", "Bạn Mai của mình thích nhảy."],
    ],
    questions: [
      ["What is Linh's hobby?", "Drawing", "Swimming", "Dancing"],
      ["Who likes swimming?", "Linh's brother", "Linh", "Mai"],
      ["What does Mai like?", "Dancing", "Cooking", "Running"],
    ],
  },
  6: {
    title: "My school",
    lines: [
      ["This is my school. It is big.", "Đây là trường của mình. Trường rất to."],
      ["This is the library. We read books here.", "Đây là thư viện. Chúng mình đọc sách ở đây."],
      ["That is the gym. We play sports there.", "Kia là phòng thể chất. Chúng mình chơi thể thao ở đó."],
      ["I like the playground best.", "Mình thích sân chơi nhất."],
    ],
    questions: [
      ["Where do they read books?", "In the library", "In the gym", "On the playground"],
      ["Is the school small?", "No, it isn't.", "Yes, it is."],
      ["What does the writer like best?", "The playground", "The library", "The gym"],
    ],
  },
  7: {
    title: "In the classroom",
    lines: [
      ["Ms Hoa comes in.", "Cô Hoa bước vào lớp."],
      ["\"Stand up, please!\" We stand up.", "\"Các em đứng lên nào!\" Chúng mình đứng lên."],
      ["\"Sit down, please!\" We sit down.", "\"Các em ngồi xuống nào!\" Chúng mình ngồi xuống."],
      ["Nam asks, \"May I go out?\"", "Nam hỏi: \"Em ra ngoài được không ạ?\""],
      ["Ms Hoa says, \"Yes, you can.\"", "Cô Hoa nói: \"Được, em đi đi.\""],
    ],
    questions: [
      ["Who comes in?", "Ms Hoa", "Nam", "Mai"],
      ["What does Nam ask?", "May I go out?", "May I come in?", "May I sit down?"],
      ["Can Nam go out?", "Yes, he can.", "No, he can't."],
    ],
  },
  8: {
    title: "My school bag",
    lines: [
      ["Look at my school bag!", "Nhìn cặp sách của mình này!"],
      ["I have two books and a notebook.", "Mình có hai quyển sách và một quyển vở."],
      ["I have a pencil case, too.", "Mình còn có một hộp bút."],
      ["In my pencil case, I have a pen, a pencil and an eraser.", "Trong hộp bút, mình có một bút mực, một bút chì và một cục tẩy."],
      ["I don't have a ruler.", "Mình không có thước kẻ."],
    ],
    questions: [
      ["How many books are there?", "Two", "One", "Three"],
      ["What is in the pencil case?", "A pen, a pencil and an eraser", "A ruler and a book", "A notebook"],
      ["Does the writer have a ruler?", "No", "Yes"],
    ],
  },
  9: {
    title: "Colours I like",
    lines: [
      ["I like colours.", "Mình thích màu sắc."],
      ["My bag is blue.", "Cặp của mình màu xanh dương."],
      ["My pencils are red and yellow.", "Bút chì của mình màu đỏ và vàng."],
      ["My cat is black and white.", "Con mèo của mình màu đen và trắng."],
      ["My favourite colour is green.", "Màu yêu thích của mình là xanh lá."],
    ],
    questions: [
      ["What colour is the bag?", "Blue", "Green", "Red"],
      ["What colour is the cat?", "Black and white", "Red and yellow", "Brown"],
      ["What is the favourite colour?", "Green", "Blue", "Yellow"],
    ],
  },
  10: {
    title: "Break time",
    lines: [
      ["It's break time!", "Đến giờ ra chơi rồi!"],
      ["Nam and Minh play football.", "Nam và Minh chơi bóng đá."],
      ["Mai and Lan play badminton.", "Mai và Lan chơi cầu lông."],
      ["I don't play sports. I chat with my friends.", "Mình không chơi thể thao. Mình trò chuyện với bạn bè."],
    ],
    questions: [
      ["What do Nam and Minh play?", "Football", "Badminton", "Chess"],
      ["Who plays badminton?", "Mai and Lan", "Nam and Minh", "The writer"],
      ["What does the writer do?", "Chats with friends", "Plays football", "Plays chess"],
    ],
  },
  11: {
    title: "My family photo",
    lines: [
      ["This is a photo of my family.", "Đây là ảnh gia đình mình."],
      ["This is my father. He is forty.", "Đây là bố mình. Bố bốn mươi tuổi."],
      ["This is my mother. She is thirty-eight.", "Đây là mẹ mình. Mẹ ba mươi tám tuổi."],
      ["That is my sister. She is twelve.", "Kia là chị gái mình. Chị ấy mười hai tuổi."],
      ["And that is me. I'm eight.", "Còn kia là mình. Mình tám tuổi."],
    ],
    questions: [
      ["How old is the father?", "Forty", "Thirty-eight", "Twelve"],
      ["Who is twelve?", "The sister", "The mother", "The writer"],
      ["How old is the writer?", "Eight", "Twelve", "Ten"],
    ],
  },
  12: {
    title: "Jobs in my family",
    lines: [
      ["My father is a doctor.", "Bố mình là bác sĩ."],
      ["My mother is a teacher.", "Mẹ mình là giáo viên."],
      ["My uncle is a farmer. He works on a farm.", "Chú mình là nông dân. Chú làm việc ở trang trại."],
      ["My aunt is a singer. She sings very well.", "Cô mình là ca sĩ. Cô hát rất hay."],
    ],
    questions: [
      ["What is the father's job?", "A doctor", "A teacher", "A farmer"],
      ["Who works on a farm?", "The uncle", "The aunt", "The mother"],
      ["What is the aunt's job?", "A singer", "A nurse", "A driver"],
    ],
  },
  13: {
    title: "Where is my cat?",
    lines: [
      ["Where's my cat?", "Con mèo của mình đâu rồi?"],
      ["It isn't in the kitchen.", "Nó không ở trong bếp."],
      ["It isn't in the living room.", "Nó không ở trong phòng khách."],
      ["Oh, there it is! It's on the chair in my bedroom.", "À, nó đây rồi! Nó ở trên ghế trong phòng ngủ của mình."],
    ],
    questions: [
      ["Is the cat in the kitchen?", "No, it isn't.", "Yes, it is."],
      ["Where is the cat?", "On the chair", "On the table", "Under the bed"],
      ["Which room is the cat in?", "The bedroom", "The kitchen", "The living room"],
    ],
  },
  14: {
    title: "My bedroom",
    lines: [
      ["This is my bedroom. It is small.", "Đây là phòng ngủ của mình. Phòng nhỏ thôi."],
      ["There is a bed and a desk.", "Có một cái giường và một cái bàn học."],
      ["There are two windows.", "Có hai cửa sổ."],
      ["The door is blue. The bed is new.", "Cửa ra vào màu xanh dương. Cái giường thì mới."],
    ],
    questions: [
      ["Is the bedroom big?", "No, it's small.", "Yes, it's big."],
      ["How many windows are there?", "Two", "One", "Three"],
      ["What colour is the door?", "Blue", "Red", "White"],
    ],
  },
  15: {
    title: "Dinner time",
    lines: [
      ["It's dinner time.", "Đến giờ ăn tối rồi."],
      ["Mum asks, \"Would you like some fish?\"", "Mẹ hỏi: \"Con ăn chút cá nhé?\""],
      ["I say, \"No, thanks. I'd like some chicken, please.\"", "Mình nói: \"Dạ thôi ạ. Con muốn ăn thịt gà.\""],
      ["My brother would like some rice and eggs.", "Anh trai mình muốn ăn cơm và trứng."],
      ["We drink water and milk.", "Chúng mình uống nước và sữa."],
    ],
    questions: [
      ["Does the writer want fish?", "No", "Yes"],
      ["What would the writer like?", "Chicken", "Fish", "Bread"],
      ["What would the brother like?", "Rice and eggs", "Chicken", "Meat"],
    ],
  },
  16: {
    title: "My pets",
    lines: [
      ["I have three pets.", "Mình có ba con thú cưng."],
      ["I have a dog and two rabbits.", "Mình có một con chó và hai con thỏ."],
      ["My friend Tom has a parrot.", "Bạn Tom của mình có một con vẹt."],
      ["His parrot can say \"Hello!\"", "Con vẹt của bạn ấy biết nói \"Hello!\""],
    ],
    questions: [
      ["How many pets does the writer have?", "Three", "Two", "One"],
      ["How many rabbits are there?", "Two", "One", "Three"],
      ["What pet does Tom have?", "A parrot", "A dog", "A cat"],
    ],
  },
  17: {
    title: "Our toys",
    lines: [
      ["I have a red car and a kite.", "Mình có một chiếc ô tô đỏ và một con diều."],
      ["My sister has a teddy bear.", "Em gái mình có một con gấu bông."],
      ["We have a big toy train.", "Chúng mình có một đoàn tàu đồ chơi to."],
      ["We play with our toys after school.", "Chúng mình chơi đồ chơi sau giờ học."],
    ],
    questions: [
      ["What colour is the car?", "Red", "Blue", "Green"],
      ["What does the sister have?", "A teddy bear", "A kite", "A plane"],
      ["When do they play with toys?", "After school", "At break time", "In the morning"],
    ],
  },
  18: {
    title: "At home on Sunday",
    lines: [
      ["It's Sunday. My family is at home.", "Hôm nay Chủ nhật. Cả nhà mình ở nhà."],
      ["My father is reading.", "Bố mình đang đọc sách."],
      ["My mother is listening to music.", "Mẹ mình đang nghe nhạc."],
      ["My brother is watching TV.", "Anh trai mình đang xem TV."],
      ["I'm drawing a picture.", "Mình đang vẽ tranh."],
    ],
    questions: [
      ["What is the father doing?", "Reading", "Watching TV", "Singing"],
      ["Who is watching TV?", "The brother", "The mother", "The writer"],
      ["What is the writer doing?", "Drawing a picture", "Listening to music", "Reading"],
    ],
  },
  19: {
    title: "In the park",
    lines: [
      ["We are in the park.", "Chúng mình đang ở công viên."],
      ["Nam is flying a kite.", "Nam đang thả diều."],
      ["Mai is skipping.", "Mai đang nhảy dây."],
      ["Linh and Tom are cycling.", "Linh và Tom đang đạp xe."],
      ["It's a sunny day!", "Hôm nay trời nắng đẹp!"],
    ],
    questions: [
      ["What is Nam doing?", "Flying a kite", "Skipping", "Cycling"],
      ["Who is skipping?", "Mai", "Linh", "Tom"],
      ["What are Linh and Tom doing?", "Cycling", "Skating", "Swimming"],
    ],
  },
  20: {
    title: "A trip to the zoo",
    lines: [
      ["Today we are at the zoo.", "Hôm nay chúng mình ở vườn thú."],
      ["I can see a big elephant.", "Mình nhìn thấy một con voi to."],
      ["The monkeys are climbing the trees.", "Những con khỉ đang leo cây."],
      ["The tiger is sleeping.", "Con hổ đang ngủ."],
      ["The peacock is very beautiful.", "Con công rất đẹp."],
    ],
    questions: [
      ["Where are they today?", "At the zoo", "At school", "In the park"],
      ["What are the monkeys doing?", "Climbing", "Sleeping", "Swinging"],
      ["Which animal is sleeping?", "The tiger", "The elephant", "The peacock"],
    ],
  },
};
