import type { EncouragementCategory, EncouragementQuote } from "@/types/app";

/**
 * 50 câu khích lệ ngắn cho bé tiểu học (lớp 3–5): câu tiếng Anh 3–8 từ,
 * chỉ dùng từ vựng quen thuộc trong sách lớp 3–5, kèm bản dịch như lời trẻ em nói.
 * Mã số 101–150 để không trùng 100 câu dành cho cấp 2.
 */
type KidLine = [english: string, vietnamese: string];

const GROUPS: Array<{
  category: EncouragementCategory;
  labelVi: string;
  lines: KidLine[];
}> = [
  {
    category: "motivation",
    labelVi: "Cố Lên Nào",
    lines: [
      ["You can do it!", "Em làm được mà!"],
      ["Try again. You are getting better!", "Thử lại nào. Em đang giỏi dần lên đấy!"],
      ["Never give up!", "Đừng bao giờ bỏ cuộc nhé!"],
      ["Little by little, you can do a lot.", "Từng chút một, em sẽ làm được rất nhiều."],
      ["Be brave and try new things.", "Hãy dũng cảm thử những điều mới."],
      ["One more try, you are so close!", "Thử thêm một lần nữa, em sắp làm được rồi!"],
      ["Mistakes help us learn.", "Mắc lỗi giúp chúng ta học được nhiều hơn."],
      ["It's OK to make mistakes.", "Sai một chút cũng không sao đâu."],
      ["Keep going, little star!", "Tiếp tục nào, ngôi sao nhỏ!"],
      ["Hard work makes you strong.", "Chăm chỉ làm em mạnh mẽ hơn."],
    ],
  },
  {
    category: "growth",
    labelVi: "Mỗi Ngày Một Giỏi",
    lines: [
      ["Every day, I learn something new.", "Mỗi ngày, mình học thêm một điều mới."],
      ["One new word every day!", "Mỗi ngày một từ mới!"],
      ["Today I am better than yesterday.", "Hôm nay mình giỏi hơn hôm qua."],
      ["Small steps make big dreams.", "Những bước nhỏ tạo nên ước mơ lớn."],
      ["I can learn anything!", "Mình có thể học được mọi thứ!"],
      ["Practice makes progress.", "Luyện tập giúp em tiến bộ."],
      ["Your brain grows when you learn.", "Bộ não của em lớn lên mỗi khi em học."],
      ["Read a little every day.", "Mỗi ngày đọc một chút nhé."],
      ["Learning English is fun!", "Học tiếng Anh thật là vui!"],
      ["Ask questions. Be curious!", "Hãy đặt câu hỏi. Hãy tò mò khám phá!"],
    ],
  },
  {
    category: "wisdom",
    labelVi: "Bạn Tốt Bụng",
    lines: [
      ["Be kind to everyone.", "Hãy tốt bụng với mọi người."],
      ["Say please and thank you.", "Hãy nói \"làm ơn\" và \"cảm ơn\" nhé."],
      ["Help your friends. Share your toys.", "Giúp đỡ bạn bè. Chia sẻ đồ chơi."],
      ["A smile makes a happy day.", "Một nụ cười làm nên một ngày vui."],
      ["Listen to your teacher and your friends.", "Hãy lắng nghe thầy cô và bạn bè."],
      ["Good friends help each other.", "Bạn tốt luôn giúp đỡ nhau."],
      ["Love your family every day.", "Hãy yêu thương gia đình mỗi ngày."],
      ["Be gentle with animals.", "Hãy nhẹ nhàng với các con vật."],
      ["Say sorry when you are wrong.", "Hãy nói xin lỗi khi mình làm sai."],
      ["Kind words make people happy.", "Lời nói dễ thương làm mọi người vui."],
    ],
  },
  {
    category: "thinkers",
    labelVi: "Ước Mơ Lớn",
    lines: [
      ["Dream big, little explorer!", "Hãy mơ ước thật lớn, nhà thám hiểm nhỏ!"],
      ["You are a shining star.", "Em là một ngôi sao sáng."],
      ["The world is big. Go and see it!", "Thế giới rộng lớn lắm. Hãy đi khám phá nhé!"],
      ["Books can take you anywhere.", "Sách có thể đưa em đi khắp mọi nơi."],
      ["Today a learner, tomorrow a leader.", "Hôm nay là người học, ngày mai là người dẫn đầu."],
      ["Believe in yourself.", "Hãy tin vào chính mình."],
      ["Your ideas are important.", "Ý tưởng của em rất quan trọng."],
      ["Every big tree was a small seed.", "Cây to nào cũng từng là một hạt mầm nhỏ."],
      ["You can be anything you want.", "Em có thể trở thành bất cứ ai em muốn."],
      ["Shine like the stars at night.", "Hãy toả sáng như những vì sao đêm."],
    ],
  },
  {
    category: "achievement",
    labelVi: "Giỏi Quá Đi",
    lines: [
      ["Well done! I'm proud of you.", "Giỏi lắm! Cáo Sao tự hào về em."],
      ["Great job! Give me a high five!", "Làm tốt lắm! Đập tay nào!"],
      ["You did it! Hooray!", "Em làm được rồi! Hoan hô!"],
      ["You are a super learner!", "Em là siêu nhân học tập!"],
      ["Wow, you are so clever!", "Ồ, em thông minh quá!"],
      ["Your hard work is paying off.", "Sự chăm chỉ của em đã có kết quả rồi."],
      ["Another star for you!", "Thêm một ngôi sao cho em!"],
      ["You learn so fast!", "Em học nhanh quá!"],
      ["Look how far you have come!", "Nhìn xem em đã đi được xa thế nào rồi!"],
      ["Be happy. You are doing great!", "Vui lên nào. Em đang làm rất tốt!"],
    ],
  },
];

export const KID_QUOTE_ID_OFFSET = 100;

export const KID_ENCOURAGEMENT_QUOTES: EncouragementQuote[] = GROUPS.flatMap(
  ({ category, labelVi, lines }, groupIndex) =>
    lines.map(([english, vietnamese], i) => ({
      id: KID_QUOTE_ID_OFFSET + groupIndex * lines.length + i + 1,
      category,
      categoryLabelVi: labelVi,
      english,
      vietnamese,
    }))
);
