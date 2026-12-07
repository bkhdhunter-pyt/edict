import type { ReadingPassage } from "./types";

/** Bài đọc lớp 7 — mỗi Unit một đoạn ngắn tự soạn */
export const READING_7: Record<number, ReadingPassage> = {
  1: {
    title: "An unusual hobby",
    lines: [
      ["My cousin Hung has an unusual hobby.", "Anh họ Hưng của mình có một sở thích khác thường."],
      ["He makes models of old buildings from paper.", "Anh ấy làm mô hình các toà nhà cổ bằng giấy."],
      ["He started this hobby two years ago.", "Anh ấy bắt đầu sở thích này từ hai năm trước."],
      ["It takes a lot of time, so you need to be patient.", "Việc này mất nhiều thời gian nên cần kiên nhẫn."],
      ["Hung enjoys sharing his models with his friends.", "Hưng thích chia sẻ mô hình với bạn bè."],
      ["In the future, he wants to become an architect.", "Trong tương lai, anh ấy muốn trở thành kiến trúc sư."],
    ],
    questions: [
      ["What does Hung make models from?", "Paper", "Wood", "Plastic"],
      ["When did Hung start his hobby?", "Two years ago", "Last month", "Five years ago"],
      ["What do you need for this hobby?", "To be patient", "A lot of money", "A big garden"],
    ],
  },
  2: {
    title: "Tips for healthy living",
    lines: [
      ["Do you want to stay healthy and fit?", "Bạn có muốn luôn khoẻ mạnh và cân đối không?"],
      ["First, eat a lot of coloured vegetables and fruit.", "Trước hết, hãy ăn nhiều rau củ và trái cây nhiều màu."],
      ["Drink water instead of soft drinks.", "Uống nước lọc thay cho nước ngọt."],
      ["Second, do exercise for thirty minutes every day.", "Thứ hai, tập thể dục ba mươi phút mỗi ngày."],
      ["Finally, don't stay up late. Sleep for eight hours.", "Cuối cùng, đừng thức khuya. Hãy ngủ đủ tám tiếng."],
      ["Wear a hat in the sun to avoid sunburn.", "Đội mũ khi ra nắng để tránh bị cháy nắng."],
    ],
    questions: [
      ["What should you drink instead of soft drinks?", "Water", "Milk", "Juice"],
      ["How long should you do exercise every day?", "Thirty minutes", "Two hours", "Ten minutes"],
      ["Why should you wear a hat in the sun?", "To avoid sunburn", "To look cool", "To keep warm"],
    ],
  },
  3: {
    title: "Our volunteer club",
    lines: [
      ["Our school has a volunteer club.", "Trường mình có một câu lạc bộ tình nguyện."],
      ["Last month, we collected old clothes for homeless people.", "Tháng trước, chúng mình quyên góp quần áo cũ cho người vô gia cư."],
      ["We also visited an old people's home.", "Chúng mình còn đến thăm một viện dưỡng lão."],
      ["We sang songs and talked with the elderly.", "Chúng mình hát và trò chuyện với các cụ."],
      ["Some members tutor young children for free.", "Một số thành viên dạy kèm miễn phí cho các em nhỏ."],
      ["We feel happy because we make a difference.", "Chúng mình vui vì đã tạo ra điều tốt đẹp."],
    ],
    questions: [
      ["What did the club collect last month?", "Old clothes", "Old books", "Food"],
      ["What did they do at the old people's home?", "Sang songs and talked", "Cleaned the garden", "Cooked meals"],
      ["Who do some members tutor?", "Young children", "Elderly people", "Their classmates"],
    ],
  },
  4: {
    title: "A school concert",
    lines: [
      ["Last Saturday, our school held a concert.", "Thứ Bảy vừa rồi, trường mình tổ chức một buổi hoà nhạc."],
      ["Many talented students performed on stage.", "Nhiều học sinh tài năng đã biểu diễn trên sân khấu."],
      ["Mai played the piano, and Nam played the guitar.", "Mai chơi đàn piano, còn Nam chơi đàn ghi-ta."],
      ["Mai's music was as beautiful as a song on TV.", "Tiếng đàn của Mai hay như một bài hát trên TV."],
      ["There was also an art exhibition with students' paintings.", "Còn có một triển lãm tranh của học sinh."],
    ],
    questions: [
      ["When was the concert?", "Last Saturday", "Last Sunday", "Last Monday"],
      ["What did Nam play?", "The guitar", "The piano", "The drums"],
      ["What else was there at the concert?", "An art exhibition", "A puppet show", "A film"],
    ],
  },
  5: {
    title: "How to make an omelette",
    lines: [
      ["An omelette is easy and delicious.", "Món trứng tráng dễ làm và ngon."],
      ["You need three eggs, some salt and a little oil.", "Bạn cần ba quả trứng, một ít muối và một chút dầu ăn."],
      ["First, beat the eggs with a teaspoon of salt.", "Đầu tiên, đánh trứng với một thìa cà phê muối."],
      ["Then heat the oil in a pan.", "Sau đó đun nóng dầu trong chảo."],
      ["Pour the eggs into the pan and cook for two minutes.", "Đổ trứng vào chảo và nấu trong hai phút."],
    ],
    questions: [
      ["How many eggs do you need?", "Three", "Two", "Four"],
      ["How much salt do you need?", "A teaspoon", "Two teaspoons", "100 grams"],
      ["How long do you cook the eggs?", "Two minutes", "Ten minutes", "Five minutes"],
    ],
  },
  6: {
    title: "A visit to a gifted school",
    lines: [
      ["Last week, my class visited a famous gifted school.", "Tuần trước, lớp mình đến thăm một trường chuyên nổi tiếng."],
      ["Students must pass an entrance exam to study there.", "Học sinh phải thi đỗ kỳ thi tuyển mới được học ở đó."],
      ["The school has modern facilities and a big science lab.", "Trường có cơ sở vật chất hiện đại và phòng thí nghiệm lớn."],
      ["The lab is on the third floor.", "Phòng thí nghiệm ở tầng ba."],
      ["Students take part in many outdoor activities.", "Học sinh tham gia nhiều hoạt động ngoài trời."],
    ],
    questions: [
      ["What must students pass to study there?", "An entrance exam", "A midterm test", "A sports test"],
      ["Where is the lab?", "On the third floor", "On the first floor", "In the garden"],
      ["What do students take part in?", "Outdoor activities", "Music concerts", "Cooking classes"],
    ],
  },
  7: {
    title: "Road safety",
    lines: [
      ["Traffic in big cities is often busy.", "Giao thông ở các thành phố lớn thường đông đúc."],
      ["It's about three kilometres from my house to school.", "Từ nhà mình đến trường khoảng ba ki-lô-mét."],
      ["I ride my bike, and I always wear a helmet.", "Mình đi xe đạp và luôn đội mũ bảo hiểm."],
      ["I stop when the traffic light is red.", "Mình dừng lại khi đèn giao thông màu đỏ."],
      ["People should walk on the pavement.", "Người đi bộ nên đi trên vỉa hè."],
      ["They should cross the road at the zebra crossing.", "Họ nên băng qua đường ở vạch kẻ cho người đi bộ."],
    ],
    questions: [
      ["How far is the writer's house from school?", "About three kilometres", "About one kilometre", "About ten kilometres"],
      ["What does the writer always wear?", "A helmet", "A seat belt", "A raincoat"],
      ["Where should people cross the road?", "At the zebra crossing", "Near the traffic jam", "Anywhere"],
    ],
  },
  8: {
    title: "A film review",
    lines: [
      ["Last night I watched a science fiction film.", "Tối qua mình xem một bộ phim khoa học viễn tưởng."],
      ["It is about a robot that wants to have a family.", "Phim kể về một người máy muốn có một gia đình."],
      ["Although the film is long, it is very gripping.", "Mặc dù phim dài nhưng rất hấp dẫn."],
      ["The ending is sad. However, it is also moving.", "Kết phim buồn. Tuy nhiên, nó cũng rất cảm động."],
      ["The director did a great job.", "Đạo diễn đã làm rất tốt."],
      ["I give it four stars out of five.", "Mình chấm bốn trên năm sao."],
    ],
    questions: [
      ["What kind of film did the writer watch?", "Science fiction", "Horror", "Comedy"],
      ["What is the film about?", "A robot that wants a family", "A family of aliens", "A funny dog"],
      ["How many stars does the writer give?", "Four", "Five", "Three"],
    ],
  },
  9: {
    title: "The Lantern Festival in Hoi An",
    lines: [
      ["Hoi An has a lantern festival every month.", "Hội An có lễ hội đèn lồng hằng tháng."],
      ["It takes place on the fourteenth day of the lunar month.", "Lễ hội diễn ra vào ngày mười bốn âm lịch."],
      ["People turn off the electric lights in the old town.", "Mọi người tắt đèn điện trong phố cổ."],
      ["They hang colourful lanterns everywhere.", "Họ treo đèn lồng nhiều màu khắp nơi."],
      ["Visitors put small lanterns on the river and make wishes.", "Du khách thả đèn hoa đăng trên sông và ước nguyện."],
    ],
    questions: [
      ["How often is the festival?", "Every month", "Every year", "Every week"],
      ["What do people turn off?", "The electric lights", "Their phones", "The music"],
      ["What do visitors put on the river?", "Small lanterns", "Flowers", "Boats"],
    ],
  },
  10: {
    title: "Saving energy at home",
    lines: [
      ["My family is trying to save energy.", "Gia đình mình đang cố gắng tiết kiệm năng lượng."],
      ["We are using energy-saving light bulbs now.", "Bây giờ nhà mình đang dùng bóng đèn tiết kiệm điện."],
      ["My dad put solar panels on our roof.", "Bố mình đã lắp tấm pin mặt trời trên mái nhà."],
      ["Solar energy is renewable and clean.", "Năng lượng mặt trời tái tạo được và sạch."],
      ["Coal and oil are non-renewable, and they pollute the air.", "Than và dầu không tái tạo được và làm ô nhiễm không khí."],
    ],
    questions: [
      ["What kind of light bulbs does the family use?", "Energy-saving bulbs", "Old bulbs", "Coloured bulbs"],
      ["What did the dad put on the roof?", "Solar panels", "A wind turbine", "A garden"],
      ["Which energy sources pollute the air?", "Coal and oil", "Solar and wind", "Hydro and wind"],
    ],
  },
  11: {
    title: "Travel in 2050",
    lines: [
      ["How will we travel in 2050?", "Năm 2050 chúng ta sẽ đi lại thế nào?"],
      ["Many people will use flying cars.", "Nhiều người sẽ dùng ô tô bay."],
      ["Driverless buses will take children to school.", "Xe buýt không người lái sẽ đưa trẻ em đến trường."],
      ["These vehicles will be eco-friendly and use solar energy.", "Các phương tiện này sẽ thân thiện với môi trường và dùng năng lượng mặt trời."],
      ["There won't be any traffic jams.", "Sẽ không còn tắc đường nữa."],
    ],
    questions: [
      ["What will take children to school?", "Driverless buses", "Flying cars", "Hyperloops"],
      ["What energy will the vehicles use?", "Solar energy", "Oil", "Coal"],
      ["What won't there be in 2050?", "Traffic jams", "Cars", "Schools"],
    ],
  },
  12: {
    title: "Australia",
    lines: [
      ["Australia is an English-speaking country.", "Úc là một nước nói tiếng Anh."],
      ["The capital is Canberra, not Sydney.", "Thủ đô là Canberra, không phải Sydney."],
      ["Australia has unique animals like kangaroos and koalas.", "Úc có những loài vật độc đáo như chuột túi và gấu túi."],
      ["The kangaroo is a symbol of the country.", "Chuột túi là biểu tượng của đất nước này."],
      ["Australians speak English with a special accent.", "Người Úc nói tiếng Anh với giọng rất riêng."],
    ],
    questions: [
      ["What is the capital of Australia?", "Canberra", "Sydney", "Melbourne"],
      ["What is a symbol of Australia?", "The kangaroo", "The maple leaf", "The castle"],
      ["What is special about how Australians speak?", "Their accent", "Their grammar", "Their words for numbers"],
    ],
  },
};
