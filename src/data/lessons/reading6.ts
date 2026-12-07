import type { ReadingPassage } from "./types";

/** Bài đọc lớp 6 — mỗi Unit một đoạn ngắn tự soạn */
export const READING_6: Record<number, ReadingPassage> = {
  1: {
    title: "My first week at a new school",
    lines: [
      ["My name is An, and I'm in grade 6.", "Mình tên là An, mình học lớp 6."],
      ["My new school is big and very modern.", "Trường mới của mình to và rất hiện đại."],
      ["It has a library, a playground and a swimming pool.", "Trường có thư viện, sân chơi và bể bơi."],
      ["I usually go to school by bike.", "Mình thường đi xe đạp đến trường."],
      ["At break time, I play football with my new friends.", "Giờ ra chơi, mình đá bóng với các bạn mới."],
      ["I was excited on my first day, and now I love my school.", "Ngày đầu mình rất háo hức, và giờ mình yêu trường lắm."],
    ],
    questions: [
      ["How does An usually go to school?", "By bike", "On foot", "By bus"],
      ["What does An do at break time?", "Plays football", "Reads books", "Goes swimming"],
      ["How did An feel on the first day?", "Excited", "Bored", "Shy"],
    ],
  },
  2: {
    title: "Our town house",
    lines: [
      ["I live in a town house in the city centre.", "Mình sống trong một ngôi nhà phố ở trung tâm thành phố."],
      ["It has three floors and four rooms.", "Nhà có ba tầng và bốn phòng."],
      ["The living room and the kitchen are on the ground floor.", "Phòng khách và bếp ở tầng trệt."],
      ["My bedroom is on the second floor, next to the bathroom.", "Phòng ngủ của mình ở tầng hai, cạnh phòng tắm."],
      ["There is a big wardrobe between my bed and the window.", "Có một tủ quần áo to giữa giường và cửa sổ."],
      ["My grandparents live in a country house near a river.", "Ông bà mình sống trong ngôi nhà ở quê, gần một con sông."],
    ],
    questions: [
      ["How many floors does the house have?", "Three", "Two", "Four"],
      ["Where is the kitchen?", "On the ground floor", "On the second floor", "Next to the bathroom"],
      ["Where do the grandparents live?", "In a country house", "In an apartment", "In the city centre"],
    ],
  },
  3: {
    title: "My best friend Lan",
    lines: [
      ["Lan is my best friend.", "Lan là bạn thân nhất của mình."],
      ["She has long black hair and wears glasses.", "Bạn ấy có mái tóc đen dài và đeo kính."],
      ["Lan is clever and very creative.", "Lan thông minh và rất sáng tạo."],
      ["She loves drawing pictures of animals.", "Bạn ấy rất thích vẽ tranh con vật."],
      ["She is a little shy, but she is very kind.", "Bạn ấy hơi nhút nhát nhưng rất tốt bụng."],
      ["This Sunday, we are going on a picnic together.", "Chủ nhật này, chúng mình sẽ cùng đi dã ngoại."],
    ],
    questions: [
      ["What does Lan look like?", "She has long black hair and glasses", "She has short hair", "She has blond hair"],
      ["What does Lan love doing?", "Drawing pictures of animals", "Playing football", "Singing songs"],
      ["What are they doing this Sunday?", "Going on a picnic", "Going swimming", "Visiting a museum"],
    ],
  },
  4: {
    title: "My neighbourhood",
    lines: [
      ["I live in a small neighbourhood near the city.", "Mình sống ở một khu phố nhỏ gần thành phố."],
      ["It is quieter and more peaceful than the city centre.", "Ở đây yên tĩnh và yên bình hơn trung tâm thành phố."],
      ["There is an old temple and a small square.", "Có một ngôi đền cổ và một quảng trường nhỏ."],
      ["In the evening, people dance in the square.", "Buổi tối, mọi người nhảy múa ở quảng trường."],
      ["But there is no cinema, so it is a bit inconvenient.", "Nhưng không có rạp chiếu phim nên hơi bất tiện."],
    ],
    questions: [
      ["How is the neighbourhood different from the city centre?", "It is more peaceful", "It is noisier", "It is more crowded"],
      ["What do people do in the square in the evening?", "They dance", "They sell food", "They play football"],
      ["Why is it a bit inconvenient?", "There is no cinema", "There is no temple", "It is too noisy"],
    ],
  },
  5: {
    title: "A trip to Phong Nha",
    lines: [
      ["Last summer, my class visited Phong Nha.", "Hè vừa rồi, lớp mình đi thăm Phong Nha."],
      ["It is famous for its amazing caves.", "Nơi đây nổi tiếng với những hang động tuyệt đẹp."],
      ["Our teacher said, \"You must bring a torch.\"", "Cô giáo dặn: “Các em phải mang đèn pin.”"],
      ["We mustn't touch the rocks in the caves.", "Chúng mình không được chạm vào đá trong hang."],
      ["We also swam in a clean river near the caves.", "Chúng mình còn bơi ở một con sông sạch gần hang."],
    ],
    questions: [
      ["What is Phong Nha famous for?", "Its caves", "Its beaches", "Its mountains"],
      ["What must the students bring?", "A torch", "A camera", "Sun cream"],
      ["What mustn't they do in the caves?", "Touch the rocks", "Take photos", "Talk to friends"],
    ],
  },
  6: {
    title: "Tet at my house",
    lines: [
      ["Tet is my favourite holiday.", "Tết là ngày lễ mình thích nhất."],
      ["Before Tet, we clean and decorate our house.", "Trước Tết, cả nhà dọn dẹp và trang trí nhà cửa."],
      ["My dad buys a big peach flower branch.", "Bố mình mua một cành hoa đào to."],
      ["On the first day, children get lucky money.", "Ngày mùng Một, trẻ em được nhận lì xì."],
      ["We should say nice wishes to our grandparents.", "Chúng ta nên chúc ông bà những lời tốt đẹp."],
      ["We shouldn't argue or break things at Tet.", "Ngày Tết không nên cãi nhau hay làm vỡ đồ."],
    ],
    questions: [
      ["What does the family do before Tet?", "Clean and decorate the house", "Go on holiday", "Watch fireworks"],
      ["What do children get on the first day?", "Lucky money", "New books", "Toys"],
      ["What shouldn't people do at Tet?", "Argue or break things", "Visit relatives", "Say nice wishes"],
    ],
  },
  7: {
    title: "My TV time",
    lines: [
      ["I watch TV for one hour every evening.", "Mỗi tối mình xem TV một tiếng."],
      ["My favourite channel is for children.", "Kênh mình thích nhất là kênh thiếu nhi."],
      ["I like cartoons because they are funny.", "Mình thích phim hoạt hình vì chúng rất vui."],
      ["My brother likes game shows, but I think they are boring.", "Anh mình thích trò chơi truyền hình, nhưng mình thấy chán."],
      ["We also watch an educational programme about animals.", "Chúng mình còn xem một chương trình bổ ích về động vật."],
    ],
    questions: [
      ["How long does the writer watch TV every evening?", "One hour", "Two hours", "Thirty minutes"],
      ["Why does the writer like cartoons?", "Because they are funny", "Because they are educational", "Because they are long"],
      ["What does the writer think about game shows?", "They are boring", "They are exciting", "They are funny"],
    ],
  },
  8: {
    title: "Sports day",
    lines: [
      ["Last Friday was our school sports day.", "Thứ Sáu tuần trước là ngày hội thể thao của trường mình."],
      ["I took part in a short marathon.", "Mình tham gia một cuộc chạy marathon ngắn."],
      ["My friend Nam played badminton and won a medal.", "Bạn Nam chơi cầu lông và giành huy chương."],
      ["Our teacher said, \"Congratulations, Nam!\"", "Thầy giáo nói: “Chúc mừng em, Nam!”"],
      ["In the afternoon, we did aerobics together.", "Buổi chiều, cả trường cùng tập thể dục nhịp điệu."],
      ["It was a fantastic day.", "Đó là một ngày tuyệt vời."],
    ],
    questions: [
      ["When was the sports day?", "Last Friday", "Last Sunday", "Yesterday"],
      ["Who won a medal?", "Nam", "The writer", "The teacher"],
      ["What did they do in the afternoon?", "Aerobics", "Karate", "Swimming"],
    ],
  },
  9: {
    title: "A postcard from Sydney",
    lines: [
      ["Dear Mai, I'm in Sydney with my family.", "Mai thân mến, mình đang ở Sydney cùng gia đình."],
      ["It's a big and very clean city.", "Đây là một thành phố lớn và rất sạch."],
      ["Yesterday we visited the famous opera house.", "Hôm qua cả nhà tham quan nhà hát opera nổi tiếng."],
      ["The food at the market stalls is delicious.", "Đồ ăn ở các quầy chợ rất ngon."],
      ["The people here are friendly and helpful.", "Người dân ở đây thân thiện và hay giúp đỡ."],
      ["Have you ever been to Australia? Love, Hoa.", "Bạn đã từng đến Úc chưa? Thương, Hoa."],
    ],
    questions: [
      ["Where is Hoa now?", "In Sydney", "In Paris", "In Ha Noi"],
      ["What did Hoa's family visit yesterday?", "The opera house", "A palace", "A tower"],
      ["What are the people like?", "Friendly and helpful", "Shy and quiet", "Busy and noisy"],
    ],
  },
  10: {
    title: "My future house",
    lines: [
      ["In the future, I will live in a smart home.", "Trong tương lai, mình sẽ sống trong một ngôi nhà thông minh."],
      ["It will be by the ocean.", "Nhà sẽ ở cạnh biển."],
      ["There will be solar panels on the roof.", "Trên mái sẽ có tấm pin mặt trời."],
      ["A robot will cook and clean for me.", "Một người máy sẽ nấu ăn và dọn dẹp cho mình."],
      ["I might have a wireless TV in every room.", "Có thể mình sẽ có TV không dây ở mọi phòng."],
    ],
    questions: [
      ["Where will the house be?", "By the ocean", "In the mountains", "In the city centre"],
      ["What will be on the roof?", "Solar panels", "A garden", "A swimming pool"],
      ["What will the robot do?", "Cook and clean", "Do homework", "Drive a car"],
    ],
  },
  11: {
    title: "Our green class",
    lines: [
      ["My class wants to make our world greener.", "Lớp mình muốn làm cho thế giới xanh hơn."],
      ["We use reusable bags instead of plastic bags.", "Chúng mình dùng túi dùng lại được thay cho túi ni-lông."],
      ["We recycle paper and old bottles.", "Chúng mình tái chế giấy và chai cũ."],
      ["Last month, we swapped old books with other classes.", "Tháng trước, chúng mình đổi sách cũ với các lớp khác."],
      ["If everyone helps, there will be less pollution.", "Nếu ai cũng góp sức, ô nhiễm sẽ giảm đi."],
    ],
    questions: [
      ["What do they use instead of plastic bags?", "Reusable bags", "Paper boxes", "Big bottles"],
      ["What did they swap last month?", "Old books", "Old clothes", "Toys"],
      ["What will happen if everyone helps?", "There will be less pollution", "There will be more rubbish", "Nothing will change"],
    ],
  },
  12: {
    title: "Robots in our lives",
    lines: [
      ["Robots can do many things today.", "Ngày nay người máy làm được nhiều việc."],
      ["Home robots can clean the floor and water the plants.", "Người máy gia đình có thể lau nhà và tưới cây."],
      ["Teaching robots can help students learn English.", "Người máy dạy học có thể giúp học sinh học tiếng Anh."],
      ["In the past, robots couldn't understand our words.", "Trước đây, người máy không hiểu được lời nói của chúng ta."],
      ["Now some robots can recognise our faces.", "Bây giờ một số người máy nhận ra được khuôn mặt chúng ta."],
    ],
    questions: [
      ["What can home robots do?", "Clean the floor and water the plants", "Teach English", "Guard the house"],
      ["What couldn't robots do in the past?", "Understand our words", "Move", "Clean the floor"],
      ["What can some robots recognise now?", "Our faces", "Our pets", "Our homework"],
    ],
  },
};
