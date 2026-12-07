import type { ReadingPassage } from "./types";

/** Bài đọc lớp 5 — mỗi Unit một đoạn 6–7 câu */
export const READING_5: Record<number, ReadingPassage> = {
  1: {
    title: "All about me",
    lines: [
      ["Hello! My name is Minh. I'm ten years old.", "Xin chào! Mình tên là Minh. Mình mười tuổi."],
      ["I live in the countryside with my family.", "Mình sống ở nông thôn cùng gia đình."],
      ["My favourite animal is the dolphin because it is clever.", "Con vật yêu thích của mình là cá heo vì nó rất thông minh."],
      ["I'm a big football fan.", "Mình rất mê bóng đá."],
      ["In my free time, I play football with my friends.", "Lúc rảnh, mình chơi bóng đá với các bạn."],
    ],
    questions: [
      ["Where does Minh live?", "In the countryside", "In the city", "In a flat"],
      ["Why does Minh like dolphins?", "Because they are clever", "Because they are big", "Because they can sing"],
      ["What does Minh do in his free time?", "Plays football", "Reads books", "Plays baseball"],
    ],
  },
  2: {
    title: "My new home",
    lines: [
      ["My family has a new home.", "Gia đình mình có nhà mới."],
      ["It's a flat on the tenth floor of a tall tower.", "Đó là một căn hộ ở tầng mười của một tòa tháp cao."],
      ["The address is 82, Tran Hung Dao Street.", "Địa chỉ là số 82 phố Trần Hưng Đạo."],
      ["It's near my school, so I walk to school.", "Nhà ở gần trường nên mình đi bộ đến trường."],
      ["My old home was far from here, about five kilometres.", "Nhà cũ của mình ở xa đây, khoảng năm ki-lô-mét."],
    ],
    questions: [
      ["What kind of home is it?", "A flat", "A house", "A villa"],
      ["What is the address?", "82, Tran Hung Dao Street", "28, Tran Hung Dao Street", "82, Le Loi Street"],
      ["How does the writer go to school?", "On foot", "By bus", "By bike"],
    ],
  },
  3: {
    title: "My foreign friends",
    lines: [
      ["I have two foreign friends.", "Mình có hai người bạn nước ngoài."],
      ["Jack is Australian. He is very active and loves sports.", "Jack là người Úc. Bạn ấy rất năng động và yêu thể thao."],
      ["Mary is British. She is clever and helpful.", "Mary là người Anh. Bạn ấy thông minh và hay giúp đỡ."],
      ["Mary often helps me with my English.", "Mary thường giúp mình học tiếng Anh."],
      ["We make friends easily because we are all friendly.", "Chúng mình dễ kết bạn vì ai cũng thân thiện."],
    ],
    questions: [
      ["What nationality is Jack?", "Australian", "British", "Japanese"],
      ["What is Mary like?", "Clever and helpful", "Active and funny", "Shy"],
      ["Who helps the writer with English?", "Mary", "Jack", "The teacher"],
    ],
  },
  4: {
    title: "Free time",
    lines: [
      ["I'm always busy at the weekend.", "Cuối tuần mình luôn bận rộn."],
      ["I usually water the flowers in the morning.", "Buổi sáng mình thường tưới hoa."],
      ["I often go roller skating in the park.", "Mình hay đi trượt pa-tanh ở công viên."],
      ["Sometimes I go shopping with my mother.", "Thỉnh thoảng mình đi mua sắm với mẹ."],
      ["I rarely watch cartoons because I prefer reading books.", "Mình hiếm khi xem hoạt hình vì mình thích đọc sách hơn."],
    ],
    questions: [
      ["What does the writer usually do in the morning?", "Waters the flowers", "Goes shopping", "Reads books"],
      ["How often does the writer go shopping?", "Sometimes", "Always", "Never"],
      ["Why does the writer rarely watch cartoons?", "Reading books is more fun", "The TV is broken", "Cartoons are too long"],
    ],
  },
  5: {
    title: "Future jobs",
    lines: [
      ["My classmates have big dreams.", "Các bạn cùng lớp mình có những ước mơ lớn."],
      ["Nam would like to be a firefighter. He wants to put out fires.", "Nam muốn làm lính cứu hỏa. Bạn ấy muốn dập lửa."],
      ["Hoa would like to be a reporter. She wants to report the news.", "Hoa muốn làm phóng viên. Bạn ấy muốn đưa tin."],
      ["I'd like to be a teacher because I want to teach children.", "Mình muốn làm giáo viên vì mình muốn dạy trẻ em."],
    ],
    questions: [
      ["What would Nam like to be?", "A firefighter", "A reporter", "A teacher"],
      ["Who wants to report the news?", "Hoa", "Nam", "The writer"],
      ["Why would the writer like to be a teacher?", "To teach children", "To help sick people", "To write stories"],
    ],
  },
  6: {
    title: "Our school rooms",
    lines: [
      ["Our school has three floors.", "Trường mình có ba tầng."],
      ["The library is on the ground floor.", "Thư viện ở tầng trệt."],
      ["The computer room is on the second floor.", "Phòng máy tính ở tầng hai."],
      ["The art room and the music room are on the third floor.", "Phòng mĩ thuật và phòng âm nhạc ở tầng ba."],
      ["To get to the music room, go upstairs and go past the art room.", "Để đến phòng âm nhạc, đi lên tầng rồi đi qua phòng mĩ thuật."],
    ],
    questions: [
      ["Where is the library?", "On the ground floor", "On the second floor", "On the third floor"],
      ["Which room is on the second floor?", "The computer room", "The art room", "The library"],
      ["How many floors does the school have?", "Three", "Two", "Four"],
    ],
  },
  7: {
    title: "School activities",
    lines: [
      ["There are many activities at my school.", "Trường mình có nhiều hoạt động."],
      ["Linh likes doing projects because it's good for group work.", "Linh thích làm dự án vì nó tốt cho làm việc nhóm."],
      ["Duc likes solving maths problems. He thinks it's useful.", "Đức thích giải toán. Bạn ấy nghĩ việc đó có ích."],
      ["I like playing chess. I want to be a world chess champion!", "Mình thích chơi cờ. Mình muốn trở thành nhà vô địch cờ vua thế giới!"],
    ],
    questions: [
      ["Why does Linh like doing projects?", "It's good for group work", "It's easy", "It's famous"],
      ["What does Duc like?", "Solving maths problems", "Playing chess", "Playing games"],
      ["What does the writer want to be?", "A world chess champion", "A maths teacher", "A football player"],
    ],
  },
  8: {
    title: "In our classroom",
    lines: [
      ["Our classroom is bright and tidy.", "Lớp học của mình sáng sủa và gọn gàng."],
      ["There is a big map above the board.", "Có một tấm bản đồ lớn phía trên bảng."],
      ["The teacher's desk is in front of the board.", "Bàn giáo viên ở phía trước bảng."],
      ["There is a study corner beside the window.", "Có một góc học tập bên cạnh cửa sổ."],
      ["The storybooks are on the shelf in the study corner.", "Những quyển truyện ở trên giá trong góc học tập."],
    ],
    questions: [
      ["Where is the map?", "Above the board", "Beside the window", "Under the desk"],
      ["Where is the teacher's desk?", "In front of the board", "Beside the window", "Behind the door"],
      ["Where are the storybooks?", "In the study corner", "On the teacher's desk", "Above the board"],
    ],
  },
  9: {
    title: "A fun day out",
    lines: [
      ["Yesterday was Sunday.", "Hôm qua là Chủ nhật."],
      ["My family was at the aquarium in the morning.", "Buổi sáng gia đình mình ở thủy cung."],
      ["We watched the fish and the sharks.", "Chúng mình ngắm cá và cá mập."],
      ["In the afternoon, we were at the funfair.", "Buổi chiều, chúng mình ở khu vui chơi."],
      ["My brother rode a horse and I had a lot of fun.", "Anh trai mình cưỡi ngựa và mình đã chơi rất vui."],
    ],
    questions: [
      ["Where were they in the morning?", "At the aquarium", "At the funfair", "At the zoo"],
      ["What did they watch?", "The fish and the sharks", "A film", "The horses"],
      ["Who rode a horse?", "The brother", "The writer", "The father"],
    ],
  },
  10: {
    title: "Our school trip",
    lines: [
      ["Last month, my class went on a school trip to Hue.", "Tháng trước, lớp mình đi tham quan Huế."],
      ["We arrived in the morning.", "Chúng mình đến nơi vào buổi sáng."],
      ["We visited the old buildings and a pagoda.", "Chúng mình thăm những tòa nhà cổ và một ngôi chùa."],
      ["In the afternoon, we walked around a lake.", "Buổi chiều, chúng mình đi dạo quanh một hồ nước."],
      ["We went home in the evening. It was a great trip!", "Buổi tối chúng mình về nhà. Đó là một chuyến đi tuyệt vời!"],
    ],
    questions: [
      ["Where did the class go?", "Hue", "Ha Noi", "Da Nang"],
      ["What did they visit?", "Old buildings and a pagoda", "A market", "An amusement park"],
      ["When did they go home?", "In the evening", "In the morning", "In the afternoon"],
    ],
  },
  11: {
    title: "A family holiday",
    lines: [
      ["Last summer, my family went to Phu Quoc.", "Hè vừa rồi, gia đình mình đi Phú Quốc."],
      ["We stayed in a hotel near the beach.", "Chúng mình ở một khách sạn gần bãi biển."],
      ["We swam in the sea and collected seashells.", "Chúng mình bơi ở biển và nhặt vỏ sò."],
      ["My parents sunbathed on the beach.", "Bố mẹ mình tắm nắng trên bãi biển."],
      ["We ate seafood and bought some souvenirs.", "Chúng mình ăn hải sản và mua vài món quà lưu niệm."],
    ],
    questions: [
      ["Where did the family go?", "Phu Quoc", "Nha Trang", "Da Lat"],
      ["Where did they stay?", "In a hotel near the beach", "In a flat", "At their grandparents' house"],
      ["What did the parents do on the beach?", "Sunbathed", "Collected seashells", "Swam"],
    ],
  },
  12: {
    title: "Getting ready for Tet",
    lines: [
      ["Tet is coming soon!", "Tết sắp đến rồi!"],
      ["My family will decorate the house with peach blossoms.", "Gia đình mình sẽ trang trí nhà bằng hoa đào."],
      ["My grandmother will make banh chung.", "Bà mình sẽ gói bánh chưng."],
      ["On New Year's Eve, we will watch the fireworks.", "Đêm giao thừa, cả nhà sẽ xem pháo hoa."],
      ["I will wear new clothes and visit my relatives.", "Mình sẽ mặc quần áo mới và đi thăm họ hàng."],
    ],
    questions: [
      ["What will the family decorate the house with?", "Peach blossoms", "Balloons", "Lanterns"],
      ["Who will make banh chung?", "The grandmother", "The mother", "The writer"],
      ["What will they watch on New Year's Eve?", "The fireworks", "A film", "A flower festival"],
    ],
  },
  13: {
    title: "Children's Day party",
    lines: [
      ["Our class will have a party on Children's Day.", "Lớp mình sẽ tổ chức tiệc vào ngày Quốc tế Thiếu nhi."],
      ["There will be pizza, sausages and chips.", "Sẽ có pizza, xúc xích và khoai tây chiên."],
      ["There will be lemonade and fruit juice, too.", "Cũng sẽ có nước chanh và nước hoa quả."],
      ["We will sing songs and play games.", "Chúng mình sẽ hát và chơi trò chơi."],
      ["I can't wait for the party!", "Mình rất mong đến bữa tiệc!"],
    ],
    questions: [
      ["When will they have the party?", "On Children's Day", "On Sports Day", "At Tet"],
      ["What drinks will there be?", "Lemonade and fruit juice", "Milk tea", "Water only"],
      ["What will they do at the party?", "Sing songs and play games", "Watch a film", "Go swimming"],
    ],
  },
  14: {
    title: "How I stay healthy",
    lines: [
      ["I want to stay healthy.", "Mình muốn khỏe mạnh."],
      ["I do morning exercise every day.", "Mình tập thể dục buổi sáng hằng ngày."],
      ["I eat lots of vegetables and drink fresh juice.", "Mình ăn nhiều rau và uống nước ép tươi."],
      ["I do judo twice a week.", "Mình tập judo hai lần một tuần."],
      ["I never go to bed late.", "Mình không bao giờ đi ngủ muộn."],
    ],
    questions: [
      ["How often does the writer do morning exercise?", "Every day", "Twice a week", "Once a week"],
      ["How often does the writer do judo?", "Twice a week", "Every day", "Three times a week"],
      ["Does the writer go to bed late?", "No, never.", "Yes, often."],
    ],
  },
  15: {
    title: "A visit to the doctor",
    lines: [
      ["Yesterday, Lan didn't feel well.", "Hôm qua Lan thấy không khỏe."],
      ["She had a sore throat and a headache.", "Bạn ấy bị đau họng và đau đầu."],
      ["Her mother took her to the doctor.", "Mẹ đưa bạn ấy đi khám bác sĩ."],
      ["The doctor said, \"You should drink warm water and have a rest.\"", "Bác sĩ nói: \"Cháu nên uống nước ấm và nghỉ ngơi.\""],
      ["Today Lan feels much better.", "Hôm nay Lan thấy khỏe hơn nhiều."],
    ],
    questions: [
      ["What was the matter with Lan?", "A sore throat and a headache", "A toothache", "A stomach ache"],
      ["Who took Lan to the doctor?", "Her mother", "Her father", "Her teacher"],
      ["What did the doctor say?", "Drink warm water and have a rest", "Go to the dentist", "Take a long walk"],
    ],
  },
  16: {
    title: "Seasons in Ha Noi",
    lines: [
      ["Ha Noi has four seasons.", "Hà Nội có bốn mùa."],
      ["In spring, it's warm and humid.", "Mùa xuân trời ấm và ẩm."],
      ["In summer, it's hot and sunny, so I wear shorts and a T-shirt.", "Mùa hè trời nóng và nắng nên mình mặc quần soóc và áo phông."],
      ["Autumn is cool. It's my favourite season.", "Mùa thu mát mẻ. Đó là mùa mình thích nhất."],
      ["In winter, it's cold, so I wear a coat and a scarf.", "Mùa đông trời lạnh nên mình mặc áo khoác và quàng khăn."],
    ],
    questions: [
      ["What's the weather like in spring?", "Warm and humid", "Hot and sunny", "Cold"],
      ["What is the writer's favourite season?", "Autumn", "Summer", "Winter"],
      ["What does the writer wear in winter?", "A coat and a scarf", "Shorts and a T-shirt", "A dress"],
    ],
  },
  17: {
    title: "The Tortoise and the Hare",
    lines: [
      ["The hare could run fast. He laughed at the tortoise.", "Thỏ chạy rất nhanh. Thỏ cười chê rùa."],
      ["The tortoise said, \"Let's have a race!\"", "Rùa nói: \"Chúng ta thi chạy nhé!\""],
      ["The hare ran fast, then he fell asleep under a tree.", "Thỏ chạy nhanh, rồi ngủ quên dưới gốc cây."],
      ["The tortoise walked slowly but he never stopped.", "Rùa bò chậm nhưng không bao giờ dừng lại."],
      ["In the end, the tortoise won the race.", "Cuối cùng, rùa đã thắng cuộc đua."],
    ],
    questions: [
      ["What did the hare do during the race?", "He fell asleep", "He stopped to eat", "He helped the tortoise"],
      ["Who won the race?", "The tortoise", "The hare", "Nobody"],
      ["What lesson can we learn?", "Never give up", "Always run fast", "Sleep a lot"],
    ],
  },
  18: {
    title: "A trip to Da Nang",
    lines: [
      ["Last month, I visited Da Nang with my family.", "Tháng trước, mình đi Đà Nẵng cùng gia đình."],
      ["We went there by plane.", "Chúng mình đến đó bằng máy bay."],
      ["We saw the Dragon Bridge at night. It was beautiful!", "Chúng mình ngắm cầu Rồng vào buổi tối. Thật đẹp!"],
      ["We went to the museum by taxi.", "Chúng mình đến bảo tàng bằng taxi."],
      ["We walked to the beach because it was near our hotel.", "Chúng mình đi bộ ra biển vì nó gần khách sạn."],
    ],
    questions: [
      ["How did they go to Da Nang?", "By plane", "By train", "By bus"],
      ["How did they go to the museum?", "By taxi", "On foot", "By ferry"],
      ["Why did they walk to the beach?", "It was near the hotel", "They liked walking", "There was no taxi"],
    ],
  },
  19: {
    title: "Ha Long Bay",
    lines: [
      ["Ha Long Bay is a famous place in Viet Nam.", "Vịnh Hạ Long là một danh thắng nổi tiếng của Việt Nam."],
      ["It's about 170 kilometres from Ha Noi.", "Nó cách Hà Nội khoảng 170 ki-lô-mét."],
      ["There are many beautiful islands and caves.", "Ở đó có nhiều hòn đảo và hang động đẹp."],
      ["I think it's peaceful and fantastic.", "Mình nghĩ nơi đó yên bình và tuyệt vời."],
      ["We took a boat trip and explored a cave.", "Chúng mình đi thuyền và khám phá một hang động."],
    ],
    questions: [
      ["How far is Ha Long Bay from Ha Noi?", "About 170 kilometres", "About 70 kilometres", "About 17 kilometres"],
      ["What does the writer think of Ha Long Bay?", "Peaceful and fantastic", "Noisy", "Boring"],
      ["What did they explore?", "A cave", "A museum", "A market"],
    ],
  },
  20: {
    title: "Summer plans",
    lines: [
      ["Summer is coming! I have a great plan.", "Mùa hè sắp đến! Mình có một kế hoạch tuyệt vời."],
      ["In June, I will join a music club.", "Tháng Sáu, mình sẽ tham gia câu lạc bộ âm nhạc."],
      ["In July, I will go camping with my cousins.", "Tháng Bảy, mình sẽ đi cắm trại với các anh chị em họ."],
      ["In August, I will visit an eco-farm and learn about plants.", "Tháng Tám, mình sẽ thăm một trang trại sinh thái và tìm hiểu về cây cối."],
      ["I will also practise swimming every week. I'm so excited!", "Mình cũng sẽ tập bơi mỗi tuần. Mình háo hức quá!"],
    ],
    questions: [
      ["What will the writer do in June?", "Join a music club", "Go camping", "Visit an eco-farm"],
      ["Who will the writer go camping with?", "Cousins", "Classmates", "Parents"],
      ["What will the writer learn about at the eco-farm?", "Plants", "Animals", "Music"],
    ],
  },
};
