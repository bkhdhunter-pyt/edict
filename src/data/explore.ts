/**
 * Lịch chủ đề trong tuần "Khám phá thế giới bằng tiếng Anh".
 * Thứ 2 Khoa học · Thứ 3 Lịch sử · Thứ 4 Địa lý · Thứ 5 Đạo đức & kỹ năng sống
 * Thứ 6 Nghệ thuật & thể thao · Thứ 7 Thử thách việc tốt · Chủ nhật Ôn tập tuần.
 * Nội dung tự soạn. Trong mỗi câu hỏi, đáp án ĐÚNG luôn đứng đầu (giao diện tự trộn).
 */

export type ExploreTheme = "science" | "history" | "geography" | "life" | "arts";
export type ExploreBand = "primary" | "secondary";

export interface ExploreQuestion {
  q: string;
  /** options[0] là đáp án đúng */
  options: [string, string, string];
}

export interface ExploreCard {
  id: string;
  theme: ExploreTheme;
  band: ExploreBand;
  emoji: string;
  titleEn: string;
  titleVi: string;
  /** Từng câu: [tiếng Anh, tiếng Việt] */
  sentences: Array<[string, string]>;
  questions: [ExploreQuestion, ExploreQuestion];
  /** "Bạn có biết?" */
  factVi: string;
}

export const THEME_INFO: Record<ExploreTheme, { emoji: string; nameVi: string; shortVi: string; nameEn: string }> = {
  science: { emoji: "🔬", nameVi: "Khoa học", shortVi: "Khoa học", nameEn: "Science" },
  history: { emoji: "🏛️", nameVi: "Lịch sử", shortVi: "Lịch sử", nameEn: "History" },
  geography: { emoji: "🗺️", nameVi: "Địa lý", shortVi: "Địa lý", nameEn: "Geography" },
  life: { emoji: "🌈", nameVi: "Đạo đức & kỹ năng sống", shortVi: "Kỹ năng", nameEn: "Life skills" },
  arts: { emoji: "🎨", nameVi: "Nghệ thuật & thể thao", shortVi: "Nghệ thuật", nameEn: "Arts & sports" },
};

/** getDay(): 0 = Chủ nhật … 6 = Thứ 7 */
export const WEEKDAY_PLAN: Array<{ kind: "theme"; theme: ExploreTheme } | { kind: "deeds" } | { kind: "review" }> = [
  { kind: "review" },
  { kind: "theme", theme: "science" },
  { kind: "theme", theme: "history" },
  { kind: "theme", theme: "geography" },
  { kind: "theme", theme: "life" },
  { kind: "theme", theme: "arts" },
  { kind: "deeds" },
];

