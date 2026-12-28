// The text the little tokenizer in lesson 11 learns from: the same short stories in three languages.
(function (root) {
  root.CORPUS = {
    samples: {
      en: { s: "The cat is sleeping on the chair.", same: true, name: { en: "English: The cat is sleeping on the chair.", th: "อังกฤษ: The cat is sleeping on the chair.", zh: "英语：The cat is sleeping on the chair." } },
      th: { s: "แมวกำลังนอนอยู่บนเก้าอี้", same: true, name: { en: "Thai: the same sentence", th: "ไทย: ประโยคเดียวกัน", zh: "泰语：同一句话" } },
      zh: { s: "猫正在椅子上睡觉。", same: true, name: { en: "Chinese: the same sentence", th: "จีน: ประโยคเดียวกัน", zh: "中文：同一句话" } },
      code: { s: "for i in range(10): print(i)", name: { en: "a line of Python", th: "โค้ด Python หนึ่งบรรทัด", zh: "一行 Python" } },
      num: { s: "12345 + 67890 = 80235", name: { en: "a sum", th: "โจทย์บวกเลข", zh: "一道加法" } },
      emoji: { s: "🎉🎉🎉", name: { en: "three emoji", th: "อีโมจิสามตัว", zh: "三个表情" } },
    },
    pages: {
      en: "The dog is sleeping under the table. The cat is looking at the dog. The dog is looking at the door. My mother is cooking in the kitchen. My father is reading on the chair in the garden. The children are playing with the cat. The children are walking to the school. In the morning the sun is on the table and the cat is on the window. In the evening the cat is on the chair again. My sister is writing a letter to the teacher. The teacher is reading the letter in the school. We are eating rice and fish at the table. The cat is looking at the fish. The dog is waiting at the door for the children. When the children are home, the dog is running in the garden. The cat is not running. The cat is sleeping. After eating, my mother is washing the plates and my father is cleaning the kitchen. The house is small, and the garden is big. The market is near the school. On Sunday we are walking to the market and buying rice, fish and flowers. The flowers are on the table in the morning. The cat is sleeping next to the flowers.",
      th: "หมากำลังนอนอยู่ใต้โต๊ะ แมวกำลังมองหมา หมากำลังมองประตู แม่กำลังทำอาหารอยู่ในครัว พ่อกำลังอ่านหนังสืออยู่บนเก้าอี้ในสวน เด็กกำลังเล่นกับแมว เด็กกำลังเดินไปโรงเรียน ตอนเช้าแดดส่องอยู่บนโต๊ะและแมวอยู่บนหน้าต่าง ตอนเย็นแมวขึ้นไปบนเก้าอี้อีกครั้ง พี่สาวกำลังเขียนจดหมายถึงครู ครูกำลังอ่านจดหมายอยู่ในโรงเรียน เรากำลังกินข้าวกับปลาอยู่ที่โต๊ะ แมวกำลังมองปลา หมากำลังรอเด็กอยู่ที่ประตู พอเด็กกลับบ้าน หมาก็กำลังวิ่งอยู่ในสวน แมวไม่ได้วิ่ง แมวกำลังนอน หลังกินข้าว แม่กำลังล้างจานและพ่อกำลังทำความสะอาดครัว บ้านเล็ก แต่สวนใหญ่ ตลาดอยู่ใกล้โรงเรียน วันอาทิตย์เรากำลังเดินไปตลาดและซื้อข้าว ปลา และดอกไม้ ดอกไม้อยู่บนโต๊ะในตอนเช้า แมวกำลังนอนอยู่ข้างดอกไม้",
      zh: "狗正在桌子下睡觉。 猫正在看狗。 狗正在看门。 妈妈正在厨房里做饭。 爸爸正在花园的椅子上看书。 孩子们正在和猫玩。 孩子们正在走去学校。 早上太阳照在桌子上，猫在窗户上。 晚上猫又在椅子上。 姐姐正在给老师写信。 老师正在学校里看信。 我们正在桌子上吃米饭和鱼。 猫正在看鱼。 狗正在门口等孩子们。 孩子们回家时，狗正在花园里跑。 猫没有跑。 猫正在睡觉。 吃完饭，妈妈正在洗盘子，爸爸正在打扫厨房。 房子很小，花园很大。 市场在学校附近。 星期天我们正在走去市场，买米饭、鱼和花。 早上花在桌子上。 猫正在花旁边睡觉。",
    },
  };
})(typeof window !== "undefined" ? window : globalThis);
