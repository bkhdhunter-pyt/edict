import type { ReadingPassage } from "./types";

/** Bài đọc lớp 9 — mỗi Unit một đoạn ngắn tự soạn */
export const READING_9: Record<number, ReadingPassage> = {
  1: {
    title: "A pottery village",
    lines: [
      ["Bat Trang is a famous craft village near Ha Noi.", "Bát Tràng là một làng nghề nổi tiếng gần Hà Nội."],
      ["Artisans there have made pottery for hundreds of years.", "Các nghệ nhân ở đó đã làm gốm hàng trăm năm."],
      ["The skills are passed down from parents to children.", "Kỹ năng được truyền từ cha mẹ sang con cái."],
      ["Visitors can learn how to make a bowl in a workshop.", "Du khách có thể học cách làm bát trong xưởng."],
      ["The village is a popular attraction for tourists.", "Ngôi làng là điểm thu hút khách du lịch."],
      ["Local people work hard to preserve their traditional craft.", "Người dân địa phương nỗ lực giữ gìn nghề truyền thống."],
    ],
    questions: [
      ["What is Bat Trang famous for?", "Pottery", "Silk", "Paintings"],
      ["How are the skills passed down?", "From parents to children", "Through online classes", "From tourists"],
      ["What can visitors learn in a workshop?", "How to make a bowl", "How to cook", "How to weave"],
    ],
  },
  2: {
    title: "Living in a big city",
    lines: [
      ["Ho Chi Minh City is a busy, cosmopolitan city.", "Thành phố Hồ Chí Minh là một thành phố sôi động, đa văn hoá."],
      ["It is getting more and more crowded every year.", "Thành phố ngày càng đông đúc hơn mỗi năm."],
      ["The streets are congested during rush hour.", "Đường phố tắc nghẽn vào giờ cao điểm."],
      ["The new metro helps people get around faster.", "Tuyến tàu điện mới giúp mọi người đi lại nhanh hơn."],
      ["Downtown, there are many skyscrapers and shopping centres.", "Ở khu trung tâm có nhiều toà nhà chọc trời và trung tâm mua sắm."],
      ["The more public transport we use, the cleaner the air will be.", "Càng dùng nhiều phương tiện công cộng, không khí càng sạch."],
    ],
    questions: [
      ["What happens to the streets during rush hour?", "They are congested", "They are empty", "They are closed"],
      ["What helps people get around faster?", "The new metro", "More cars", "Bicycles"],
      ["What will make the air cleaner?", "Using more public transport", "Building more skyscrapers", "Driving more"],
    ],
  },
  3: {
    title: "Managing your time",
    lines: [
      ["Teens today often feel stressed about deadlines.", "Thiếu niên ngày nay thường căng thẳng vì hạn nộp bài."],
      ["Good time management can help a lot.", "Quản lý thời gian tốt có thể giúp ích rất nhiều."],
      ["First, prioritise the most important tasks.", "Trước tiên, ưu tiên những việc quan trọng nhất."],
      ["Second, put your phone away to avoid distractions.", "Thứ hai, cất điện thoại đi để tránh xao nhãng."],
      ["Third, follow a healthy routine and sleep well.", "Thứ ba, giữ nếp sinh hoạt lành mạnh và ngủ đủ giấc."],
      ["If you still feel bad, talk to a school counsellor.", "Nếu vẫn thấy không ổn, hãy nói chuyện với chuyên viên tư vấn của trường."],
    ],
    questions: [
      ["What should you do first?", "Prioritise important tasks", "Use your phone", "Sleep late"],
      ["Why should you put your phone away?", "To avoid distractions", "To save money", "To charge it"],
      ["Who can you talk to if you still feel bad?", "A school counsellor", "A shop assistant", "A stranger online"],
    ],
  },
  4: {
    title: "My grandmother's childhood",
    lines: [
      ["My grandmother grew up in a small village.", "Bà mình lớn lên ở một ngôi làng nhỏ."],
      ["She used to live in a thatched house.", "Bà từng sống trong một ngôi nhà tranh."],
      ["Children used to walk barefoot to school.", "Trẻ con ngày ấy thường đi chân đất đến trường."],
      ["There was no electricity, so they studied by oil lamps.", "Không có điện nên các em học bên đèn dầu."],
      ["She often recalls those days with a smile.", "Bà thường nhớ lại những ngày ấy với nụ cười."],
    ],
    questions: [
      ["Where did the grandmother use to live?", "In a thatched house", "In an apartment", "In a stilt house"],
      ["How did children go to school?", "They walked barefoot", "By bike", "By bus"],
      ["Why did they study by oil lamps?", "There was no electricity", "Oil lamps were cheap", "They liked the light"],
    ],
  },
  5: {
    title: "An unforgettable adventure",
    lines: [
      ["Last summer, I climbed Fansipan with my school club.", "Hè vừa rồi, mình leo Fansipan cùng câu lạc bộ ở trường."],
      ["It was the most challenging trip I have ever had.", "Đó là chuyến đi thử thách nhất mình từng có."],
      ["We walked for two days in the cold and rain.", "Chúng mình đi bộ hai ngày trong cái lạnh và mưa."],
      ["When we reached the top, everyone cheered.", "Khi lên tới đỉnh, ai cũng reo hò."],
      ["It was a great achievement for me.", "Đó là một thành tích lớn đối với mình."],
      ["I learnt an important lesson: never give up.", "Mình học được một bài học quan trọng: đừng bao giờ bỏ cuộc."],
    ],
    questions: [
      ["Who did the writer climb Fansipan with?", "The school club", "The family", "A tour guide"],
      ["How long did they walk?", "Two days", "One day", "One week"],
      ["What lesson did the writer learn?", "Never give up", "Always travel alone", "Don't climb mountains"],
    ],
  },
  6: {
    title: "Then and now",
    lines: [
      ["Fifty years ago, most Vietnamese lived in extended families.", "Năm mươi năm trước, phần lớn người Việt sống trong gia đình nhiều thế hệ."],
      ["Children were expected to be obedient.", "Trẻ em được mong đợi phải vâng lời."],
      ["People in Ha Noi used to travel by tram.", "Người Hà Nội từng đi lại bằng tàu điện leng keng."],
      ["Since then, life has changed a lot.", "Từ đó đến nay, cuộc sống đã thay đổi rất nhiều."],
      ["Now many young people live in nuclear families.", "Bây giờ nhiều người trẻ sống trong gia đình hạt nhân."],
      ["However, family values are still very important.", "Tuy vậy, các giá trị gia đình vẫn rất quan trọng."],
    ],
    questions: [
      ["What kind of families did most people live in fifty years ago?", "Extended families", "Nuclear families", "Single families"],
      ["How did people in Ha Noi use to travel?", "By tram", "By metro", "By plane"],
      ["What is still very important?", "Family values", "Trams", "Thatched houses"],
    ],
  },
  7: {
    title: "The Amazon Rainforest",
    lines: [
      ["The Amazon is the largest rainforest in the world.", "Amazon là rừng nhiệt đới lớn nhất thế giới."],
      ["It is located in South America.", "Nó nằm ở Nam Mỹ."],
      ["Millions of plants and animals are found there.", "Hàng triệu loài cây và động vật được tìm thấy ở đó."],
      ["The forest is visited by many scientists every year.", "Mỗi năm có nhiều nhà khoa học đến khu rừng này."],
      ["Sadly, large areas are cut down for farming.", "Đáng buồn là nhiều vùng rộng lớn bị chặt phá để làm nông nghiệp."],
    ],
    questions: [
      ["Where is the Amazon located?", "In South America", "In Africa", "In Asia"],
      ["Who visits the forest every year?", "Many scientists", "Only farmers", "Nobody"],
      ["Why are large areas cut down?", "For farming", "For tourism", "For schools"],
    ],
  },
  8: {
    title: "Ecotourism in Cuc Phuong",
    lines: [
      ["Cuc Phuong is a national park which is popular with backpackers.", "Cúc Phương là vườn quốc gia được dân du lịch ba lô yêu thích."],
      ["It offers ecotourism tours that are affordable.", "Nơi đây có các tour du lịch sinh thái giá phải chăng."],
      ["Visitors can stay in simple accommodation in the forest.", "Du khách có thể ở chỗ nghỉ đơn giản trong rừng."],
      ["Guides who know the forest well lead the tours.", "Những hướng dẫn viên am hiểu khu rừng dẫn đoàn."],
      ["Ecotourism helps promote nature protection.", "Du lịch sinh thái góp phần thúc đẩy việc bảo vệ thiên nhiên."],
    ],
    questions: [
      ["Who is Cuc Phuong popular with?", "Backpackers", "Business people", "Only scientists"],
      ["What are the tours like?", "Affordable", "Very expensive", "Dangerous"],
      ["Who leads the tours?", "Guides who know the forest", "Visitors", "Park animals"],
    ],
  },
  9: {
    title: "Learning English through immersion",
    lines: [
      ["English is spoken by people all over the world.", "Tiếng Anh được người dân khắp thế giới sử dụng."],
      ["For some people, it is their first language.", "Với một số người, đó là tiếng mẹ đẻ."],
      ["For many others, it is a second language.", "Với nhiều người khác, đó là ngôn ngữ thứ hai."],
      ["Immersion is a great way to become fluent.", "Đắm mình trong ngôn ngữ là cách tuyệt vời để nói trôi chảy."],
      ["If you watched English films every day, you would make progress fast.", "Nếu xem phim tiếng Anh mỗi ngày, bạn sẽ tiến bộ nhanh."],
      ["Don't be afraid of making mistakes.", "Đừng sợ mắc lỗi."],
    ],
    questions: [
      ["For many people, what is English?", "A second language", "A dialect", "A dead language"],
      ["What is a great way to become fluent?", "Immersion", "Reading grammar books only", "Staying quiet"],
      ["What shouldn't you be afraid of?", "Making mistakes", "Watching films", "Speaking"],
    ],
  },
  10: {
    title: "Our planet in danger",
    lines: [
      ["Planet Earth is facing serious problems.", "Trái Đất đang đối mặt với nhiều vấn đề nghiêm trọng."],
      ["Climate change is making the polar ice melt.", "Biến đổi khí hậu đang làm băng ở hai cực tan chảy."],
      ["Many species may become extinct.", "Nhiều loài có thể bị tuyệt chủng."],
      ["We should use resources in a sustainable way.", "Chúng ta nên dùng tài nguyên một cách bền vững."],
      ["People plant trees so that the air will be cleaner.", "Mọi người trồng cây để không khí sạch hơn."],
    ],
    questions: [
      ["What is making the polar ice melt?", "Climate change", "Earthquakes", "Volcanoes"],
      ["What may happen to many species?", "They may become extinct", "They may grow bigger", "They may move to cities"],
      ["Why do people plant trees?", "So that the air will be cleaner", "To build houses", "To sell wood"],
    ],
  },
  11: {
    title: "My smart devices",
    lines: [
      ["I use several electronic devices every day.", "Mỗi ngày mình dùng vài thiết bị điện tử."],
      ["My laptop is portable, so I take it to school.", "Máy tính xách tay của mình gọn nhẹ nên mình mang đến trường."],
      ["My smartwatch counts my steps and checks my heart.", "Đồng hồ thông minh đếm bước chân và đo nhịp tim của mình."],
      ["I read books on an e-reader before bed.", "Mình đọc sách trên máy đọc sách điện tử trước khi ngủ."],
      ["My parents told me not to use devices for too long.", "Bố mẹ dặn mình đừng dùng thiết bị quá lâu."],
    ],
    questions: [
      ["Why does the writer take the laptop to school?", "It is portable", "It is new", "It is cheap"],
      ["What does the smartwatch do?", "Counts steps and checks the heart", "Plays films", "Reads books"],
      ["What did the parents tell the writer?", "Not to use devices for too long", "To buy more devices", "To charge the phone"],
    ],
  },
  12: {
    title: "Choosing a career",
    lines: [
      ["Choosing a career is an important decision.", "Chọn nghề là một quyết định quan trọng."],
      ["Some students go to university to become architects or surgeons.", "Một số học sinh vào đại học để trở thành kiến trúc sư hoặc bác sĩ phẫu thuật."],
      ["Others go to a vocational school to become mechanics or tailors.", "Những bạn khác học trường nghề để làm thợ máy hoặc thợ may."],
      ["A high salary is good, but passion matters more.", "Lương cao là tốt, nhưng đam mê còn quan trọng hơn."],
      ["My cousin wishes she had more qualifications.", "Chị họ mình ước gì có thêm bằng cấp."],
      ["Find out what you love before you apply for a job.", "Hãy tìm ra điều mình yêu thích trước khi nộp đơn xin việc."],
    ],
    questions: [
      ["Where do students go to become mechanics?", "A vocational school", "A university", "A hospital"],
      ["What matters more than a high salary?", "Passion", "A big office", "A car"],
      ["What does the writer's cousin wish?", "To have more qualifications", "To be a surgeon", "To earn less"],
    ],
  },
};
