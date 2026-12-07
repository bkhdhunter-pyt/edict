import type { ReadingPassage } from "./types";

/** Bài đọc lớp 8 — mỗi Unit một đoạn ngắn tự soạn */
export const READING_8: Record<number, ReadingPassage> = {
  1: {
    title: "How teens spend their leisure time",
    lines: [
      ["Our class did a survey about leisure activities.", "Lớp mình làm một cuộc khảo sát về hoạt động giải trí."],
      ["Most students are keen on hanging out with friends.", "Phần lớn học sinh thích đi chơi với bạn bè."],
      ["Some girls and boys are fond of knitting and DIY.", "Một số bạn nữ và nam thích đan len và tự làm đồ."],
      ["Many students spend two hours a day on their phones.", "Nhiều bạn dành hai tiếng mỗi ngày cho điện thoại."],
      ["Our teacher said we should not become addicted to screens.", "Cô giáo nói chúng mình không nên nghiện màn hình."],
      ["It is important to balance study and leisure.", "Cân bằng giữa học và giải trí là điều quan trọng."],
    ],
    questions: [
      ["What are most students keen on?", "Hanging out with friends", "Knitting", "Playing sports"],
      ["How long do many students spend on their phones a day?", "Two hours", "One hour", "Four hours"],
      ["What is important, according to the passage?", "Balancing study and leisure", "Using phones more", "Doing more DIY"],
    ],
  },
  2: {
    title: "Summer in my grandparents' village",
    lines: [
      ["Every summer I visit my grandparents in the countryside.", "Mỗi mùa hè mình về thăm ông bà ở nông thôn."],
      ["The village has vast paddy fields and a big orchard.", "Làng có những cánh đồng lúa rộng lớn và một vườn cây ăn quả to."],
      ["In June, farmers are busy with the harvest.", "Tháng Sáu, nông dân bận rộn với mùa gặt."],
      ["I help my cousins herd the buffaloes.", "Mình giúp các anh chị họ chăn trâu."],
      ["People here are generous and friendly.", "Người dân ở đây hào phóng và thân thiện."],
      ["Life moves more slowly than in the city.", "Cuộc sống trôi chậm hơn ở thành phố."],
    ],
    questions: [
      ["What does the village have?", "Paddy fields and an orchard", "Tall buildings", "A big market"],
      ["When are farmers busy with the harvest?", "In June", "In December", "In March"],
      ["How does life move in the village?", "More slowly than in the city", "Faster than in the city", "The same as in the city"],
    ],
  },
  3: {
    title: "Dealing with stress",
    lines: [
      ["Many teenagers feel stressed about exams.", "Nhiều thiếu niên thấy căng thẳng vì thi cử."],
      ["Some also face peer pressure at school.", "Một số còn chịu áp lực từ bạn bè ở trường."],
      ["It is hard to concentrate when you are worried.", "Thật khó tập trung khi bạn lo lắng."],
      ["Talk to your parents or teachers, and don't keep it inside.", "Hãy nói chuyện với bố mẹ hoặc thầy cô, đừng giữ trong lòng."],
      ["Joining a club is a good way to relax.", "Tham gia câu lạc bộ là một cách tốt để thư giãn."],
      ["If someone bullies you, tell an adult at once.", "Nếu ai đó bắt nạt bạn, hãy báo ngay cho người lớn."],
    ],
    questions: [
      ["What do many teenagers feel stressed about?", "Exams", "Sports", "Holidays"],
      ["Who should you talk to?", "Your parents or teachers", "Nobody", "People online"],
      ["What should you do if someone bullies you?", "Tell an adult", "Keep quiet", "Bully them back"],
    ],
  },
  4: {
    title: "A trip to Sa Pa",
    lines: [
      ["Last spring, my family travelled to Sa Pa.", "Mùa xuân năm ngoái, gia đình mình đi Sa Pa."],
      ["Many ethnic minority groups live in this highland area.", "Nhiều dân tộc thiểu số sống ở vùng cao này."],
      ["We saw beautiful terraced fields on the mountains.", "Chúng mình ngắm những ruộng bậc thang tuyệt đẹp trên núi."],
      ["Some Hmong women were weaving colourful cloth.", "Vài phụ nữ Mông đang dệt vải sặc sỡ."],
      ["Their costumes are part of their cultural heritage.", "Trang phục của họ là một phần di sản văn hoá."],
    ],
    questions: [
      ["When did the family go to Sa Pa?", "Last spring", "Last summer", "Last winter"],
      ["What did they see on the mountains?", "Terraced fields", "Stilt houses", "Tea shops"],
      ["What were some Hmong women doing?", "Weaving cloth", "Playing gongs", "Cooking food"],
    ],
  },
  5: {
    title: "Family traditions",
    lines: [
      ["My family follows many traditions.", "Gia đình mình giữ gìn nhiều truyền thống."],
      ["We worship our ancestors at the altar in the living room.", "Chúng mình thờ cúng tổ tiên trên bàn thờ ở phòng khách."],
      ["On special days, we put offerings of fruit and flowers there.", "Vào ngày đặc biệt, cả nhà bày lễ vật hoa quả lên đó."],
      ["At meals, children have to invite the elders to eat first.", "Trong bữa ăn, trẻ con phải mời người lớn ăn trước."],
      ["These customs show respect for our family.", "Những phong tục này thể hiện sự kính trọng gia đình."],
    ],
    questions: [
      ["Where is the altar?", "In the living room", "In the kitchen", "In the garden"],
      ["What do they put on the altar on special days?", "Fruit and flowers", "Books", "Lucky money"],
      ["What do children have to do at meals?", "Invite the elders to eat first", "Eat first", "Wash the dishes"],
    ],
  },
  6: {
    title: "Learning in different ways",
    lines: [
      ["Students in remote areas sometimes can't go to school easily.", "Học sinh vùng sâu vùng xa đôi khi không dễ đến trường."],
      ["Online learning helps them study at home.", "Học trực tuyến giúp các em học tại nhà."],
      ["However, many students prefer traditional classrooms.", "Tuy nhiên, nhiều học sinh thích lớp học truyền thống hơn."],
      ["They can talk to their friends and teachers face to face.", "Các em có thể trò chuyện trực tiếp với bạn và thầy cô."],
      ["In the future, schools will probably use both ways.", "Trong tương lai, trường học có lẽ sẽ dùng cả hai cách."],
    ],
    questions: [
      ["How does online learning help students in remote areas?", "They can study at home", "They can travel more", "They don't need teachers"],
      ["What do many students prefer?", "Traditional classrooms", "Online games", "Studying alone"],
      ["What will schools probably do in the future?", "Use both ways", "Stop online learning", "Close classrooms"],
    ],
  },
  7: {
    title: "Save the turtles",
    lines: [
      ["Sea turtles are an endangered species.", "Rùa biển là loài đang bị đe doạ."],
      ["Plastic waste in the ocean is a big danger to them.", "Rác thải nhựa trong đại dương là mối nguy lớn với chúng."],
      ["When turtles eat plastic bags, they can die.", "Khi rùa ăn phải túi ni-lông, chúng có thể chết."],
      ["Our club cleans the beach every month.", "Câu lạc bộ của mình dọn bãi biển mỗi tháng."],
      ["We also release baby turtles into the sea.", "Chúng mình còn thả rùa con về biển."],
      ["If we reduce plastic, we will protect the ecosystem.", "Nếu giảm nhựa, chúng ta sẽ bảo vệ hệ sinh thái."],
    ],
    questions: [
      ["What is a big danger to sea turtles?", "Plastic waste", "Big fish", "Cold water"],
      ["How often does the club clean the beach?", "Every month", "Every week", "Every year"],
      ["What else does the club do?", "Releases baby turtles", "Sells turtles", "Builds boats"],
    ],
  },
  8: {
    title: "Shopping online or in stores?",
    lines: [
      ["My mum usually shops online.", "Mẹ mình thường mua sắm trực tuyến."],
      ["She can browse many shops and find discounts easily.", "Mẹ có thể xem nhiều cửa hàng và dễ tìm được giảm giá."],
      ["My dad prefers shopping in stores.", "Bố mình thích mua ở cửa hàng hơn."],
      ["He wants to see the products before he buys them.", "Bố muốn xem tận mắt sản phẩm trước khi mua."],
      ["I sometimes go to the convenience store near my house.", "Thỉnh thoảng mình ra cửa hàng tiện lợi gần nhà."],
      ["It opens at six o'clock every morning.", "Cửa hàng mở cửa lúc sáu giờ mỗi sáng."],
    ],
    questions: [
      ["How does the mum usually shop?", "Online", "In stores", "At the market"],
      ["Why does the dad prefer stores?", "He wants to see the products", "Prices are lower", "Stores are quieter"],
      ["When does the convenience store open?", "At six o'clock", "At nine o'clock", "At seven o'clock"],
    ],
  },
  9: {
    title: "The night of the storm",
    lines: [
      ["Last October, a big storm hit our town.", "Tháng Mười năm ngoái, một cơn bão lớn đổ bộ vào thị trấn mình."],
      ["I was reading when the power went off.", "Mình đang đọc sách thì mất điện."],
      ["The wind was blowing very hard all night.", "Gió thổi rất mạnh suốt đêm."],
      ["We used a torch from our emergency kit.", "Cả nhà dùng đèn pin trong túi đồ khẩn cấp."],
      ["The next morning, many trees were down.", "Sáng hôm sau, nhiều cây bị đổ."],
      ["Rescue workers helped people move to a safe shelter.", "Lực lượng cứu hộ giúp mọi người chuyển đến nơi trú ẩn an toàn."],
    ],
    questions: [
      ["What was the writer doing when the power went off?", "Reading", "Sleeping", "Cooking"],
      ["What did the family use?", "A torch", "A candle", "A phone"],
      ["What did rescue workers do?", "Helped people move to a shelter", "Cut down trees", "Fixed the power"],
    ],
  },
  10: {
    title: "Talking in the future",
    lines: [
      ["Communication is changing very fast.", "Cách giao tiếp đang thay đổi rất nhanh."],
      ["Today we send messages and emojis every day.", "Ngày nay chúng ta gửi tin nhắn và biểu tượng cảm xúc mỗi ngày."],
      ["In the future, we will be talking through holograms.", "Trong tương lai, chúng ta sẽ trò chuyện qua hình ảnh ba chiều."],
      ["Translation apps will remove the language barrier.", "Ứng dụng dịch sẽ xoá bỏ rào cản ngôn ngữ."],
      ["But face-to-face talks will still be important.", "Nhưng trò chuyện trực tiếp vẫn sẽ quan trọng."],
    ],
    questions: [
      ["What do we send every day today?", "Messages and emojis", "Letters", "Holograms"],
      ["What will remove the language barrier?", "Translation apps", "Telepathy", "Emojis"],
      ["What will still be important?", "Face-to-face talks", "Letters", "Telephones"],
    ],
  },
  11: {
    title: "A young inventor",
    lines: [
      ["Linh is a young inventor from Da Nang.", "Linh là một nhà phát minh nhỏ tuổi đến từ Đà Nẵng."],
      ["Linh invented a robot that sorts rubbish.", "Linh đã phát minh ra một người máy biết phân loại rác."],
      ["The robot uses artificial intelligence to recognise plastic.", "Người máy dùng trí tuệ nhân tạo để nhận ra nhựa."],
      ["Linh did many experiments before it worked.", "Linh đã làm nhiều thí nghiệm trước khi nó hoạt động."],
      ["Linh said the robot would help keep cities clean.", "Linh nói người máy sẽ giúp giữ thành phố sạch."],
    ],
    questions: [
      ["What does Linh's robot do?", "Sorts rubbish", "Cooks food", "Teaches English"],
      ["What does the robot use to recognise plastic?", "Artificial intelligence", "Fingerprints", "A camera only"],
      ["What did Linh say about the robot?", "It would help keep cities clean", "It was too expensive", "It didn't work"],
    ],
  },
  12: {
    title: "Is Mars habitable?",
    lines: [
      ["Mars is a red planet in our solar system.", "Sao Hoả là hành tinh đỏ trong hệ Mặt Trời."],
      ["Its surface is very cold and dry.", "Bề mặt của nó rất lạnh và khô."],
      ["There is very little oxygen there.", "Ở đó có rất ít ô-xy."],
      ["Scientists asked if there was water on Mars.", "Các nhà khoa học đặt câu hỏi liệu có nước trên Sao Hoả không."],
      ["They found ice under the surface.", "Họ đã tìm thấy băng dưới bề mặt."],
      ["One day, astronauts might live there.", "Một ngày nào đó, các nhà du hành có thể sống ở đó."],
    ],
    questions: [
      ["What is the surface of Mars like?", "Cold and dry", "Hot and wet", "Green and warm"],
      ["What did scientists find under the surface?", "Ice", "Aliens", "Oil"],
      ["Who might live on Mars one day?", "Astronauts", "Animals", "Nobody"],
    ],
  },
};
