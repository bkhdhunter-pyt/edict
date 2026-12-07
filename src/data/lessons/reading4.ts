import type { ReadingPassage } from "./types";

/** Bài đọc lớp 4 — mỗi Unit một đoạn 5–6 câu */
export const READING_4: Record<number, ReadingPassage> = {
  1: {
    title: "Friends from many countries",
    lines: [
      ["My name is Hoa. I'm from Viet Nam.", "Mình tên là Hoa. Mình đến từ Việt Nam."],
      ["I have three pen friends.", "Mình có ba người bạn qua thư."],
      ["Akiko is from Japan.", "Akiko đến từ Nhật Bản."],
      ["Tom is from Australia.", "Tom đến từ Úc."],
      ["Lily is from Britain. She sends me nice letters.", "Lily đến từ Anh. Bạn ấy gửi cho mình những lá thư rất hay."],
    ],
    questions: [
      ["Where is Hoa from?", "Viet Nam", "Japan", "Britain"],
      ["Where is Tom from?", "Australia", "Britain", "Malaysia"],
      ["Who is from Japan?", "Akiko", "Lily", "Tom"],
    ],
  },
  2: {
    title: "Nam's day",
    lines: [
      ["Nam gets up at six o'clock.", "Nam ngủ dậy lúc 6 giờ."],
      ["He has breakfast at six thirty.", "Bạn ấy ăn sáng lúc 6 giờ 30."],
      ["He goes to school at seven o'clock.", "Bạn ấy đi học lúc 7 giờ."],
      ["He has dinner with his family at seven in the evening.", "Bạn ấy ăn tối cùng gia đình lúc 7 giờ tối."],
      ["He goes to bed at nine forty-five.", "Bạn ấy đi ngủ lúc 9 giờ 45."],
    ],
    questions: [
      ["What time does Nam get up?", "At six o'clock", "At seven o'clock", "At six thirty"],
      ["When does he have breakfast?", "At six thirty", "At seven", "At nine forty-five"],
      ["What time does he go to bed?", "At nine forty-five", "At nine o'clock", "At ten o'clock"],
    ],
  },
  3: {
    title: "My busy week",
    lines: [
      ["I go to school from Monday to Friday.", "Mình đi học từ thứ Hai đến thứ Sáu."],
      ["On Tuesdays, I have a swimming lesson.", "Vào thứ Ba, mình có buổi học bơi."],
      ["On Saturdays, I do housework with my mum.", "Vào thứ Bảy, mình làm việc nhà với mẹ."],
      ["On Sundays, I visit my grandparents.", "Vào Chủ nhật, mình đi thăm ông bà."],
      ["I listen to music at the weekend, too.", "Cuối tuần mình cũng nghe nhạc."],
    ],
    questions: [
      ["When does the writer have a swimming lesson?", "On Tuesdays", "On Mondays", "On Sundays"],
      ["What does the writer do on Saturdays?", "Does housework", "Visits grandparents", "Goes swimming"],
      ["Who does the writer visit on Sundays?", "Grandparents", "Friends", "Teachers"],
    ],
  },
  4: {
    title: "Mai's birthday party",
    lines: [
      ["Mai's birthday is in March.", "Sinh nhật của Mai vào tháng Ba."],
      ["She has a party at home.", "Bạn ấy tổ chức tiệc ở nhà."],
      ["Her friends come to the party.", "Các bạn của Mai đến dự tiệc."],
      ["They eat chips and grapes.", "Các bạn ăn khoai tây chiên và nho."],
      ["They drink lemonade and juice.", "Các bạn uống nước chanh và nước hoa quả."],
      ["Everyone sings \"Happy Birthday\".", "Mọi người cùng hát \"Chúc mừng sinh nhật\"."],
    ],
    questions: [
      ["When is Mai's birthday?", "In March", "In January", "In May"],
      ["Where is the party?", "At home", "At school", "At a café"],
      ["What do they drink?", "Lemonade and juice", "Milk and water", "Tea"],
    ],
  },
  5: {
    title: "What we can do",
    lines: [
      ["My friends can do many things.", "Các bạn của mình làm được nhiều thứ."],
      ["Minh can play the guitar.", "Minh biết chơi đàn ghi-ta."],
      ["Lan can ride a horse.", "Lan biết cưỡi ngựa."],
      ["I can swim, but I can't play the piano.", "Mình biết bơi, nhưng mình không biết chơi đàn piano."],
      ["We all can ride a bike.", "Tất cả chúng mình đều biết đi xe đạp."],
    ],
    questions: [
      ["What can Minh do?", "Play the guitar", "Ride a horse", "Play the piano"],
      ["Can the writer play the piano?", "No", "Yes"],
      ["What can all the friends do?", "Ride a bike", "Swim", "Cook"],
    ],
  },
  6: {
    title: "My village school",
    lines: [
      ["My school is in a village.", "Trường của mình ở trong một ngôi làng."],
      ["It is near a mountain.", "Trường ở gần một ngọn núi."],
      ["There are fifteen classrooms.", "Có mười lăm phòng học."],
      ["There is one computer room and one library.", "Có một phòng máy tính và một thư viện."],
      ["There is a big garden, too. We grow flowers there.", "Còn có một khu vườn lớn. Chúng mình trồng hoa ở đó."],
    ],
    questions: [
      ["Where is the school?", "In a village", "In a city", "In a town"],
      ["How many classrooms are there?", "Fifteen", "Fifty", "Five"],
      ["What do they grow in the garden?", "Flowers", "Trees", "Vegetables"],
    ],
  },
  7: {
    title: "Our timetable",
    lines: [
      ["Today is Monday.", "Hôm nay là thứ Hai."],
      ["I have Maths, English and Vietnamese.", "Mình có môn Toán, Tiếng Anh và Tiếng Việt."],
      ["On Wednesdays, I have Science and Music.", "Vào thứ Tư, mình có Khoa học và Âm nhạc."],
      ["I have Art on Thursdays.", "Mình học Mĩ thuật vào thứ Năm."],
      ["I like English because it's fun.", "Mình thích tiếng Anh vì nó rất vui."],
    ],
    questions: [
      ["What day is it today?", "Monday", "Wednesday", "Thursday"],
      ["When does the writer have Art?", "On Thursdays", "On Mondays", "On Wednesdays"],
      ["Why does the writer like English?", "Because it's fun", "Because it's easy", "Because of the teacher"],
    ],
  },
  8: {
    title: "Favourite subjects",
    lines: [
      ["Lan's favourite subject is Art.", "Môn học yêu thích của Lan là Mĩ thuật."],
      ["She wants to be a painter.", "Bạn ấy muốn trở thành họa sĩ."],
      ["Phong likes Music.", "Phong thích Âm nhạc."],
      ["He wants to be a singer.", "Bạn ấy muốn trở thành ca sĩ."],
      ["Quan likes IT. He loves computers.", "Quân thích Tin học. Bạn ấy rất mê máy tính."],
    ],
    questions: [
      ["What is Lan's favourite subject?", "Art", "Music", "IT"],
      ["What does Phong want to be?", "A singer", "A painter", "A teacher"],
      ["Who loves computers?", "Quan", "Lan", "Phong"],
    ],
  },
  9: {
    title: "Sports day",
    lines: [
      ["Our sports day is in October.", "Ngày hội thể thao của trường mình vào tháng Mười."],
      ["All the students are very excited.", "Học sinh nào cũng rất háo hức."],
      ["My class is going to play basketball.", "Lớp mình sẽ chơi bóng rổ."],
      ["Lan's class is going to play volleyball.", "Lớp của Lan sẽ chơi bóng chuyền."],
      ["I'm going to run, too!", "Mình cũng sẽ chạy nữa!"],
    ],
    questions: [
      ["When is sports day?", "In October", "In May", "In December"],
      ["What is the writer's class going to play?", "Basketball", "Volleyball", "Football"],
      ["What is the writer going to do, too?", "Run", "Swim", "Sing"],
    ],
  },
  10: {
    title: "Last summer",
    lines: [
      ["Last summer, I was at the beach with my family.", "Hè năm ngoái, mình ở bãi biển cùng gia đình."],
      ["The weather was hot and sunny.", "Thời tiết nóng và nắng."],
      ["My cousin Tom was in London.", "Anh họ Tom của mình ở London."],
      ["Last weekend, I was in the countryside.", "Cuối tuần trước, mình ở nông thôn."],
      ["I was very happy there.", "Ở đó mình rất vui."],
    ],
    questions: [
      ["Where was the writer last summer?", "At the beach", "In London", "In the countryside"],
      ["Where was Tom?", "In London", "In Tokyo", "In Sydney"],
      ["What was the weather like at the beach?", "Hot and sunny", "Cold", "Rainy"],
    ],
  },
  11: {
    title: "My home",
    lines: [
      ["I live in a big city.", "Mình sống ở một thành phố lớn."],
      ["My house is on Le Loi Street.", "Nhà mình ở phố Lê Lợi."],
      ["The street is busy and noisy.", "Con phố đông đúc và ồn ào."],
      ["My grandparents live in a village.", "Ông bà mình sống ở một ngôi làng."],
      ["Their village is quiet and beautiful.", "Làng của ông bà yên tĩnh và đẹp."],
    ],
    questions: [
      ["Where does the writer live?", "In a big city", "In a village", "In a town"],
      ["What is the street like?", "Busy and noisy", "Quiet", "Small"],
      ["Where do the grandparents live?", "In a village", "On Le Loi Street", "In the city"],
    ],
  },
  12: {
    title: "Where they work",
    lines: [
      ["My mother is a nurse.", "Mẹ mình là y tá."],
      ["She works in a hospital.", "Mẹ làm việc ở bệnh viện."],
      ["My father is a farmer. He works on a farm.", "Bố mình là nông dân. Bố làm việc ở trang trại."],
      ["My uncle is an actor.", "Chú mình là diễn viên."],
      ["He works in a theatre.", "Chú làm việc ở nhà hát."],
    ],
    questions: [
      ["Where does the mother work?", "In a hospital", "On a farm", "In a theatre"],
      ["What is the father's job?", "A farmer", "A nurse", "An actor"],
      ["Who works in a theatre?", "The uncle", "The mother", "The father"],
    ],
  },
  13: {
    title: "My best friend",
    lines: [
      ["My best friend is Hung.", "Bạn thân nhất của mình là Hùng."],
      ["He is tall and slim.", "Bạn ấy cao và gầy."],
      ["He has short black hair.", "Bạn ấy có tóc đen ngắn."],
      ["He has a round face and big eyes.", "Bạn ấy có khuôn mặt tròn và đôi mắt to."],
      ["He is very kind.", "Bạn ấy rất tốt bụng."],
    ],
    questions: [
      ["What does Hung look like?", "Tall and slim", "Short and fat", "Short and slim"],
      ["What is his hair like?", "Short and black", "Long and black", "Short and brown"],
      ["What is his face like?", "Round", "Long", "Small"],
    ],
  },
  14: {
    title: "A day of Linh",
    lines: [
      ["In the morning, Linh goes to school.", "Buổi sáng, Linh đi học."],
      ["In the afternoon, she plays badminton with her friends.", "Buổi chiều, bạn ấy chơi cầu lông với các bạn."],
      ["In the evening, she does her homework.", "Buổi tối, bạn ấy làm bài tập về nhà."],
      ["Then she watches TV with her family.", "Sau đó bạn ấy xem TV với gia đình."],
    ],
    questions: [
      ["What does Linh do in the morning?", "Goes to school", "Plays badminton", "Watches TV"],
      ["When does she play badminton?", "In the afternoon", "In the morning", "In the evening"],
      ["What does she do in the evening?", "Does her homework", "Goes to school", "Goes swimming"],
    ],
  },
  15: {
    title: "Our weekend",
    lines: [
      ["My family is busy at the weekend.", "Cuối tuần gia đình mình rất bận rộn."],
      ["On Saturdays, my mother goes to the shopping centre.", "Thứ Bảy, mẹ mình đi trung tâm mua sắm."],
      ["My father goes to the sports centre.", "Bố mình đi trung tâm thể thao."],
      ["On Sundays, we go to the swimming pool together.", "Chủ nhật, cả nhà cùng đi bể bơi."],
      ["In the evening, my father cooks meals.", "Buổi tối, bố mình nấu ăn."],
    ],
    questions: [
      ["Where does the mother go on Saturdays?", "The shopping centre", "The sports centre", "The cinema"],
      ["What do they do together on Sundays?", "Go to the swimming pool", "Go to the cinema", "Go shopping"],
      ["Who cooks meals in the evening?", "The father", "The mother", "The writer"],
    ],
  },
  16: {
    title: "The weather today",
    lines: [
      ["Today it's sunny in Ho Chi Minh City.", "Hôm nay trời nắng ở Thành phố Hồ Chí Minh."],
      ["It's rainy in Da Nang.", "Ở Đà Nẵng trời mưa."],
      ["It's cloudy and windy in Ha Noi.", "Ở Hà Nội trời nhiều mây và có gió."],
      ["Yesterday, it was sunny everywhere.", "Hôm qua trời nắng khắp nơi."],
    ],
    questions: [
      ["What's the weather like in Da Nang today?", "Rainy", "Sunny", "Windy"],
      ["Where is it cloudy and windy?", "Ha Noi", "Da Nang", "Ho Chi Minh City"],
      ["What was the weather like yesterday?", "Sunny", "Rainy", "Cloudy"],
    ],
  },
  17: {
    title: "Going to the museum",
    lines: [
      ["Mai wants to go to the museum.", "Mai muốn đến bảo tàng."],
      ["A man tells her the way.", "Một chú chỉ đường cho Mai."],
      ["\"Go straight and turn left.", "\"Cháu đi thẳng rồi rẽ trái."],
      ["The museum is on the right.\"", "Bảo tàng ở bên tay phải.\""],
      ["Mai says, \"Thank you very much!\"", "Mai nói: \"Cháu cảm ơn chú nhiều ạ!\""],
    ],
    questions: [
      ["Where does Mai want to go?", "The museum", "The park", "The bookshop"],
      ["Where should she turn?", "Left", "Right", "Back"],
      ["Where is the museum?", "On the right", "On the left", "Behind the park"],
    ],
  },
  18: {
    title: "At the shopping centre",
    lines: [
      ["There are many shops in the shopping centre.", "Trung tâm mua sắm có rất nhiều cửa hàng."],
      ["The bookshop is next to the bakery.", "Hiệu sách ở cạnh tiệm bánh."],
      ["The toy shop is opposite the café.", "Cửa hàng đồ chơi ở đối diện quán cà phê."],
      ["The cinema is behind the toy shop.", "Rạp phim ở phía sau cửa hàng đồ chơi."],
      ["I like the bookshop best.", "Mình thích hiệu sách nhất."],
    ],
    questions: [
      ["Where is the bookshop?", "Next to the bakery", "Opposite the café", "Behind the toy shop"],
      ["What is opposite the café?", "The toy shop", "The bookshop", "The cinema"],
      ["What is behind the toy shop?", "The cinema", "The bakery", "The café"],
    ],
  },
  19: {
    title: "At the zoo",
    lines: [
      ["I love animals.", "Mình rất yêu động vật."],
      ["Lions roar loudly.", "Sư tử gầm rất to."],
      ["Giraffes are very tall.", "Hươu cao cổ rất cao."],
      ["Peacocks dance beautifully.", "Chim công múa rất đẹp."],
      ["My favourite animals are hippos because they are funny.", "Con vật mình thích nhất là hà mã vì chúng rất ngộ nghĩnh."],
    ],
    questions: [
      ["Which animals roar loudly?", "Lions", "Giraffes", "Hippos"],
      ["How do peacocks dance?", "Beautifully", "Quickly", "Loudly"],
      ["Why does the writer like hippos?", "Because they are funny", "Because they are tall", "Because they sing"],
    ],
  },
  20: {
    title: "Summer camp",
    lines: [
      ["We are at a summer camp.", "Chúng mình đang ở trại hè."],
      ["Some boys are putting up a tent.", "Vài bạn nam đang dựng lều."],
      ["Some girls are building a campfire.", "Vài bạn nữ đang nhóm lửa trại."],
      ["My teacher is telling a story.", "Cô giáo mình đang kể chuyện."],
      ["I'm taking photos. We're having a lot of fun!", "Mình đang chụp ảnh. Chúng mình rất vui!"],
    ],
    questions: [
      ["Where are they?", "At a summer camp", "At school", "At the beach"],
      ["What are the girls doing?", "Building a campfire", "Putting up a tent", "Singing songs"],
      ["What is the teacher doing?", "Telling a story", "Taking photos", "Dancing"],
    ],
  },
};