export const WEEKDAY_VI = ["Chủ nhật", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"];

export const EXPLORE_XP = 20;
export const REVIEW_XP = 30;

type Q = [string, [string, string, string]];
type Row = [id: string, emoji: string, titleEn: string, titleVi: string, sentences: Array<[string, string]>, q1: Q, q2: Q, factVi: string];

/* =========================== LỚP 3–5 =========================== */
const PRIMARY: Record<ExploreTheme, Row[]> = {
  science: [
    ["p-sky", "🌤️", "Why is the sky blue?", "Vì sao bầu trời màu xanh?", [
      ["Sunlight has many colours.", "Ánh nắng có rất nhiều màu."],
      ["The air spreads the blue light all over the sky.", "Không khí làm ánh sáng xanh lan khắp bầu trời."],
      ["So we see a blue sky on a sunny day.", "Vì thế ngày nắng ta thấy trời xanh."],
    ], ["What does the air spread all over the sky?", ["blue light", "red rain", "white sand"]],
       ["When do we see a blue sky?", ["on a sunny day", "at midnight", "in a cave"]],
       "Lúc hoàng hôn, ánh nắng phải đi qua nhiều lớp không khí hơn nên bầu trời ngả sang màu cam, đỏ."],
    ["p-plants", "🌿", "Plants make food", "Cây tự làm ra thức ăn", [
      ["Plants need sunlight, water and air.", "Cây cần ánh nắng, nước và không khí."],
      ["Their green leaves make food from sunlight.", "Lá xanh của cây làm ra thức ăn từ ánh nắng."],
      ["Plants also give us fresh air to breathe.", "Cây còn cho chúng ta không khí trong lành để thở."],
    ], ["What do plants need?", ["sunlight, water and air", "sugar and milk", "only stones"]],
       ["Which part of the plant makes food?", ["the green leaves", "the flowers only", "the pot"]],
       "Quá trình cây dùng ánh sáng để làm thức ăn gọi là quang hợp (photosynthesis)."],
    ["p-water", "💧", "The water cycle", "Vòng tuần hoàn của nước", [
      ["The sun warms the water in seas and rivers.", "Mặt Trời sưởi ấm nước ở biển và sông."],
      ["The water goes up into the sky and makes clouds.", "Nước bay lên trời và tạo thành mây."],
      ["Then it falls down again as rain.", "Rồi nước lại rơi xuống thành mưa."],
    ], ["What warms the water in the sea?", ["the sun", "the moon", "the wind"]],
       ["What do clouds give us?", ["rain", "sand", "fire"]],
       "Giọt nước em uống hôm nay có thể đã từng rơi xuống thời khủng long — nước cứ đi vòng tròn mãi!"],
    ["p-magnet", "🧲", "Magnets", "Nam châm", [
      ["A magnet can pull things made of iron.", "Nam châm có thể hút đồ vật làm bằng sắt."],
      ["It can pick up a paper clip, but not a pencil.", "Nó hút được cái kẹp giấy, nhưng không hút được bút chì."],
      ["Every magnet has a north end and a south end.", "Mỗi nam châm có một cực bắc và một cực nam."],
    ], ["What can a magnet pull?", ["things made of iron", "things made of wood", "water"]],
       ["Can a magnet pick up a pencil?", ["no", "yes", "only on Sunday"]],
       "Kim la bàn thực chất là một nam châm nhỏ, luôn quay về hướng bắc."],
    ["p-teeth", "🦷", "Healthy teeth", "Răng khoẻ", [
      ["Children have about twenty baby teeth.", "Trẻ em có khoảng hai mươi chiếc răng sữa."],
      ["We brush our teeth two times a day.", "Chúng ta đánh răng hai lần mỗi ngày."],
      ["Too many sweets can make holes in teeth.", "Ăn quá nhiều đồ ngọt có thể làm răng bị sâu."],
    ], ["How many times a day should we brush?", ["two times", "once a week", "ten times"]],
       ["What can make holes in teeth?", ["too many sweets", "drinking water", "sleeping"]],
       "Người lớn có tới 32 chiếc răng vĩnh viễn."],
    ["p-senses", "👃", "Our five senses", "Năm giác quan", [
      ["We see with our eyes and hear with our ears.", "Chúng ta nhìn bằng mắt và nghe bằng tai."],
      ["We smell with our nose and taste with our tongue.", "Chúng ta ngửi bằng mũi và nếm bằng lưỡi."],
      ["We touch things with our skin.", "Chúng ta cảm nhận khi chạm bằng làn da."],
    ], ["What do we taste with?", ["our tongue", "our ears", "our hair"]],
       ["How many senses are in this text?", ["five", "two", "ten"]],
       "Chiếc mũi của con người có thể phân biệt được hàng nghìn mùi khác nhau."],
    ["p-ice", "🧊", "Ice, water and steam", "Đá, nước và hơi nước", [
      ["Water can be solid, liquid or gas.", "Nước có thể ở thể rắn, lỏng hoặc khí."],
      ["Ice is cold and hard.", "Đá thì lạnh và cứng."],
      ["When water gets very hot, it turns into steam.", "Khi nước rất nóng, nó biến thành hơi."],
    ], ["What is ice?", ["solid water", "hot steam", "a kind of sand"]],
       ["What does very hot water turn into?", ["steam", "ice", "stone"]],
       "Nước đóng băng ở 0°C và sôi ở 100°C."],
    ["p-sleep", "😴", "Why we sleep", "Vì sao cần ngủ", [
      ["Our body rests and grows when we sleep.", "Cơ thể nghỉ ngơi và lớn lên khi ta ngủ."],
      ["Our brain also saves new words while we sleep.", "Não còn cất giữ từ mới trong lúc ta ngủ."],
      ["Children need about ten hours of sleep.", "Trẻ em cần ngủ khoảng mười tiếng."],
    ], ["What does our brain save while we sleep?", ["new words", "money", "toys"]],
       ["How long should children sleep?", ["about ten hours", "about two hours", "all day"]],
       "Học bài rồi ngủ đủ giấc giúp em nhớ bài lâu hơn là thức khuya học dồn."],
  ],
  history: [
    ["p-hung", "👑", "The Hùng Kings", "Các Vua Hùng", [
      ["Long ago, the Hùng Kings ruled Văn Lang.", "Ngày xưa, các Vua Hùng trị vì nước Văn Lang."],
      ["People grew rice and made bronze drums.", "Người dân trồng lúa và làm trống đồng."],
      ["We remember the Hùng Kings every year in spring.", "Mỗi mùa xuân chúng ta tưởng nhớ các Vua Hùng."],
    ], ["Which country did the Hùng Kings rule?", ["Văn Lang", "Âu Lạc", "Champa"]],
       ["What did people grow?", ["rice", "apples", "cotton candy"]],
       "Giỗ Tổ Hùng Vương vào ngày 10 tháng 3 âm lịch hằng năm."],
    ["p-banhchung", "🍃", "Bánh chưng", "Sự tích bánh chưng", [
      ["Lang Liêu was a prince of a Hùng King.", "Lang Liêu là một hoàng tử của Vua Hùng."],
      ["He made a square cake from rice, beans and pork.", "Chàng làm chiếc bánh vuông từ gạo, đậu và thịt."],
      ["Now families make bánh chưng for Tết.", "Ngày nay các gia đình gói bánh chưng đón Tết."],
    ], ["What shape is bánh chưng?", ["square", "round", "star"]],
       ["When do families make bánh chưng?", ["for Tết", "for Christmas", "every morning"]],
       "Bánh chưng vuông tượng trưng cho đất, bánh giầy tròn tượng trưng cho trời."],
    ["p-giong", "🐎", "Saint Gióng", "Thánh Gióng", [
      ["Gióng was a boy who did not talk.", "Gióng là cậu bé không biết nói."],
      ["When enemies came, he grew very tall and strong.", "Khi giặc đến, cậu lớn vụt lên cao to khoẻ mạnh."],
      ["He rode an iron horse and saved the country.", "Cậu cưỡi ngựa sắt và cứu đất nước."],
    ], ["What did Gióng ride?", ["an iron horse", "a big bird", "a boat"]],
       ["What did Gióng do?", ["saved the country", "sold rice", "went to sleep"]],
       "Hội Gióng ở Phù Đổng và Sóc Sơn (Hà Nội) là Di sản Văn hoá Phi vật thể của nhân loại."],
    ["p-writing", "✍️", "The first writing", "Chữ viết đầu tiên", [
      ["People first wrote with pictures.", "Lúc đầu con người viết bằng hình vẽ."],
      ["In Egypt, they used little pictures called hieroglyphs.", "Ở Ai Cập, người ta dùng hình vẽ nhỏ gọi là chữ tượng hình."],
      ["Today we write with letters.", "Ngày nay chúng ta viết bằng chữ cái."],
    ], ["How did people first write?", ["with pictures", "with computers", "with numbers only"]],
       ["Where were hieroglyphs used?", ["in Egypt", "in Brazil", "in Canada"]],
       "Chữ Quốc ngữ mà em đang học dùng bảng chữ cái Latinh."],
    ["p-pyramid", "🔺", "The pyramids", "Kim tự tháp", [
      ["The pyramids are in Egypt.", "Kim tự tháp nằm ở Ai Cập."],
      ["They are very old and very big.", "Chúng rất cổ và rất lớn."],
      ["People built them with huge stone blocks.", "Người ta xây chúng bằng những khối đá khổng lồ."],
    ], ["Where are the pyramids?", ["in Egypt", "in Japan", "in Việt Nam"]],
       ["What are they made of?", ["stone blocks", "paper", "ice"]],
       "Đại Kim tự tháp được xây từ hơn 2 triệu khối đá."],
    ["p-trung", "⚔️", "The Trưng Sisters", "Hai Bà Trưng", [
      ["Trưng Trắc and Trưng Nhị were two sisters.", "Trưng Trắc và Trưng Nhị là hai chị em."],
      ["They were very brave.", "Hai bà rất dũng cảm."],
      ["They led the people to fight for freedom.", "Hai bà lãnh đạo nhân dân đấu tranh giành độc lập."],
    ], ["How many sisters were there?", ["two", "three", "five"]],
       ["What were the sisters like?", ["brave", "lazy", "sleepy"]],
       "Nhiều thành phố ở Việt Nam có con phố mang tên Hai Bà Trưng."],
    ["p-turtle", "🐢", "The magic sword", "Sự tích Hồ Gươm", [
      ["Lê Lợi got a magic sword.", "Lê Lợi có được một thanh gươm thần."],
      ["He won the war and brought peace.", "Ông thắng giặc và mang lại hoà bình."],
      ["Then he gave the sword back to a golden turtle in the lake.", "Rồi ông trả gươm cho Rùa Vàng dưới hồ."],
    ], ["Who got the magic sword?", ["Lê Lợi", "Gióng", "Lang Liêu"]],
       ["Who took the sword back?", ["a golden turtle", "a dragon", "a king"]],
       "Hồ Hoàn Kiếm có nghĩa là \"hồ trả gươm\"."],
    ["p-uncle", "⭐", "Uncle Hồ", "Bác Hồ", [
      ["Hồ Chí Minh loved children very much.", "Bác Hồ rất yêu thương thiếu nhi."],
      ["On 2 September 1945, he read the Declaration of Independence.", "Ngày 2/9/1945, Bác đọc bản Tuyên ngôn Độc lập."],
      ["Children call him 'Uncle Hồ'.", "Các em nhỏ gọi Người là \"Bác Hồ\"."],
    ], ["Whom did Hồ Chí Minh love very much?", ["children", "cars", "money"]],
       ["When did he read the Declaration of Independence?", ["2 September 1945", "1 June 2000", "30 April 1975"]],
       "Bác Hồ viết \"Năm điều Bác Hồ dạy\" dành riêng cho thiếu niên, nhi đồng."],
  ],
  geography: [
    ["p-vn", "🗺️", "Việt Nam is S-shaped", "Việt Nam hình chữ S", [
      ["Việt Nam looks like the letter S.", "Việt Nam trông giống chữ S."],
      ["It has a long coast next to the sea.", "Nước ta có bờ biển dài."],
      ["Hà Nội is the capital city.", "Hà Nội là thủ đô."],
    ], ["What letter does Việt Nam look like?", ["S", "O", "T"]],
       ["What is the capital of Việt Nam?", ["Hà Nội", "Huế", "Cần Thơ"]],
       "Bờ biển Việt Nam dài hơn 3.200 km."],
    ["p-continents", "🌍", "Seven continents", "Bảy châu lục", [
      ["There are seven continents on Earth.", "Trái Đất có bảy châu lục."],
      ["Asia is the biggest one.", "Châu Á là lớn nhất."],
      ["Antarctica is the coldest one.", "Châu Nam Cực là lạnh nhất."],
    ], ["Which continent is the biggest?", ["Asia", "Europe", "Antarctica"]],
       ["Which continent is the coldest?", ["Antarctica", "Africa", "Asia"]],
       "Việt Nam nằm ở châu Á, khu vực Đông Nam Á."],
    ["p-oceans", "🌊", "Big oceans", "Các đại dương", [
      ["Most of the Earth is covered by water.", "Phần lớn Trái Đất được nước bao phủ."],
      ["The Pacific Ocean is the biggest ocean.", "Thái Bình Dương là đại dương lớn nhất."],
      ["Whales and dolphins live in the ocean.", "Cá voi và cá heo sống ở đại dương."],
    ], ["Which ocean is the biggest?", ["the Pacific Ocean", "the Indian Ocean", "the Arctic Ocean"]],
       ["Who lives in the ocean?", ["whales and dolphins", "lions", "camels"]],
       "Biển Đông của Việt Nam là một phần của Thái Bình Dương."],
    ["p-mekong", "🛶", "The Mekong Delta", "Miền Tây sông nước", [
      ["The Mekong River has nine mouths in Việt Nam.", "Sông Mê Kông đổ ra biển bằng chín cửa ở Việt Nam."],
      ["People travel by boat to floating markets.", "Người dân đi thuyền tới chợ nổi."],
      ["There are many fruit trees there.", "Ở đó có rất nhiều cây ăn trái."],
    ], ["How do people go to floating markets?", ["by boat", "by plane", "by train"]],
       ["What are there many of in the Mekong Delta?", ["fruit trees", "snowmen", "deserts"]],
       "Vì có chín cửa sông nên người ta gọi sông Mê Kông ở Việt Nam là sông Cửu Long (chín con rồng)."],
    ["p-desert", "🏜️", "Deserts", "Sa mạc", [
      ["A desert is a very dry place.", "Sa mạc là nơi rất khô."],
      ["It does not rain much there.", "Ở đó rất ít mưa."],
      ["Camels can live in the desert.", "Lạc đà có thể sống ở sa mạc."],
    ], ["What is a desert like?", ["very dry", "very wet", "full of snow"]],
       ["Which animal can live in the desert?", ["the camel", "the penguin", "the dolphin"]],
       "Có cả sa mạc lạnh: châu Nam Cực được coi là sa mạc lớn nhất thế giới vì rất ít mưa tuyết."],
    ["p-seasons", "🍂", "Four seasons", "Bốn mùa", [
      ["In the north of Việt Nam, there are four seasons.", "Ở miền Bắc Việt Nam có bốn mùa."],
      ["They are spring, summer, autumn and winter.", "Đó là xuân, hạ, thu, đông."],
      ["In the south, there is a dry season and a rainy season.", "Ở miền Nam có mùa khô và mùa mưa."],
    ], ["How many seasons are there in the north?", ["four", "two", "six"]],
       ["What seasons does the south have?", ["dry and rainy", "only winter", "only spring"]],
       "Khi miền Bắc Việt Nam là mùa đông thì nước Úc đang là mùa hè!"],
    ["p-mountain", "🏔️", "Mountains", "Núi non", [
      ["Fansipan is the highest mountain in Việt Nam.", "Fansipan là ngọn núi cao nhất Việt Nam."],
      ["It is in Lào Cai.", "Núi nằm ở Lào Cai."],
      ["It is cold at the top, even in summer.", "Trên đỉnh trời lạnh, kể cả vào mùa hè."],
    ], ["What is the highest mountain in Việt Nam?", ["Fansipan", "Everest", "Bà Đen"]],
       ["What is it like at the top?", ["cold", "very hot", "under the sea"]],
       "Càng lên cao trời càng lạnh — trung bình cứ lên 100 m nhiệt độ giảm khoảng 0,6°C."],
    ["p-map", "🧭", "Reading a map", "Đọc bản đồ", [
      ["A map shows places from above.", "Bản đồ cho thấy các nơi như nhìn từ trên cao."],
      ["North is usually at the top of the map.", "Hướng bắc thường ở phía trên bản đồ."],
      ["Blue on a map often means water.", "Màu xanh dương trên bản đồ thường là nước."],
    ], ["Where is north on most maps?", ["at the top", "at the bottom", "in the middle"]],
       ["What does blue often mean on a map?", ["water", "mountains", "roads"]],
       "Bốn hướng chính là bắc (north), nam (south), đông (east), tây (west)."],
  ],
  life: [
    ["p-sorry", "🤝", "Saying sorry", "Xin lỗi đúng cách", [
      ["Everyone makes mistakes.", "Ai cũng có lúc mắc lỗi."],
      ["Look at the person and say 'I'm sorry'.", "Hãy nhìn người đó và nói \"Tớ xin lỗi\"."],
      ["Then try to fix it.", "Sau đó cố gắng sửa lỗi."],
    ], ["What should you say after a mistake?", ["I'm sorry", "Go away", "It's your fault"]],
       ["What should you do after saying sorry?", ["try to fix it", "laugh", "run away"]],
       "Lời xin lỗi chân thành gồm 3 phần: nhận lỗi, nói lời xin lỗi và sửa lỗi."],
    ["p-road", "🚦", "Crossing the road", "An toàn qua đường", [
      ["Hold a grown-up's hand when you cross the road.", "Nắm tay người lớn khi qua đường."],
      ["Look left, look right, then look left again.", "Nhìn trái, nhìn phải, rồi nhìn trái lần nữa."],
      ["Red means stop and green means go.", "Đèn đỏ là dừng, đèn xanh là đi."],
    ], ["What does a red light mean?", ["stop", "go fast", "dance"]],
       ["Whose hand should you hold?", ["a grown-up's hand", "nobody's", "a stranger's"]],
       "Khi ngồi xe máy, em luôn phải đội mũ bảo hiểm và cài quai cẩn thận."],
    ["p-promise", "🤙", "Keeping promises", "Giữ lời hứa", [
      ["A promise is when you say you will do something.", "Lời hứa là khi em nói mình sẽ làm việc gì đó."],
      ["Good friends keep their promises.", "Bạn tốt luôn giữ lời hứa."],
      ["Only promise what you can do.", "Chỉ hứa những điều em làm được."],
    ], ["What do good friends do?", ["keep their promises", "forget promises", "never talk"]],
       ["What should you promise?", ["only what you can do", "everything", "nothing at all"]],
       "Câu chuyện \"Giữ lời hứa\" kể Bác Hồ đã quay lại tặng chiếc vòng bạc cho em bé đúng như lời Bác hứa."],
    ["p-online", "💻", "Safe online", "An toàn trên mạng", [
      ["Never tell strangers your address online.", "Không bao giờ nói địa chỉ nhà cho người lạ trên mạng."],
      ["Do not click on strange links.", "Không bấm vào đường link lạ."],
      ["If something online makes you upset, tell a grown-up.", "Nếu thấy điều gì trên mạng làm em sợ, hãy kể với người lớn."],
    ], ["What should you never tell strangers online?", ["your address", "your favourite colour", "the weather"]],
       ["What should you do if something online upsets you?", ["tell a grown-up", "keep it secret", "click more"]],
       "Mật khẩu cũng như bàn chải đánh răng: không cho ai mượn!"],
    ["p-hands", "🧼", "Washing hands", "Rửa tay đúng cách", [
      ["Wash your hands with soap and water.", "Rửa tay bằng xà phòng và nước."],
      ["Wash for about twenty seconds.", "Rửa trong khoảng hai mươi giây."],
      ["Always wash before eating and after the toilet.", "Luôn rửa tay trước khi ăn và sau khi đi vệ sinh."],
    ], ["How long should you wash your hands?", ["about twenty seconds", "one second", "one hour"]],
       ["When should you wash your hands?", ["before eating", "only on Sunday", "never"]],
       "Hát hai lần bài \"Happy Birthday\" là vừa đủ 20 giây rửa tay."],
    ["p-angry", "😤", "When you feel angry", "Khi em tức giận", [
      ["Everyone feels angry sometimes.", "Ai cũng có lúc tức giận."],
      ["Take three deep breaths and count to ten.", "Hít thở sâu ba lần và đếm đến mười."],
      ["Then use words, not hands.", "Sau đó dùng lời nói, không dùng tay chân."],
    ], ["What can you do when you feel angry?", ["take deep breaths", "hit someone", "break toys"]],
       ["What should you use, words or hands?", ["words", "hands", "feet"]],
       "Cảm xúc nào cũng bình thường — điều quan trọng là cách mình thể hiện nó."],
    ["p-polite", "🙇", "Polite words", "Những lời lễ phép", [
      ["'Please' and 'thank you' are magic words.", "\"Làm ơn\" và \"cảm ơn\" là những từ kỳ diệu."],
      ["We greet older people first.", "Chúng ta chào người lớn trước."],
      ["Polite words make everyone happy.", "Lời lễ phép làm mọi người vui."],
    ], ["What are 'magic words'?", ["please and thank you", "go and stop", "yes and no"]],
       ["Whom do we greet first?", ["older people", "nobody", "only pets"]],
       "Người Việt có câu: \"Lời nói chẳng mất tiền mua, lựa lời mà nói cho vừa lòng nhau\"."],
    ["p-time", "⏰", "Using your time", "Sắp xếp thời gian", [
      ["Make a plan for your day.", "Hãy lập kế hoạch cho một ngày."],
      ["Do your homework first, then play.", "Làm bài tập trước, rồi chơi sau."],
      ["Do not look at screens for too long.", "Đừng nhìn màn hình quá lâu."],
    ], ["What should you do first?", ["homework", "games", "sleep"]],
       ["What should you not do for too long?", ["look at screens", "drink water", "read books"]],
       "Cứ 20 phút nhìn màn hình, hãy nhìn ra xa 6 mét trong 20 giây để mắt được nghỉ."],
  ],
  arts: [
    ["p-colours", "🎨", "Mixing colours", "Pha màu", [
      ["Red, yellow and blue are primary colours.", "Đỏ, vàng và xanh dương là các màu cơ bản."],
      ["Yellow and blue make green.", "Vàng pha xanh dương thành xanh lá."],
      ["Red and yellow make orange.", "Đỏ pha vàng thành màu cam."],
    ], ["What do yellow and blue make?", ["green", "pink", "black"]],
       ["What do red and yellow make?", ["orange", "purple", "grey"]],
       "Đỏ pha xanh dương sẽ được màu tím."],
    ["p-dongho", "🐓", "Đông Hồ paintings", "Tranh Đông Hồ", [
      ["Đông Hồ paintings come from a village in Bắc Ninh.", "Tranh Đông Hồ đến từ một làng ở Bắc Ninh."],
      ["Artists print them on special paper.", "Nghệ nhân in tranh trên loại giấy đặc biệt."],
      ["Many pictures show pigs, chickens and children.", "Nhiều bức vẽ lợn, gà và em bé."],
    ], ["Where do Đông Hồ paintings come from?", ["a village in Bắc Ninh", "Paris", "the moon"]],
       ["What do many pictures show?", ["pigs, chickens and children", "cars and planes", "robots"]],
       "Giấy làm tranh Đông Hồ gọi là giấy điệp, quét bột vỏ sò nên lấp lánh."],
    ["p-music", "🎵", "Making music", "Âm nhạc", [
      ["We can make music with our voice.", "Chúng ta có thể làm ra âm nhạc bằng giọng hát."],
      ["We can also play the piano, the guitar or the drums.", "Ta cũng có thể chơi đàn piano, đàn ghi-ta hay trống."],
      ["Singing together makes us happy.", "Cùng nhau hát làm chúng ta vui."],
    ], ["What can we make music with?", ["our voice", "our shoes only", "a pillow only"]],
       ["Which is a musical instrument?", ["the guitar", "the spoon", "the chair"]],
       "Đàn bầu của Việt Nam chỉ có một dây mà vẫn chơi được cả bản nhạc."],
    ["p-olympic", "🏅", "The Olympic Games", "Thế vận hội Olympic", [
      ["The Olympic Games happen every four years.", "Thế vận hội diễn ra bốn năm một lần."],
      ["Athletes come from many countries.", "Vận động viên đến từ nhiều quốc gia."],
      ["The Olympic flag has five rings.", "Lá cờ Olympic có năm vòng tròn."],
    ], ["How often are the Olympic Games?", ["every four years", "every week", "every hundred years"]],
       ["How many rings are on the flag?", ["five", "three", "seven"]],
       "Năm 2016, xạ thủ Hoàng Xuân Vinh giành tấm huy chương vàng Olympic đầu tiên cho Việt Nam."],
    ["p-football", "⚽", "Football", "Bóng đá", [
      ["Football is the most popular sport in the world.", "Bóng đá là môn thể thao phổ biến nhất thế giới."],
      ["Each team has eleven players.", "Mỗi đội có mười một cầu thủ."],
      ["Only the goalkeeper can touch the ball with hands.", "Chỉ thủ môn được chạm bóng bằng tay."],
    ], ["How many players are in a football team?", ["eleven", "five", "twenty"]],
       ["Who can touch the ball with hands?", ["the goalkeeper", "everyone", "nobody"]],
       "Thủ môn chỉ được dùng tay trong khu vực cấm địa của đội mình."],
    ["p-puppets", "🎎", "Water puppets", "Múa rối nước", [
      ["Water puppetry is an old art from northern Việt Nam.", "Múa rối nước là nghệ thuật cổ của miền Bắc Việt Nam."],
      ["The puppets dance on water.", "Những con rối nhảy múa trên mặt nước."],
      ["The puppeteers stand behind a curtain in the water.", "Nghệ nhân đứng sau tấm mành, dưới nước."],
    ], ["Where do the puppets dance?", ["on water", "in the sky", "on the road"]],
       ["Where do the puppeteers stand?", ["behind a curtain in the water", "on the roof", "in a car"]],
       "Chú Tễu là nhân vật rối nước vui tính, nổi tiếng nhất."],
    ["p-swim", "🏊", "Learning to swim", "Học bơi", [
      ["Swimming is a good sport and an important skill.", "Bơi là môn thể thao tốt và là kỹ năng quan trọng."],
      ["Always swim with a grown-up nearby.", "Luôn bơi khi có người lớn ở gần."],
      ["Warm up before you jump in.", "Khởi động trước khi xuống nước."],
    ], ["Who should be near when you swim?", ["a grown-up", "nobody", "a cat"]],
       ["What should you do before swimming?", ["warm up", "eat a lot", "sleep"]],
       "Biết bơi giúp em tự bảo vệ mình — đây là kỹ năng sống ai cũng nên học."],
    ["p-dance", "💃", "Dancing", "Nhảy múa", [
      ["People dance in every country.", "Ở nước nào người ta cũng nhảy múa."],
      ["Dancing makes our body strong and happy.", "Nhảy múa làm cơ thể khoẻ và vui."],
      ["In Việt Nam, the lion dance is popular at Mid-Autumn.", "Ở Việt Nam, múa lân rất phổ biến dịp Trung thu."],
    ], ["What does dancing make our body?", ["strong and happy", "tired forever", "smaller"]],
       ["When is the lion dance popular in Việt Nam?", ["at Mid-Autumn", "in the swimming pool", "at midnight only"]],
       "Múa lân cần sự phối hợp nhịp nhàng giữa người múa đầu lân và người đánh trống."],
  ],
};

/* =========================== LỚP 6–9 =========================== */
const SECONDARY: Record<ExploreTheme, Row[]> = {
  science: [
    ["s-photo", "🌱", "Photosynthesis", "Quang hợp", [
      ["Green plants make their own food through photosynthesis.", "Cây xanh tự tạo thức ăn nhờ quá trình quang hợp."],
      ["They take in carbon dioxide from the air and water from the soil.", "Cây lấy khí các-bô-níc từ không khí và nước từ đất."],
      ["Chlorophyll in the leaves uses sunlight to turn these into sugar.", "Chất diệp lục trong lá dùng ánh sáng biến chúng thành đường."],
      ["At the same time, plants release oxygen.", "Đồng thời, cây thải ra khí ô-xi."],
      ["That is why forests are called the lungs of the Earth.", "Vì vậy rừng được gọi là lá phổi của Trái Đất."],
    ], ["What do plants release during photosynthesis?", ["oxygen", "carbon dioxide", "salt"]],
       ["What makes leaves green and uses sunlight?", ["chlorophyll", "calcium", "plastic"]],
       "Rừng Amazon tạo ra một phần lớn ô-xi trên cạn, nhưng phần lớn ô-xi của Trái Đất thực ra đến từ tảo dưới biển."],
    ["s-volcano", "🌋", "Volcanoes", "Núi lửa", [
      ["Deep under the ground, rock is so hot that it melts.", "Sâu dưới lòng đất, đá nóng đến mức tan chảy."],
      ["This melted rock is called magma.", "Đá nóng chảy này gọi là mắc-ma."],
      ["When magma comes out of a volcano, we call it lava.", "Khi trào ra khỏi núi lửa, nó được gọi là dung nham."],
      ["Volcanic soil is very rich, so farmers often grow crops near volcanoes.", "Đất núi lửa rất màu mỡ nên nông dân hay trồng trọt gần núi lửa."],
      ["The Central Highlands of Việt Nam have red basalt soil from old volcanoes.", "Tây Nguyên có đất đỏ ba-dan hình thành từ núi lửa cổ."],
    ], ["What is magma called when it comes out of a volcano?", ["lava", "ice", "sand"]],
       ["Why do farmers grow crops near volcanoes?", ["the soil is very rich", "it is always snowy", "there is no water"]],
       "Đất đỏ ba-dan giúp Tây Nguyên trở thành vùng trồng cà phê nổi tiếng."],
    ["s-germs", "🦠", "Germs and vaccines", "Vi khuẩn và vắc-xin", [
      ["Germs are tiny living things that can make us ill.", "Mầm bệnh là những sinh vật tí hon có thể làm ta ốm."],
      ["Some are bacteria and some are viruses.", "Có loại là vi khuẩn, có loại là vi-rút."],
      ["Our immune system fights them like an army.", "Hệ miễn dịch chống lại chúng như một đội quân."],
      ["A vaccine teaches the immune system to recognise a germ early.", "Vắc-xin dạy hệ miễn dịch nhận ra mầm bệnh từ sớm."],
      ["Edward Jenner made the first vaccine in 1796.", "Edward Jenner làm ra vắc-xin đầu tiên năm 1796."],
    ], ["What does a vaccine teach the immune system?", ["to recognise a germ early", "to sleep more", "to make sugar"]],
       ["Who made the first vaccine?", ["Edward Jenner", "Isaac Newton", "Thomas Edison"]],
       "Kháng sinh chỉ diệt vi khuẩn, không có tác dụng với vi-rút như cảm cúm."],
    ["s-light", "💡", "The speed of light", "Tốc độ ánh sáng", [
      ["Light is the fastest thing in the universe.", "Ánh sáng là thứ nhanh nhất trong vũ trụ."],
      ["It travels about 300,000 kilometres every second.", "Nó đi khoảng 300.000 km mỗi giây."],
      ["In one second, light could go around the Earth about seven times.", "Trong một giây, ánh sáng có thể đi vòng quanh Trái Đất khoảng bảy lần."],
      ["Sound is much slower, so we see lightning before we hear thunder.", "Âm thanh chậm hơn nhiều nên ta thấy chớp trước khi nghe sấm."],
      ["Counting the seconds between them tells you how far the storm is.", "Đếm số giây giữa chớp và sấm cho biết cơn bão cách bao xa."],
    ], ["Why do we see lightning before we hear thunder?", ["light is faster than sound", "thunder is quiet", "our ears are slow"]],
       ["How far does light travel in one second?", ["about 300,000 km", "about 300 km", "about 3 km"]],
       "Cứ khoảng 3 giây giữa chớp và sấm tương ứng cơn dông cách em chừng 1 km."],
    ["s-recycle", "♻️", "Plastic and recycling", "Nhựa và tái chế", [
      ["A plastic bottle can take hundreds of years to break down.", "Một chai nhựa có thể mất hàng trăm năm mới phân huỷ."],
      ["Much plastic ends up in rivers and oceans.", "Nhiều rác nhựa trôi ra sông và biển."],
      ["Sea turtles sometimes eat plastic bags because they look like jellyfish.", "Rùa biển đôi khi ăn túi nhựa vì tưởng là sứa."],
      ["We can reduce, reuse and recycle.", "Chúng ta có thể giảm thiểu, tái sử dụng và tái chế."],
      ["Reducing is the best because it stops waste from the start.", "Giảm thiểu là tốt nhất vì ngăn rác ngay từ đầu."],
    ], ["Why do sea turtles eat plastic bags?", ["they look like jellyfish", "they taste sweet", "they are warm"]],
       ["Which of the three Rs is the best?", ["reduce", "recycle", "repeat"]],
       "Bộ 3R: Reduce (giảm), Reuse (dùng lại), Recycle (tái chế)."],
    ["s-heart", "❤️", "The human heart", "Trái tim con người", [
      ["Your heart is a muscle about the size of your fist.", "Trái tim là một khối cơ to cỡ nắm tay em."],
      ["It pumps blood around your body all day and night.", "Nó bơm máu đi khắp cơ thể suốt ngày đêm."],
      ["Blood carries oxygen and food to every cell.", "Máu mang ô-xi và chất dinh dưỡng tới từng tế bào."],
      ["A child's heart beats about 80 to 100 times a minute.", "Tim trẻ em đập khoảng 80–100 lần mỗi phút."],
      ["Exercise makes the heart stronger.", "Tập thể dục làm tim khoẻ hơn."],
    ], ["How big is your heart?", ["about the size of your fist", "as big as your head", "as small as a rice grain"]],
       ["What does blood carry to the cells?", ["oxygen and food", "only water", "air bubbles"]],
       "Trong cả cuộc đời, tim một người đập khoảng 2,5 tỉ lần."],
    ["s-energy", "☀️", "Renewable energy", "Năng lượng tái tạo", [
      ["Coal and oil will run out one day and they pollute the air.", "Than và dầu sẽ có ngày cạn kiệt và chúng gây ô nhiễm không khí."],
      ["Renewable energy comes from sources that do not run out.", "Năng lượng tái tạo đến từ những nguồn không cạn."],
      ["Solar panels turn sunlight into electricity.", "Tấm pin mặt trời biến ánh nắng thành điện."],
      ["Wind turbines use moving air to make power.", "Tua-bin gió dùng gió để tạo ra điện."],
      ["Ninh Thuận has many solar and wind farms because it is sunny and windy.", "Ninh Thuận có nhiều trang trại điện mặt trời và điện gió vì nắng và gió nhiều."],
    ], ["What do solar panels turn sunlight into?", ["electricity", "water", "coal"]],
       ["Why does Ninh Thuận have many wind and solar farms?", ["it is sunny and windy", "it has much snow", "it is underground"]],
       "Thuỷ điện Hoà Bình trên sông Đà từng là nhà máy thuỷ điện lớn nhất Đông Nam Á."],
    ["s-dna", "🧬", "DNA", "ADN", [
      ["Every living thing has DNA inside its cells.", "Mọi sinh vật đều có ADN trong tế bào."],
      ["DNA is like an instruction book for building a body.", "ADN giống như cuốn sách hướng dẫn xây dựng cơ thể."],
      ["It decides things like the colour of your eyes.", "Nó quyết định những điều như màu mắt của em."],
      ["You get half of your DNA from your mother and half from your father.", "Em nhận một nửa ADN từ mẹ và một nửa từ bố."],
      ["That is why children often look like their parents.", "Vì thế con cái thường giống bố mẹ."],
    ], ["What is DNA like?", ["an instruction book", "a football", "a cloud"]],
       ["Where do you get your DNA from?", ["half from each parent", "only from your teacher", "from food"]],
       "ADN có hình dạng xoắn kép, giống một chiếc thang xoắn."],
  ],
  history: [
    ["s-bachdang", "🌊", "The Bạch Đằng victories", "Chiến thắng Bạch Đằng", [
      ["The Bạch Đằng River saw three famous victories.", "Sông Bạch Đằng chứng kiến ba chiến thắng lừng lẫy."],
      ["In 938, Ngô Quyền planted wooden stakes in the riverbed.", "Năm 938, Ngô Quyền cho cắm cọc gỗ dưới lòng sông."],
      ["When the tide went down, the enemy ships got stuck on the stakes.", "Khi thuỷ triều rút, thuyền giặc mắc cạn vào cọc."],
      ["Lê Hoàn and Trần Hưng Đạo later used the same clever idea.", "Sau này Lê Hoàn và Trần Hưng Đạo cũng dùng mưu kế tài tình đó."],
      ["These battles show how our ancestors used nature to win.", "Những trận đánh cho thấy cha ông đã biết dựa vào thiên nhiên để chiến thắng."],
    ], ["What did Ngô Quyền plant in the riverbed?", ["wooden stakes", "rice", "trees"]],
       ["What happened when the tide went down?", ["enemy ships got stuck", "the river froze", "it started to snow"]],
       "Chiến thắng năm 938 mở ra thời kỳ độc lập lâu dài cho dân tộc."],
    ["s-silk", "🐫", "The Silk Road", "Con đường tơ lụa", [
      ["The Silk Road was a group of trade routes between Asia and Europe.", "Con đường tơ lụa là mạng lưới đường buôn bán giữa châu Á và châu Âu."],
      ["Traders carried silk, tea and spices on camels.", "Thương nhân chở lụa, trà và gia vị trên lưng lạc đà."],
      ["They also carried new ideas, religions and inventions.", "Họ còn mang theo những ý tưởng, tôn giáo và phát minh mới."],
      ["Paper and the compass travelled west along these routes.", "Giấy và la bàn theo những con đường này truyền sang phương Tây."],
      ["There was also a sea route, and Hội An was one of its ports.", "Còn có con đường tơ lụa trên biển, và Hội An là một thương cảng."],
    ], ["What did traders carry besides goods?", ["new ideas and inventions", "snow", "computers"]],
       ["Which Vietnamese town was a port on the sea route?", ["Hội An", "Sa Pa", "Đà Lạt"]],
       "Tơ lụa từng được người La Mã quý như vàng."],
    ["s-lythaito", "🏯", "Moving the capital", "Chiếu dời đô", [
      ["In 1010, King Lý Thái Tổ wrote the Edict on Moving the Capital.", "Năm 1010, vua Lý Thái Tổ viết Chiếu dời đô."],
      ["He moved the capital from Hoa Lư to Đại La.", "Ông dời kinh đô từ Hoa Lư ra Đại La."],
      ["Hoa Lư was safe among mountains, but too small to grow.", "Hoa Lư an toàn giữa núi non nhưng quá chật hẹp."],
      ["Đại La was flat, by a big river, and easy to reach.", "Đại La bằng phẳng, bên sông lớn, đi lại thuận tiện."],
      ["Legend says he saw a golden dragon flying up, so he named it Thăng Long.", "Tương truyền ông thấy rồng vàng bay lên nên đặt tên là Thăng Long."],
    ], ["Where did Lý Thái Tổ move the capital from?", ["Hoa Lư", "Huế", "Sài Gòn"]],
       ["What does 'Thăng Long' refer to?", ["a dragon flying up", "a long river", "a big mountain"]],
       "Năm 2010, Hà Nội kỷ niệm 1.000 năm Thăng Long."],
    ["s-printing", "🖨️", "The printing revolution", "Cuộc cách mạng in ấn", [
      ["Before printing, books were copied by hand.", "Trước khi có máy in, sách được chép tay."],
      ["One book could take months to copy, so books were very expensive.", "Chép một cuốn sách có thể mất vài tháng nên sách rất đắt."],
      ["Around 1440, Gutenberg used movable metal letters to print.", "Khoảng năm 1440, Gutenberg dùng chữ rời bằng kim loại để in."],
      ["Suddenly, many people could own books and learn to read.", "Bỗng chốc nhiều người có thể sở hữu sách và học đọc."],
      ["Knowledge spread faster than ever before.", "Tri thức lan toả nhanh hơn bao giờ hết."],
    ], ["How were books made before printing?", ["copied by hand", "printed by computers", "bought online"]],
       ["What did Gutenberg use?", ["movable metal letters", "a camera", "a typewriter"]],
       "Người Trung Hoa đã dùng chữ rời bằng đất nung từ thế kỷ 11, trước Gutenberg khoảng 400 năm."],
    ["s-quangtrung", "🐎", "Quang Trung's lightning march", "Cuộc hành quân thần tốc", [
      ["In late 1788, the Qing army occupied Thăng Long.", "Cuối năm 1788, quân Thanh chiếm Thăng Long."],
      ["Nguyễn Huệ became Emperor Quang Trung and led his army north.", "Nguyễn Huệ lên ngôi Hoàng đế Quang Trung và kéo quân ra Bắc."],
      ["His soldiers marched very fast, taking turns to rest in hammocks.", "Quân lính hành quân rất nhanh, thay phiên nằm võng nghỉ."],
      ["They attacked during Tết, when the enemy did not expect it.", "Họ tấn công vào dịp Tết, lúc giặc không ngờ tới."],
      ["By the fifth day of Tết in 1789, Thăng Long was free.", "Đến mùng 5 Tết năm 1789, Thăng Long được giải phóng."],
    ], ["When did Quang Trung attack?", ["during Tết", "in summer", "at the end of the war"]],
       ["How did the soldiers rest while marching?", ["in hammocks, taking turns", "in hotels", "they never rested"]],
       "Hằng năm, lễ hội Gò Đống Đa ở Hà Nội được tổ chức vào mùng 5 Tết."],
    ["s-industrial", "🏭", "The Industrial Revolution", "Cách mạng công nghiệp", [
      ["The Industrial Revolution began in Britain in the 18th century.", "Cách mạng công nghiệp bắt đầu ở Anh vào thế kỷ 18."],
      ["Machines started to do work that people used to do by hand.", "Máy móc bắt đầu làm những việc trước đây con người làm bằng tay."],
      ["James Watt improved the steam engine.", "James Watt cải tiến máy hơi nước."],
      ["Factories, trains and big cities grew quickly.", "Nhà máy, tàu hoả và các thành phố lớn mọc lên nhanh chóng."],
      ["But there was also more pollution and hard work for children.", "Nhưng cũng có nhiều ô nhiễm hơn và trẻ em phải làm việc vất vả."],
    ], ["Where did the Industrial Revolution begin?", ["Britain", "Japan", "Brazil"]],
       ["Who improved the steam engine?", ["James Watt", "Marie Curie", "Ngô Quyền"]],
       "Đơn vị công suất \"oát\" (watt) được đặt theo tên James Watt."],
    ["s-dienbien", "🏔️", "Điện Biên Phủ", "Chiến thắng Điện Biên Phủ", [
      ["In 1954, the battle of Điện Biên Phủ took place in a valley in the northwest.", "Năm 1954, trận Điện Biên Phủ diễn ra trong một thung lũng ở Tây Bắc."],
      ["Vietnamese soldiers pulled heavy cannons up steep mountains by hand.", "Bộ đội ta kéo pháo nặng lên núi cao dốc đứng bằng tay."],
      ["After 56 days and nights, the battle ended in victory on 7 May.", "Sau 56 ngày đêm, trận đánh kết thúc thắng lợi ngày 7 tháng 5."],
      ["General Võ Nguyên Giáp commanded the campaign.", "Đại tướng Võ Nguyên Giáp chỉ huy chiến dịch."],
      ["The victory was known as 'resounding across five continents'.", "Chiến thắng được gọi là \"lừng lẫy năm châu, chấn động địa cầu\"."],
    ], ["Who commanded the Điện Biên Phủ campaign?", ["General Võ Nguyên Giáp", "Lê Lợi", "Trần Hưng Đạo"]],
       ["How long did the battle last?", ["56 days and nights", "one hour", "ten years"]],
       "Anh hùng Tô Vĩnh Diện đã lấy thân mình chèn pháo để khẩu pháo không lao xuống vực."],
    ["s-moon", "🌕", "Landing on the Moon", "Đặt chân lên Mặt Trăng", [
      ["On 20 July 1969, Apollo 11 landed on the Moon.", "Ngày 20 tháng 7 năm 1969, tàu Apollo 11 đáp xuống Mặt Trăng."],
      ["Neil Armstrong was the first person to step onto its surface.", "Neil Armstrong là người đầu tiên bước lên bề mặt Mặt Trăng."],
      ["He said it was 'one small step for man, one giant leap for mankind'.", "Ông nói đó là \"một bước nhỏ của một người, một bước nhảy vọt của nhân loại\"."],
      ["Hundreds of millions of people watched it on television.", "Hàng trăm triệu người xem trực tiếp trên truyền hình."],
      ["Because there is no wind on the Moon, their footprints are still there.", "Vì Mặt Trăng không có gió nên dấu chân của họ vẫn còn đó."],
    ], ["Why are the footprints still on the Moon?", ["there is no wind", "they are made of stone", "someone guards them"]],
       ["Who first stepped on the Moon?", ["Neil Armstrong", "Yuri Gagarin", "Phạm Tuân"]],
       "Đến nay chỉ có 12 người từng đi bộ trên Mặt Trăng."],
  ],
  geography: [
    ["s-timezones", "🕐", "Time zones", "Múi giờ", [
      ["The Earth turns once every 24 hours.", "Trái Đất tự quay một vòng mỗi 24 giờ."],
      ["So it is day on one side and night on the other.", "Vì vậy một phía là ngày, phía kia là đêm."],
      ["The world is divided into 24 time zones.", "Thế giới được chia thành 24 múi giờ."],
      ["Việt Nam uses UTC+7, so we are seven hours ahead of London in winter.", "Việt Nam dùng múi giờ UTC+7 nên mùa đông ta đi trước London 7 tiếng."],
      ["When you eat lunch in Hà Nội, children in New York may be asleep.", "Khi em ăn trưa ở Hà Nội, các bạn ở New York có thể đang ngủ."],
    ], ["How many time zones are there?", ["24", "7", "12"]],
       ["Which time zone does Việt Nam use?", ["UTC+7", "UTC+1", "UTC−5"]],
       "Trung Quốc rộng gần bằng 5 múi giờ nhưng cả nước chỉ dùng một giờ."],
    ["s-monsoon", "🌧️", "The monsoon", "Gió mùa", [
      ["A monsoon is a wind that changes direction with the seasons.", "Gió mùa là loại gió đổi hướng theo mùa."],
      ["In winter, the north-east monsoon brings cold, dry air to northern Việt Nam.", "Mùa đông, gió mùa đông bắc mang không khí lạnh, khô tới miền Bắc."],
      ["In summer, the south-west monsoon brings warm, wet air from the sea.", "Mùa hạ, gió mùa tây nam mang hơi ấm ẩm từ biển vào."],
      ["This is why we have a rainy season.", "Vì thế nước ta có mùa mưa."],
      ["Farmers plan their crops around the monsoon.", "Nông dân sắp xếp mùa vụ theo gió mùa."],
    ], ["What does the north-east monsoon bring in winter?", ["cold, dry air", "hot sand", "snowstorms every day"]],
       ["Why do we have a rainy season?", ["the south-west monsoon brings wet air", "the sun goes away", "the moon is full"]],
       "Hiện tượng \"nồm\" ẩm ướt ở miền Bắc thường xuất hiện cuối xuân khi gió ẩm từ biển thổi vào."],
    ["s-rivers", "🏞️", "Great rivers", "Những dòng sông lớn", [
      ["The Nile in Africa and the Amazon in South America are the longest rivers.", "Sông Nin ở châu Phi và sông Amazon ở Nam Mỹ là những sông dài nhất."],
      ["The Amazon carries more water than any other river.", "Sông Amazon chở nhiều nước hơn bất kỳ con sông nào."],
      ["Ancient Egypt grew up along the Nile.", "Nền văn minh Ai Cập cổ đại hình thành dọc sông Nin."],
      ["In Việt Nam, the Red River and the Mekong built two large deltas.", "Ở Việt Nam, sông Hồng và sông Mê Kông bồi đắp nên hai đồng bằng lớn."],
      ["Rivers bring water, fertile soil and transport.", "Sông mang lại nước, đất phù sa và đường giao thông."],
    ], ["Which river carries the most water?", ["the Amazon", "the Nile", "the Red River"]],
       ["Which two Vietnamese rivers built large deltas?", ["the Red River and the Mekong", "the Thames and the Seine", "the Nile and the Amazon"]],
       "Sông Hồng có màu đỏ nâu vì chở nhiều phù sa."],
    ["s-climate", "🌡️", "Climate change", "Biến đổi khí hậu", [
      ["Burning coal, oil and gas releases carbon dioxide.", "Đốt than, dầu và khí thải ra khí các-bô-níc."],
      ["This gas traps heat, like a blanket around the Earth.", "Khí này giữ nhiệt như tấm chăn trùm quanh Trái Đất."],
      ["As the Earth warms, ice melts and sea levels rise.", "Khi Trái Đất nóng lên, băng tan và mực nước biển dâng."],
      ["The Mekong Delta is low, so it is at risk from rising seas and salty water.", "Đồng bằng sông Cửu Long thấp nên dễ bị ảnh hưởng bởi nước biển dâng và xâm nhập mặn."],
      ["Planting trees and saving energy can help.", "Trồng cây và tiết kiệm năng lượng có thể giúp ích."],
    ], ["What does carbon dioxide do?", ["traps heat", "makes ice", "cleans the sea"]],
       ["Why is the Mekong Delta at risk?", ["it is low land", "it is very high", "it has no rivers"]],
       "Rừng ngập mặn ven biển giúp chắn sóng và giữ đất trước nước biển dâng."],
    ["s-asean", "🤝", "ASEAN", "ASEAN – Hiệp hội các quốc gia Đông Nam Á", [
      ["ASEAN is a group of countries in Southeast Asia.", "ASEAN là tổ chức của các nước Đông Nam Á."],
      ["It was founded in 1967.", "Tổ chức được thành lập năm 1967."],
      ["Việt Nam joined ASEAN in 1995.", "Việt Nam gia nhập ASEAN năm 1995."],
      ["Member countries work together on trade, education and peace.", "Các nước thành viên hợp tác về thương mại, giáo dục và hoà bình."],
      ["Many students in the region use English to talk to each other.", "Nhiều học sinh trong khu vực dùng tiếng Anh để trò chuyện với nhau."],
    ], ["When did Việt Nam join ASEAN?", ["1995", "1967", "2010"]],
       ["What language do many ASEAN students use together?", ["English", "Latin", "Morse code"]],
       "Tiếng Anh là ngôn ngữ làm việc chính thức của ASEAN."],
    ["s-earthquake", "🌐", "Earthquakes", "Động đất", [
      ["The Earth's surface is made of huge pieces called tectonic plates.", "Bề mặt Trái Đất gồm những mảng khổng lồ gọi là mảng kiến tạo."],
      ["These plates move very slowly, a few centimetres a year.", "Các mảng di chuyển rất chậm, vài xăng-ti-mét mỗi năm."],
      ["When they suddenly slip, the ground shakes.", "Khi chúng trượt đột ngột, mặt đất rung chuyển."],
      ["Japan has many earthquakes because it sits where plates meet.", "Nhật Bản có nhiều động đất vì nằm ở nơi các mảng gặp nhau."],
      ["In an earthquake, 'drop, cover and hold on' under a strong table.", "Khi động đất, hãy \"cúi xuống, che đầu, bám chắc\" dưới gầm bàn vững."],
    ], ["Why does Japan have many earthquakes?", ["it sits where plates meet", "it is very cold", "it has many rivers"]],
       ["What should you do in an earthquake?", ["drop, cover and hold on", "run into the street", "use the lift"]],
       "Dãy Himalaya vẫn đang cao thêm mỗi năm vì hai mảng kiến tạo đang ép vào nhau."],
    ["s-truongson", "⛰️", "The Trường Sơn range", "Dãy Trường Sơn", [
      ["The Trường Sơn range runs for about 1,100 km along western Việt Nam.", "Dãy Trường Sơn trải dài khoảng 1.100 km dọc phía tây Việt Nam."],
      ["It forms a natural border with Laos.", "Nó tạo thành đường biên giới tự nhiên với Lào."],
      ["Its forests are home to rare animals like the saola.", "Rừng ở đây là nhà của những loài quý hiếm như sao la."],
      ["The mountains block winds, so the two sides have different weather.", "Núi chắn gió nên hai bên sườn có thời tiết khác nhau."],
      ["During the war, the famous Trường Sơn Road ran through these mountains.", "Trong chiến tranh, đường Trường Sơn nổi tiếng chạy qua dãy núi này."],
    ], ["Which country does the Trường Sơn range border?", ["Laos", "Japan", "India"]],
       ["Which rare animal lives in its forests?", ["the saola", "the polar bear", "the kangaroo"]],
       "Gió Lào khô nóng thổi vào miền Trung mùa hè chính là gió vượt qua dãy Trường Sơn."],
    ["s-cities", "🏙️", "Living in cities", "Cuộc sống đô thị", [
      ["Today, more than half of the world's people live in cities.", "Ngày nay, hơn một nửa dân số thế giới sống ở thành phố."],
      ["Cities offer jobs, schools and hospitals.", "Thành phố có việc làm, trường học và bệnh viện."],
      ["But they also have traffic jams and air pollution.", "Nhưng cũng có tắc đường và ô nhiễm không khí."],
      ["Smart cities use technology to manage traffic and energy.", "Thành phố thông minh dùng công nghệ để quản lý giao thông và năng lượng."],
      ["Parks and public transport make cities better places to live.", "Công viên và giao thông công cộng giúp thành phố đáng sống hơn."],
    ], ["How many people live in cities today?", ["more than half", "almost nobody", "exactly ten"]],
       ["What makes cities better places to live?", ["parks and public transport", "more traffic jams", "more smoke"]],
       "Tuyến tàu điện trên cao Cát Linh – Hà Đông ở Hà Nội vận hành từ năm 2021."],
  ],
  life: [
    ["s-bully", "🛡️", "Standing up to bullying", "Nói không với bắt nạt", [
      ["Bullying is when someone hurts another person again and again.", "Bắt nạt là khi ai đó làm tổn thương người khác nhiều lần."],
      ["It can be hitting, name-calling or leaving someone out.", "Có thể là đánh, đặt biệt danh xấu hay cố tình cho ai đó ra rìa."],
      ["Online bullying is also bullying.", "Bắt nạt trên mạng cũng là bắt nạt."],
      ["If you see it, don't join in — support the person and tell a teacher.", "Nếu thấy, đừng hùa theo — hãy ở bên bạn ấy và báo thầy cô."],
      ["Telling an adult is not 'snitching'; it is keeping people safe.", "Báo người lớn không phải \"mách lẻo\", đó là giữ an toàn cho mọi người."],
    ], ["What should you do if you see bullying?", ["support the person and tell a teacher", "join in", "film it and share"]],
       ["Is online bullying real bullying?", ["yes", "no", "only on weekends"]],
       "Người chứng kiến có sức mạnh lớn: phần lớn vụ bắt nạt dừng lại nhanh khi có bạn lên tiếng."],
    ["s-fake", "📰", "Spotting fake news", "Nhận biết tin giả", [
      ["Not everything online is true.", "Không phải điều gì trên mạng cũng đúng."],
      ["Fake news often uses shocking headlines to get clicks.", "Tin giả thường dùng tiêu đề giật gân để câu lượt xem."],
      ["Check who wrote it and when it was published.", "Kiểm tra ai viết và đăng khi nào."],
      ["Look for the same story on trusted news websites.", "Tìm xem các trang tin uy tín có đưa tin tương tự không."],
      ["Think before you share.", "Hãy suy nghĩ trước khi chia sẻ."],
    ], ["What do fake news stories often use?", ["shocking headlines", "boring titles", "no pictures"]],
       ["What should you do before sharing?", ["think and check", "share quickly", "add more drama"]],
       "Ảnh cũng có thể bị chỉnh sửa hoặc do AI tạo ra — đừng tin chỉ vì \"có ảnh\"."],
    ["s-money", "🐷", "Managing pocket money", "Quản lý tiền tiêu vặt", [
      ["Money is a tool, and we need to plan how to use it.", "Tiền là công cụ và ta cần lên kế hoạch sử dụng."],
      ["A simple rule is: save some, spend some, share some.", "Một quy tắc đơn giản: tiết kiệm một phần, tiêu một phần, chia sẻ một phần."],
      ["Ask yourself: do I need it or do I just want it?", "Hãy tự hỏi: mình cần nó hay chỉ thích nó?"],
      ["Saving for a goal teaches patience.", "Để dành cho một mục tiêu dạy ta tính kiên nhẫn."],
      ["Writing down what you spend helps you see where your money goes.", "Ghi lại các khoản chi giúp em biết tiền đi đâu."],
    ], ["What is the simple money rule?", ["save some, spend some, share some", "spend it all now", "never use money"]],
       ["What does saving for a goal teach?", ["patience", "anger", "laziness"]],
       "Hũ tiết kiệm trong Kho Báu của eDict cũng hoạt động theo cách để dành cho một mục tiêu."],
    ["s-listen", "👂", "Being a good listener", "Lắng nghe tích cực", [
      ["Good listeners look at the speaker and don't interrupt.", "Người biết lắng nghe nhìn người nói và không ngắt lời."],
      ["They nod and ask questions to understand better.", "Họ gật đầu và đặt câu hỏi để hiểu rõ hơn."],
      ["They try to understand how the other person feels.", "Họ cố gắng hiểu cảm xúc của người kia."],
      ["This skill is called empathy.", "Kỹ năng này gọi là sự thấu cảm."],
      ["When people feel heard, they trust you more.", "Khi được lắng nghe, người ta tin tưởng em hơn."],
    ], ["What do good listeners avoid?", ["interrupting", "nodding", "asking questions"]],
       ["What is understanding how others feel called?", ["empathy", "energy", "geography"]],
       "Chúng ta có hai tai và một miệng — có lẽ để nghe nhiều gấp đôi nói."],
    ["s-goals", "🎯", "Setting goals", "Đặt mục tiêu", [
      ["A good goal is clear and possible.", "Mục tiêu tốt cần rõ ràng và khả thi."],
      ["'Get better at English' is too general.", "\"Giỏi tiếng Anh hơn\" thì quá chung chung."],
      ["'Learn five new words every day this month' is much clearer.", "\"Học 5 từ mới mỗi ngày trong tháng này\" rõ ràng hơn nhiều."],
      ["Break big goals into small steps.", "Chia mục tiêu lớn thành những bước nhỏ."],
      ["Celebrate each step you complete.", "Ăn mừng mỗi bước em hoàn thành."],
    ], ["Which goal is clearer?", ["learn five new words every day this month", "get better at English", "be good"]],
       ["What should you do with big goals?", ["break them into small steps", "give up", "forget them"]],
       "Người ta thường dùng cách SMART: Cụ thể, Đo được, Khả thi, Phù hợp, Có thời hạn."],
    ["s-firstaid", "🩹", "Basic first aid", "Sơ cứu cơ bản", [
      ["For a small cut, wash it with clean water and cover it with a plaster.", "Với vết xước nhỏ, rửa bằng nước sạch và dán băng cá nhân."],
      ["For a minor burn, cool it under running water for about 20 minutes.", "Với vết bỏng nhẹ, xả dưới vòi nước mát khoảng 20 phút."],
      ["Do not put toothpaste or ice on a burn.", "Không bôi kem đánh răng hay chườm đá lên vết bỏng."],
      ["If someone is badly hurt, call an adult and the emergency number 115.", "Nếu ai đó bị thương nặng, gọi người lớn và số cấp cứu 115."],
      ["Staying calm helps you help others.", "Giữ bình tĩnh giúp em giúp được người khác."],
    ], ["What should you do for a minor burn?", ["cool it under running water", "put toothpaste on it", "put ice on it"]],
       ["What is the emergency number for ambulances in Việt Nam?", ["115", "113", "114"]],
       "Ở Việt Nam: 113 là công an, 114 là cứu hoả, 115 là cấp cứu y tế."],
    ["s-teamwork", "🧩", "Teamwork", "Làm việc nhóm", [
      ["In a team, everyone has different strengths.", "Trong nhóm, mỗi người có thế mạnh riêng."],
      ["A good team shares jobs fairly.", "Nhóm tốt chia việc công bằng."],
      ["Members listen to each other's ideas, even when they disagree.", "Các thành viên lắng nghe ý kiến nhau, kể cả khi không đồng ý."],
      ["When the team wins, everyone wins; when it fails, no one is blamed alone.", "Khi nhóm thắng, mọi người cùng thắng; khi thất bại, không đổ lỗi cho riêng ai."],
      ["'Một cây làm chẳng nên non, ba cây chụm lại nên hòn núi cao.'", "\"Một cây làm chẳng nên non, ba cây chụm lại nên hòn núi cao.\""],
    ], ["What does a good team do with jobs?", ["shares them fairly", "gives them all to one person", "ignores them"]],
       ["What happens when a team fails?", ["no one is blamed alone", "the leader is punished", "everyone quits"]],
       "Đàn ngỗng bay hình chữ V và thay phiên dẫn đầu để cả đàn bay xa hơn."],
    ["s-screen", "📱", "Healthy screen time", "Dùng thiết bị lành mạnh", [
      ["Phones and games are designed to keep us watching.", "Điện thoại và trò chơi được thiết kế để giữ chân ta."],
      ["Too much screen time can hurt sleep, eyes and mood.", "Dùng màn hình quá nhiều có thể ảnh hưởng giấc ngủ, mắt và tâm trạng."],
      ["Turn off screens an hour before bed.", "Tắt màn hình một tiếng trước khi ngủ."],
      ["Take a break every 45 minutes and move your body.", "Cứ 45 phút hãy nghỉ và vận động."],
      ["Real-life friends, sports and books matter too.", "Bạn bè ngoài đời, thể thao và sách vở cũng rất quan trọng."],
    ], ["When should you turn off screens?", ["an hour before bed", "never", "after midnight"]],
       ["How often should you take a break?", ["every 45 minutes", "every 5 hours", "once a week"]],
       "Ánh sáng xanh từ màn hình có thể làm não khó buồn ngủ hơn."],
  ],
  arts: [
    ["s-quanho", "🎶", "Quan họ folk songs", "Dân ca quan họ", [
      ["Quan họ is a kind of folk singing from Bắc Ninh.", "Quan họ là lối hát dân gian của Bắc Ninh."],
      ["Male and female groups sing to each other in turns.", "Các nhóm nam và nữ hát đối đáp với nhau."],
      ["Singers often wear traditional clothes and hats.", "Người hát thường mặc áo mớ ba mớ bảy và đội nón quai thao."],
      ["The songs are about friendship and love for the homeland.", "Lời ca nói về tình bạn và tình yêu quê hương."],
      ["UNESCO recognised Quan họ in 2009.", "UNESCO công nhận Quan họ vào năm 2009."],
    ], ["Where does Quan họ come from?", ["Bắc Ninh", "Huế", "Cà Mau"]],
       ["How do the groups sing?", ["to each other in turns", "all alone", "without words"]],
       "Nhã nhạc cung đình Huế là di sản âm nhạc đầu tiên của Việt Nam được UNESCO công nhận (2003)."],
    ["s-davinci", "🖼️", "Leonardo da Vinci", "Leonardo da Vinci", [
      ["Leonardo da Vinci was an Italian artist and inventor.", "Leonardo da Vinci là nghệ sĩ và nhà phát minh người Ý."],
      ["He painted the Mona Lisa, one of the most famous paintings in the world.", "Ông vẽ bức Mona Lisa, một trong những bức tranh nổi tiếng nhất thế giới."],
      ["He also drew plans for flying machines centuries before planes existed.", "Ông còn vẽ thiết kế máy bay từ hàng trăm năm trước khi có máy bay."],
      ["He studied the human body to draw it more accurately.", "Ông nghiên cứu cơ thể người để vẽ chính xác hơn."],
      ["He shows that art and science can go together.", "Ông cho thấy nghệ thuật và khoa học có thể song hành."],
    ], ["Which painting did Leonardo paint?", ["the Mona Lisa", "Starry Night", "Đám cưới chuột"]],
       ["What did he draw centuries before planes existed?", ["flying machines", "smartphones", "cars"]],
       "Leonardo thường viết ghi chép ngược chiều, phải soi gương mới đọc được."],
    ["s-marathon", "🏃", "The marathon", "Chạy marathon", [
      ["A marathon is a race of about 42 kilometres.", "Marathon là cuộc chạy dài khoảng 42 km."],
      ["The name comes from a legend in ancient Greece.", "Cái tên bắt nguồn từ một truyền thuyết Hy Lạp cổ."],
      ["A messenger ran from Marathon to Athens with news of victory.", "Một người đưa tin chạy từ Marathon về Athens báo tin chiến thắng."],
      ["Today, runners train for months to finish a marathon.", "Ngày nay người chạy tập luyện nhiều tháng để hoàn thành marathon."],
      ["Finishing is a victory in itself, no matter your time.", "Về đích đã là chiến thắng, dù thời gian thế nào."],
    ], ["How long is a marathon?", ["about 42 km", "about 4 km", "about 420 km"]],
       ["Where does the name come from?", ["a legend in ancient Greece", "a Vietnamese poem", "a computer game"]],
       "Vận động viên Việt Nam Nguyễn Thị Oanh nhiều lần vô địch chạy cự ly dài tại SEA Games."],
    ["s-ao-dai", "👘", "The áo dài", "Tà áo dài", [
      ["The áo dài is Việt Nam's traditional long dress.", "Áo dài là trang phục truyền thống của Việt Nam."],
      ["It is a long tunic with slits on both sides, worn over trousers.", "Đó là chiếc áo dài xẻ tà hai bên, mặc cùng quần."],
      ["Many high school girls wear white áo dài as a uniform.", "Nhiều nữ sinh trung học mặc áo dài trắng làm đồng phục."],
      ["Men also wear áo dài at weddings and Tết.", "Nam giới cũng mặc áo dài trong đám cưới và ngày Tết."],
      ["Designers today mix it with modern styles.", "Các nhà thiết kế ngày nay kết hợp áo dài với phong cách hiện đại."],
    ], ["What do many high school girls wear as a uniform?", ["white áo dài", "football shirts", "raincoats"]],
       ["When do men wear áo dài?", ["at weddings and Tết", "only when swimming", "never"]],
       "Kiểu áo dài gần với ngày nay có nguồn gốc từ thời chúa Nguyễn Phúc Khoát thế kỷ 18."],
    ["s-beethoven", "🎹", "Beethoven", "Nhà soạn nhạc Beethoven", [
      ["Ludwig van Beethoven was a German composer.", "Ludwig van Beethoven là nhà soạn nhạc người Đức."],
      ["In his late twenties, he began to lose his hearing.", "Gần 30 tuổi, ông bắt đầu mất dần thính lực."],
      ["He kept writing music even when he was almost completely deaf.", "Ông vẫn tiếp tục sáng tác dù gần như điếc hoàn toàn."],
      ["His Ninth Symphony ends with the famous 'Ode to Joy'.", "Bản Giao hưởng số 9 kết thúc bằng khúc \"Ode to Joy\" (Hoan ca) nổi tiếng."],
      ["His story shows the power of never giving up.", "Câu chuyện của ông cho thấy sức mạnh của việc không bỏ cuộc."],
    ], ["What happened to Beethoven's hearing?", ["he lost it", "it got better", "nothing"]],
       ["What does his story show?", ["the power of never giving up", "music is easy", "you need perfect ears"]],
       "\"Ode to Joy\" ngày nay là bài ca chính thức của Liên minh châu Âu."],
    ["s-film", "🎬", "How films are made", "Làm phim thế nào", [
      ["A film is really many still pictures shown very quickly.", "Bộ phim thực chất là rất nhiều ảnh tĩnh chiếu thật nhanh."],
      ["Most films show 24 pictures, or frames, every second.", "Phần lớn phim chiếu 24 khung hình mỗi giây."],
      ["Our eyes and brain join them into smooth movement.", "Mắt và não ta nối chúng thành chuyển động mượt mà."],
      ["Animators once drew every frame by hand.", "Ngày xưa họa sĩ hoạt hình vẽ tay từng khung hình."],
      ["Now computers help, but stories still start with a script.", "Giờ có máy tính hỗ trợ, nhưng mọi câu chuyện vẫn bắt đầu từ kịch bản."],
    ], ["How many frames per second do most films show?", ["24", "2", "1,000"]],
       ["What does every story still start with?", ["a script", "a camera", "popcorn"]],
       "Phim hoạt hình 10 phút vẽ tay có thể cần tới hơn 7.000 bức vẽ."],
    ["s-sepaktakraw", "🏐", "Sepak takraw", "Cầu mây", [
      ["Sepak takraw is a popular sport in Southeast Asia.", "Cầu mây là môn thể thao phổ biến ở Đông Nam Á."],
      ["It is like volleyball, but players use their feet, knees and head.", "Nó giống bóng chuyền nhưng người chơi dùng chân, gối và đầu."],
      ["The ball was traditionally made of woven rattan.", "Quả cầu truyền thống được đan bằng mây."],
      ["Players do amazing overhead kicks.", "Người chơi thực hiện những cú đá móc trên cao ngoạn mục."],
      ["Việt Nam has won many SEA Games medals in this sport.", "Việt Nam đã giành nhiều huy chương SEA Games ở môn này."],
    ], ["What can't players use in sepak takraw?", ["their hands", "their feet", "their head"]],
       ["What was the ball traditionally made of?", ["woven rattan", "glass", "metal"]],
       "Đá cầu (cầu lông gà) cũng là môn thể thao dân gian Việt Nam được chơi bằng chân."],
    ["s-poetry", "📝", "Writing a haiku", "Thơ haiku", [
      ["A haiku is a very short poem from Japan.", "Haiku là thể thơ rất ngắn của Nhật Bản."],
      ["In English, it often has three lines of five, seven and five syllables.", "Trong tiếng Anh, bài thường có ba dòng với 5, 7, 5 âm tiết."],
      ["Haiku usually describe a moment in nature.", "Haiku thường tả một khoảnh khắc thiên nhiên."],
      ["For example: 'Morning rain falls soft / on the green rice fields of home / frogs begin to sing.'", "Ví dụ: \"Mưa sớm rơi nhẹ / trên đồng lúa xanh quê nhà / ếch bắt đầu ca.\""],
      ["Try writing one about your day!", "Em thử viết một bài về ngày hôm nay nhé!"],
    ], ["Where does haiku come from?", ["Japan", "Egypt", "Mexico"]],
       ["How many lines does a haiku usually have?", ["three", "ten", "one"]],
       "Thể thơ lục bát của Việt Nam cũng có quy luật: câu 6 chữ rồi câu 8 chữ."],
  ],
};

/* ============ Thẻ bổ sung (giai đoạn 7): mỗi chủ đề thêm 2 thẻ cho mỗi khối ============ */
const PRIMARY_MORE: Record<ExploreTheme, Row[]> = {
  science: [
    ["p-moon", "🌙", "Our Moon", "Mặt Trăng của chúng ta", [
      ["The Moon goes around the Earth.", "Mặt Trăng quay quanh Trái Đất."],
      ["It has no air and no water to drink.", "Trên đó không có không khí và không có nước để uống."],
      ["The Moon does not make light. It shines with light from the Sun.", "Mặt Trăng không tự phát sáng. Nó sáng nhờ ánh sáng Mặt Trời."],
    ], ["What does the Moon go around?", ["the Earth", "the Sun only", "a star"]],
       ["Where does moonlight come from?", ["the Sun", "the Moon's fire", "big lamps"]],
       "Không có gió trên Mặt Trăng nên dấu chân của các nhà du hành từ năm 1969 vẫn còn nguyên trên đó."],
    ["p-bees", "🐝", "Busy bees", "Những chú ong chăm chỉ", [
      ["Bees fly from flower to flower.", "Ong bay từ bông hoa này sang bông hoa khác."],
      ["They collect sweet nectar and make honey.", "Chúng hút mật hoa ngọt và làm ra mật ong."],
      ["Bees help flowers make fruit and seeds.", "Ong giúp hoa kết thành quả và hạt."],
    ], ["What do bees make?", ["honey", "milk", "bread"]],
       ["How do bees help flowers?", ["they help make fruit and seeds", "they cut the flowers", "they paint the flowers"]],
       "Ong có thể \"nhảy múa\" để chỉ cho bạn trong tổ biết chỗ có nhiều hoa."],
  ],
  history: [
    ["p-colau", "🚩", "The reed flag boy", "Cậu bé cờ lau", [
      ["Long ago, a boy named Đinh Bộ Lĩnh looked after buffaloes.", "Ngày xưa, cậu bé Đinh Bộ Lĩnh đi chăn trâu."],
      ["He played army games with his friends, using reeds as flags.", "Cậu cùng các bạn chơi đánh trận, lấy bông lau làm cờ."],
      ["When he grew up, he joined the country together again.", "Lớn lên, ông đã thống nhất đất nước."],
    ], ["What did the boys use as flags?", ["reeds", "shirts", "leaves of rice"]],
       ["What did Đinh Bộ Lĩnh do when he grew up?", ["joined the country together", "became a fisherman", "went to the Moon"]],
       "Năm 968, Đinh Bộ Lĩnh lên ngôi, đặt tên nước là Đại Cồ Việt và đóng đô ở Hoa Lư (Ninh Bình)."],
    ["p-wheel", "🛞", "The wheel", "Chiếc bánh xe", [
      ["People made the first wheels thousands of years ago.", "Con người làm ra những chiếc bánh xe đầu tiên từ hàng nghìn năm trước."],
      ["Wheels helped people move heavy things easily.", "Bánh xe giúp con người di chuyển đồ nặng dễ dàng hơn."],
      ["Today we see wheels on bikes, cars and trains.", "Ngày nay ta thấy bánh xe trên xe đạp, ô tô và tàu hoả."],
    ], ["What did wheels help people move?", ["heavy things", "the clouds", "the sea"]],
       ["Where can we see wheels today?", ["on bikes, cars and trains", "on fish", "on trees"]],
       "Những chiếc bánh xe cổ nhất được tìm thấy có tuổi khoảng 5.500 năm, và lúc đầu được dùng để nặn gốm."],
  ],
  geography: [
    ["p-halong", "⛵", "Hạ Long Bay", "Vịnh Hạ Long", [
      ["Hạ Long Bay is in Quảng Ninh province.", "Vịnh Hạ Long ở tỉnh Quảng Ninh."],
      ["It has nearly two thousand small rock islands.", "Vịnh có gần hai nghìn hòn đảo đá nhỏ."],
      ["Many visitors come to see its green water and caves.", "Nhiều du khách đến ngắm nước xanh và những hang động."],
    ], ["Where is Hạ Long Bay?", ["in Quảng Ninh", "in Cà Mau", "in Paris"]],
       ["How many islands does it have?", ["nearly two thousand", "only two", "one hundred thousand"]],
       "Tên \"Hạ Long\" có nghĩa là \"rồng đáp xuống\". Truyền thuyết kể rồng nhả ngọc tạo thành các đảo để giữ nước."],
    ["p-rainforest", "🌳", "Rainforests", "Rừng mưa nhiệt đới", [
      ["Rainforests are hot and very wet.", "Rừng mưa nhiệt đới nóng và rất ẩm ướt."],
      ["Many animals live there, like monkeys, parrots and frogs.", "Rất nhiều con vật sống ở đó như khỉ, vẹt và ếch."],
      ["The trees give our planet a lot of fresh air.", "Cây rừng cho hành tinh của chúng ta rất nhiều không khí trong lành."],
    ], ["What is the weather like in a rainforest?", ["hot and very wet", "cold and dry", "snowy"]],
       ["Which animal lives in a rainforest?", ["a parrot", "a polar bear", "a penguin"]],
       "Rừng Amazon ở Nam Mỹ là khu rừng mưa nhiệt đới lớn nhất thế giới."],
  ],
  life: [
    ["p-share", "🍎", "Sharing", "Biết chia sẻ", [
      ["Sharing means letting others use or enjoy your things.", "Chia sẻ là để người khác cùng dùng hoặc cùng vui với đồ của mình."],
      ["You can share toys, books or a snack with a friend.", "Em có thể chia đồ chơi, sách hay món ăn vặt với bạn."],
      ["When we share, everyone feels happy.", "Khi biết chia sẻ, ai cũng thấy vui."],
    ], ["What can you share with a friend?", ["a book", "your toothbrush", "your homework answers in a test"]],
       ["How does everyone feel when we share?", ["happy", "angry", "sleepy"]],
       "Chia sẻ không có nghĩa là phải cho hết. Em có thể nói \"Mình chơi xong lượt này rồi cho bạn mượn nhé\"."],
    ["p-tidy", "🧺", "Tidying up", "Gọn gàng ngăn nắp", [
      ["After playing, put your toys back in their box.", "Chơi xong, em cất đồ chơi lại vào hộp."],
      ["Make your bed every morning.", "Mỗi sáng em gấp chăn, sắp xếp giường ngủ."],
      ["A tidy room helps you find things quickly.", "Phòng gọn gàng giúp em tìm đồ nhanh hơn."],
    ], ["What should you do after playing?", ["put your toys back", "throw them on the floor", "hide them under the bed"]],
       ["How does a tidy room help you?", ["you find things quickly", "you lose your things", "you can't sleep"]],
       "Mẹo nhỏ: dọn dẹp cùng một bài hát vui, hết bài là phòng đã gọn!"],
  ],
  arts: [
    ["p-kite", "🪁", "Flying kites", "Thả diều", [
      ["Children in Việt Nam love flying kites in summer.", "Trẻ em Việt Nam rất thích thả diều vào mùa hè."],
      ["A kite needs wind and a long string.", "Con diều cần có gió và một sợi dây dài."],
      ["Some kites have flutes that sing in the wind.", "Có những con diều gắn sáo, kêu vi vu trong gió."],
    ], ["What does a kite need to fly?", ["wind and a long string", "water and sand", "a battery"]],
       ["What do some kites have?", ["flutes that sing", "wheels", "eyes that blink"]],
       "Đừng thả diều gần đường dây điện nhé — chọn bãi cỏ rộng, thoáng là an toàn nhất."],
    ["p-origami", "🦢", "Paper folding", "Gấp giấy origami", [
      ["Origami is the art of folding paper.", "Origami là nghệ thuật gấp giấy."],
      ["It comes from Japan.", "Nó bắt nguồn từ Nhật Bản."],
      ["With one square of paper, you can make a bird, a boat or a frog.", "Chỉ với một tờ giấy vuông, em có thể gấp con chim, chiếc thuyền hay chú ếch."],
    ], ["What do we do in origami?", ["fold paper", "cut wood", "cook rice"]],
       ["Where does origami come from?", ["Japan", "Brazil", "Egypt"]],
       "Ở Nhật Bản, người ta tin rằng gấp đủ 1.000 con hạc giấy thì sẽ được một điều ước."],
  ],
};

const SECONDARY_MORE: Record<ExploreTheme, Row[]> = {
  science: [
    ["s-gravity", "🍎", "Gravity", "Lực hấp dẫn", [
      ["Gravity is the force that pulls things towards each other.", "Lực hấp dẫn là lực kéo các vật lại gần nhau."],
      ["It keeps our feet on the ground and the Moon around the Earth.", "Nó giữ chân ta trên mặt đất và giữ Mặt Trăng quay quanh Trái Đất."],
      ["Isaac Newton explained gravity more than 300 years ago.", "Isaac Newton đã giải thích lực hấp dẫn từ hơn 300 năm trước."],
      ["The Moon's gravity is much weaker than the Earth's.", "Lực hấp dẫn của Mặt Trăng yếu hơn nhiều so với Trái Đất."],
      ["That is why astronauts can jump very high there.", "Vì vậy các nhà du hành có thể nhảy rất cao trên đó."],
    ], ["What keeps the Moon going around the Earth?", ["gravity", "the wind", "magnets"]],
       ["Why can astronauts jump high on the Moon?", ["its gravity is weaker", "they wear springs", "the Moon is hot"]],
       "Một bạn nặng 30 kg trên Trái Đất sẽ chỉ \"nặng\" khoảng 5 kg trên Mặt Trăng — chừng 1/6."],
    ["s-sound", "🔊", "How sound travels", "Âm thanh truyền đi thế nào", [
      ["Sound is made when something vibrates.", "Âm thanh sinh ra khi một vật rung động."],
      ["The vibrations travel through air, water or solids to our ears.", "Rung động truyền qua không khí, nước hoặc vật rắn đến tai ta."],
      ["In air, sound travels about 340 metres every second.", "Trong không khí, âm thanh đi khoảng 340 mét mỗi giây."],
      ["It moves even faster through water.", "Trong nước, âm thanh còn đi nhanh hơn nữa."],
      ["In space there is no air, so there is no sound at all.", "Ngoài vũ trụ không có không khí nên hoàn toàn không có âm thanh."],
    ], ["What makes sound?", ["something that vibrates", "bright light", "cold air"]],
       ["Why is there no sound in space?", ["there is no air", "it is too dark", "nobody talks there"]],
       "Thấy chớp rồi đếm số giây tới khi nghe sấm, chia cho 3 là biết cơn giông cách em khoảng bao nhiêu kilômét."],
  ],
  history: [
    ["s-vanmieu", "🏛️", "Việt Nam's first university", "Trường đại học đầu tiên", [
      ["The Temple of Literature in Hà Nội was built in 1070.", "Văn Miếu ở Hà Nội được xây dựng năm 1070."],
      ["In 1076, the Imperial Academy opened next to it.", "Năm 1076, Quốc Tử Giám được mở ngay bên cạnh."],
      ["It is often called Việt Nam's first university.", "Nơi đây thường được gọi là trường đại học đầu tiên của Việt Nam."],
      ["The names of top graduates were carved on stone steles.", "Tên những người đỗ tiến sĩ được khắc trên các bia đá."],
      ["Each stele stands on the back of a stone turtle.", "Mỗi tấm bia được đặt trên lưng một con rùa đá."],
    ], ["When did the Imperial Academy open?", ["1076", "1945", "2000"]],
       ["What does each stele stand on?", ["a stone turtle", "a golden dragon", "a wooden boat"]],
       "82 bia tiến sĩ ở Văn Miếu đã được UNESCO công nhận là Di sản tư liệu thế giới."],
    ["s-paper", "📜", "The story of paper", "Câu chuyện về giấy", [
      ["Before paper, people wrote on stone, clay, bamboo and silk.", "Trước khi có giấy, người ta viết lên đá, đất sét, thẻ tre và lụa."],
      ["In China, around the year 105, Cai Lun improved the way of making paper.", "Ở Trung Quốc, khoảng năm 105, Thái Luân đã cải tiến cách làm giấy."],
      ["He used tree bark, old cloth and plants.", "Ông dùng vỏ cây, vải cũ và cây cỏ."],
      ["Paper was cheap and light, so knowledge spread faster.", "Giấy rẻ và nhẹ nên kiến thức được lan truyền nhanh hơn."],
      ["The skill travelled west along trade routes like the Silk Road.", "Nghề làm giấy lan sang phía tây theo các con đường buôn bán như Con đường Tơ lụa."],
    ], ["What did Cai Lun improve?", ["the way of making paper", "the printing press", "the compass"]],
       ["Why did paper help knowledge spread?", ["it was cheap and light", "it was very heavy", "it could talk"]],
       "Giấy dó của Việt Nam làm từ vỏ cây dó, rất bền — tranh Đông Hồ được in trên loại giấy này."],
  ],
  geography: [
    ["s-sondoong", "🕳️", "Sơn Đoòng cave", "Hang Sơn Đoòng", [
      ["Sơn Đoòng is in Phong Nha – Kẻ Bàng National Park, Quảng Bình.", "Sơn Đoòng nằm trong Vườn quốc gia Phong Nha – Kẻ Bàng, Quảng Bình."],
      ["A local man, Hồ Khanh, found its entrance in the early 1990s.", "Một người dân địa phương là anh Hồ Khanh đã tìm ra cửa hang vào đầu những năm 1990."],
      ["Explorers first went deep inside in 2009.", "Năm 2009, các nhà thám hiểm lần đầu đi sâu vào trong."],
      ["It is one of the largest caves in the world.", "Đây là một trong những hang động lớn nhất thế giới."],
      ["Inside, there is a jungle and even its own clouds.", "Bên trong có cả một khu rừng và thậm chí có mây riêng."],
    ], ["Where is Sơn Đoòng?", ["in Quảng Bình", "in Lào Cai", "in Thailand"]],
       ["What can you find inside the cave?", ["a jungle and clouds", "a shopping mall", "a desert"]],
       "Hang lớn tới mức một khu nhà cao 40 tầng có thể nằm vừa trong một số đoạn của hang."],
    ["s-poles", "🧊", "The North and South Poles", "Bắc Cực và Nam Cực", [
      ["The Arctic, around the North Pole, is mostly a frozen ocean.", "Bắc Cực chủ yếu là một đại dương bị đóng băng."],
      ["Antarctica, around the South Pole, is a continent covered in thick ice.", "Nam Cực là một lục địa phủ băng dày."],
      ["Antarctica is the coldest, windiest place on Earth.", "Nam Cực là nơi lạnh nhất và nhiều gió nhất Trái Đất."],
      ["Polar bears live in the Arctic, while penguins live in the south.", "Gấu Bắc Cực sống ở phía bắc, còn chim cánh cụt sống ở phía nam."],
      ["Melting polar ice can make sea levels rise.", "Băng ở hai cực tan có thể làm mực nước biển dâng lên."],
    ], ["What is Antarctica?", ["a continent covered in ice", "a frozen lake", "a hot desert"]],
       ["Where do penguins live?", ["in the south", "in the Arctic", "in rainforests"]],
       "Gấu Bắc Cực và chim cánh cụt không bao giờ gặp nhau ngoài tự nhiên — chúng sống ở hai đầu Trái Đất!"],
  ],
  life: [
    ["s-mistakes", "🌱", "Learning from mistakes", "Học từ sai lầm", [
      ["Everyone makes mistakes, even great scientists.", "Ai cũng mắc sai lầm, kể cả các nhà khoa học vĩ đại."],
      ["A mistake shows us what we still need to practise.", "Sai lầm cho ta biết mình còn cần luyện tập điều gì."],
      ["Instead of saying \"I can't do it\", try \"I can't do it yet\".", "Thay vì nói \"Mình không làm được\", hãy thử nói \"Mình chưa làm được\"."],
      ["Look at what went wrong, then try a new way.", "Xem điều gì chưa ổn rồi thử một cách khác."],
      ["Your brain grows stronger every time you keep trying.", "Bộ não của em mạnh lên mỗi lần em kiên trì thử lại."],
    ], ["What can a mistake show us?", ["what we need to practise", "that we should give up", "nothing at all"]],
       ["Which sentence is better to say?", ["I can't do it yet", "I will never do it", "It's someone else's fault"]],
       "Cách suy nghĩ này gọi là \"tư duy phát triển\" (growth mindset) — Sổ lỗi sai trong eDict cũng dựa trên ý tưởng đó."],
    ["s-help", "🙋", "Asking for help", "Biết nhờ giúp đỡ", [
      ["Asking for help is a smart thing to do, not a weak one.", "Biết nhờ giúp đỡ là điều thông minh, không phải yếu đuối."],
      ["First, try by yourself for a while.", "Trước hết, hãy tự cố gắng một lúc."],
      ["Then explain clearly what you don't understand.", "Sau đó nói rõ mình chưa hiểu chỗ nào."],
      ["You can ask a teacher, a parent or a friend.", "Em có thể hỏi thầy cô, bố mẹ hoặc bạn bè."],
      ["If something online makes you scared or sad, always tell an adult you trust.", "Nếu thấy điều gì trên mạng làm em sợ hay buồn, hãy luôn kể với người lớn em tin tưởng."],
    ], ["What should you do before asking for help?", ["try by yourself for a while", "cry loudly", "close the book"]],
       ["Who can you tell if something online scares you?", ["an adult you trust", "nobody", "a stranger in a chat"]],
       "Một câu hỏi hay thường bắt đầu bằng: \"Em đã thử… nhưng em chưa hiểu…\"."],
  ],
  arts: [
    ["s-chess", "♟️", "Chess", "Cờ vua", [
      ["Chess is a game for two players on a board of 64 squares.", "Cờ vua là trò chơi hai người trên bàn cờ 64 ô."],
      ["An early form of the game began in India about 1,500 years ago.", "Dạng sơ khai của trò chơi bắt đầu ở Ấn Độ khoảng 1.500 năm trước."],
      ["The goal is to trap the other player's king. This is called checkmate.", "Mục tiêu là vây bắt quân vua của đối phương, gọi là chiếu hết."],
      ["Chess trains you to plan ahead and stay calm.", "Cờ vua rèn cho em biết tính trước và giữ bình tĩnh."],
      ["Việt Nam has several grandmasters, such as Lê Quang Liêm.", "Việt Nam có nhiều đại kiện tướng, chẳng hạn Lê Quang Liêm."],
    ], ["How many squares are on a chess board?", ["64", "10", "100"]],
       ["What is checkmate?", ["trapping the other king", "losing your queen", "a draw"]],
       "Cờ tướng của Việt Nam và cờ vua có chung \"tổ tiên\" là trò chơi cổ ở Ấn Độ."],
    ["s-paralympics", "🦽", "The Paralympic Games", "Thế vận hội Paralympic", [
      ["The Paralympic Games are for athletes with disabilities.", "Paralympic là thế vận hội dành cho vận động viên khuyết tật."],
      ["The first Paralympics were held in Rome in 1960.", "Kỳ Paralympic đầu tiên được tổ chức ở Rome năm 1960."],
      ["They take place in the same city, soon after the Olympic Games.", "Paralympic diễn ra ở cùng thành phố, ngay sau Thế vận hội Olympic."],
      ["In 2016, weightlifter Lê Văn Công won Việt Nam's first Paralympic gold medal.", "Năm 2016, lực sĩ Lê Văn Công giành huy chương vàng Paralympic đầu tiên cho Việt Nam."],
      ["Paralympians show us that courage has no limits.", "Các vận động viên Paralympic cho thấy lòng dũng cảm không có giới hạn."],
    ], ["Who are the Paralympic Games for?", ["athletes with disabilities", "only children", "robots"]],
       ["Who won Việt Nam's first Paralympic gold?", ["Lê Văn Công", "Quang Trung", "Leonardo da Vinci"]],
       "Lê Văn Công thi đấu môn cử tạ cho người khuyết tật và còn lập kỷ lục thế giới tại kỳ Paralympic đó."],
  ],
};

function mergeRows(a: Record<ExploreTheme, Row[]>, b: Record<ExploreTheme, Row[]>): Record<ExploreTheme, Row[]> {
  return {
    science: [...a.science, ...b.science],
    history: [...a.history, ...b.history],
    geography: [...a.geography, ...b.geography],
    life: [...a.life, ...b.life],
    arts: [...a.arts, ...b.arts],
  };
}

function build(rows: Record<ExploreTheme, Row[]>, band: ExploreBand): ExploreCard[] {
  return (Object.keys(rows) as ExploreTheme[]).flatMap((theme) =>
    rows[theme].map(([id, emoji, titleEn, titleVi, sentences, q1, q2, factVi]) => ({
      id,
      theme,
      band,
      emoji,
      titleEn,
      titleVi,
      sentences,
      questions: [
        { q: q1[0], options: q1[1] },
        { q: q2[0], options: q2[1] },
      ] as [ExploreQuestion, ExploreQuestion],
      factVi,
    }))
  );
}

export const EXPLORE_CARDS: ExploreCard[] = [
  ...build(mergeRows(PRIMARY, PRIMARY_MORE), "primary"),
  ...build(mergeRows(SECONDARY, SECONDARY_MORE), "secondary"),
];

export function bandForGrade(grade?: number): ExploreBand {
  return grade !== undefined && grade <= 5 ? "primary" : "secondary";
}

/** Số tuần kể từ thứ Hai 5/1/2026 (để xoay vòng thẻ theo tuần) */
function weekIndex(date: string): number {
  const ms = Date.parse(`${date}T00:00:00Z`) - Date.parse("2026-01-05T00:00:00Z");
  return Math.floor(ms / (7 * 86400000));
}

function weekdayOf(date: string): number {
  return new Date(`${date}T00:00:00Z`).getUTCDay();
}

export function cardFor(date: string, theme: ExploreTheme, band: ExploreBand): ExploreCard {
  const list = EXPLORE_CARDS.filter((c) => c.theme === theme && c.band === band);
  const i = ((weekIndex(date) % list.length) + list.length) % list.length;
  return list[i];
}

export type TodayPlan =
  | { kind: "theme"; card: ExploreCard; weekday: number }
  | { kind: "deeds"; weekday: number }
  | { kind: "review"; cards: ExploreCard[]; weekday: number };

/** Kế hoạch hôm nay: thẻ chủ đề (T2–T6), thử thách việc tốt (T7), ôn tập tuần (CN) */
export function todayPlan(date: string, grade?: number): TodayPlan {
  const band = bandForGrade(grade);
  const weekday = weekdayOf(date);
  const plan = WEEKDAY_PLAN[weekday];
  if (plan.kind === "theme") return { kind: "theme", card: cardFor(date, plan.theme, band), weekday };
  if (plan.kind === "deeds") return { kind: "deeds", weekday };
  // Chủ nhật ôn 5 thẻ của tuần vừa qua (thứ Hai = 6 ngày trước)
  const monday = new Date(Date.parse(`${date}T00:00:00Z`) - 6 * 86400000).toISOString().slice(0, 10);
  const themes: ExploreTheme[] = ["science", "history", "geography", "life", "arts"];
  return { kind: "review", cards: themes.map((t) => cardFor(monday, t, band)), weekday };
}

/** Trộn đáp án cố định theo mã (đáp án đúng không luôn nằm đầu) */
export function shuffleOptions(seed: string, options: readonly string[]): string[] {
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const list = [...options];
  for (let i = list.length - 1; i > 0; i--) {
    h = (Math.imul(h, 1103515245) + 12345) >>> 0;
    const j = h % (i + 1);
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}
