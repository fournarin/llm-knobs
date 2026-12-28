// Lesson 14 questions. Format: see assets/quiz.js. Checked in tests/questions.test.js.
(function (root) {
  root.QUESTIONS = root.QUESTIONS || {};
  root.QUESTIONS.vectors = [
    {
      q: {
        en: "A collection has 5 million vectors, and a computer works out 50 million distances per second. How long does one search take if it looks at all of them?",
        th: "มีเวกเตอร์ 5 ล้านตัว คอมพิวเตอร์คำนวณระยะได้ 50 ล้านครั้งต่อวินาที ค้นหนึ่งครั้งโดยดูทุกตัวใช้เวลาเท่าไหร่",
        zh: "共有 500 万个向量，计算机每秒能算 5,000 万次距离。全部看一遍，一次搜索要多久？",
      },
      unit: { en: "ms", th: "ms", zh: "毫秒" },
      answer: 100, tol: 0.5, calc: () => 5 / 50 * 1000,
      working: {
        en: "5 / 50 = 0.1 seconds, so 100 ms. Fine for one person, too slow for hundreds at once.",
        th: "5 / 50 = 0.1 วินาที หรือ 100 ms คนเดียวไม่เป็นไร แต่ช้าไปถ้ามีหลายร้อยคนพร้อมกัน",
        zh: "5 / 50 = 0.1 秒，即 100 毫秒。一个人用没问题，几百人同时用就太慢了。",
      },
      slips: [
        { near: 0.1, say: { en: "That is in seconds.", th: "นั่นเป็นวินาที", zh: "那是秒。" } },
        { near: 10, say: { en: "Divide the points by the speed: 5 / 50.", th: "เอาจำนวนจุดหารด้วยความเร็ว 5 / 50", zh: "用点数除以速度：5 / 50。" } },
      ],
    },
    {
      q: {
        en: "1,000,000 points are split evenly into 1,000 groups. A search compares the question with every centre and opens 10 groups. How many distances is that?",
        th: "จุด 1,000,000 จุดแบ่งเท่า ๆ กันเป็น 1,000 กลุ่ม การค้นเทียบคำถามกับทุกศูนย์กลางแล้วเปิด 10 กลุ่ม ต้องคำนวณระยะกี่ครั้ง",
        zh: "1,000,000 个点平均分成 1,000 组。搜索把问题和每个中心比较，再打开 10 组。一共算几次距离？",
      },
      unit: { en: "times", th: "ครั้ง", zh: "次" },
      answer: 11000, tol: 1, calc: () => 1000 + 10 * 1000000 / 1000,
      working: {
        en: "1,000 centres plus 10 groups of 1,000 points: 11,000, about 1% of the collection.",
        th: "ศูนย์กลาง 1,000 บวก 10 กลุ่ม กลุ่มละ 1,000 จุด เป็น 11,000 หรือราว 1% ของทั้งหมด",
        zh: "1,000 个中心，加上 10 组、每组 1,000 个点：11,000，约占总数的 1%。",
      },
      slips: [
        { near: 10000, say: { en: "The centres have to be compared as well.", th: "ต้องเทียบกับศูนย์กลางด้วย", zh: "中心也要比较。" } },
      ],
    },
    {
      q: {
        en: "The true 10 closest are known. Over 50 test questions the index returns 470 of the 500. What is its recall?",
        th: "เรารู้ 10 อันที่ใกล้จริงของแต่ละข้อ จากคำถามทดสอบ 50 ข้อ index คืนมาได้ 470 จาก 500 recall เท่าไหร่",
        zh: "已知每题真正最近的 10 个。50 个测试问题里，索引返回了 500 个中的 470 个。召回率是多少？",
      },
      unit: { en: "%", th: "%", zh: "%" },
      answer: 94, tol: 0.2, calc: () => 470 / 500 * 100,
      working: {
        en: "470 / 500 = 94%. It says nothing about whether those ten were useful, only that they were the nearest.",
        th: "470 / 500 = 94% ตัวเลขนี้ไม่ได้บอกว่าสิบอันนั้นมีประโยชน์ไหม บอกแค่ว่าใกล้ที่สุดจริง",
        zh: "470 / 500 = 94%。它不说明这十个是否有用，只说明确实是最近的。",
      },
      slips: [
        { near: 6, say: { en: "That is the share it missed.", th: "นั่นคือส่วนที่พลาด", zh: "那是漏掉的比例。" } },
      ],
    },
    {
      q: {
        en: "1 million vectors have 768 numbers each, stored in 4 bytes per number. How much memory is that?",
        th: "เวกเตอร์ 1 ล้านตัว ตัวละ 768 ตัวเลข เก็บตัวเลขละ 4 ไบต์ ใช้ memory เท่าไหร่",
        zh: "100 万个向量，每个 768 个数，每个数 4 字节。要多少内存？",
      },
      unit: { en: "GB", th: "GB", zh: "GB" },
      answer: 3.07, tol: 0.05, calc: () => 1e6 * 768 * 4 / 1e9,
      working: {
        en: "1,000,000 × 768 × 4 bytes = 3.07 GB. A graph index adds its links on top.",
        th: "1,000,000 × 768 × 4 ไบต์ = 3.07 GB ถ้าใช้ index แบบกราฟต้องบวกเส้นเชื่อมเพิ่ม",
        zh: "1,000,000 × 768 × 4 字节 = 3.07 GB。图索引还要再加上连接。",
      },
      slips: [
        { near: 0.77, say: { en: "Each number takes 4 bytes.", th: "แต่ละตัวเลขใช้ 4 ไบต์", zh: "每个数占 4 字节。" } },
        { near: 3072, say: { en: "That is in MB.", th: "นั่นเป็น MB", zh: "那是 MB。" } },
      ],
    },
    {
      q: {
        en: "A search that opens the nearest group misses the single closest point. How is that possible?",
        th: "การค้นที่เปิดกลุ่มใกล้สุดกลับพลาดจุดที่ใกล้ที่สุดไป เป็นไปได้ยังไง",
        zh: "只打开最近一组的搜索，漏掉了最近的那个点。怎么会这样？",
      },
      options: [
        {
          text: { en: "The question is near a border and that point belongs to the group next door", th: "คำถามอยู่ใกล้ขอบ และจุดนั้นอยู่กลุ่มข้าง ๆ", zh: "问题靠近边界，而那个点属于隔壁组" },
          why: { en: "Groups are chosen by their centre, not by their closest member.", th: "กลุ่มถูกเลือกจากศูนย์กลาง ไม่ใช่จากสมาชิกที่ใกล้ที่สุด", zh: "选组看的是中心，不是组里最近的成员。" },
          ok: true,
        },
        {
          text: { en: "The distances were rounded", th: "ระยะถูกปัดเศษ", zh: "距离被四舍五入了" },
          why: { en: "That could swap two almost equal points, not hide the best one.", th: "การปัดเศษอาจสลับสองจุดที่ใกล้เคียงกัน แต่ไม่ทำให้จุดที่ดีสุดหายไป", zh: "那最多让两个几乎相等的点互换，不会藏起最好的。" },
        },
        {
          text: { en: "The index is broken", th: "index เสีย", zh: "索引坏了" },
          why: { en: "It works as designed. Skipping is the point, and so is the risk.", th: "มันทำงานตามที่ออกแบบ การข้ามคือจุดประสงค์ และเป็นความเสี่ยงด้วย", zh: "它按设计在工作。跳过正是目的，也正是风险。" },
        },
      ],
    },
    {
      q: {
        en: "Your help centre has 8,000 chunks. Which index do you set up?",
        th: "หน้าช่วยเหลือของคุณมี 8,000 ชิ้น ควรตั้ง index แบบไหน",
        zh: "你的帮助中心有 8,000 个片段。该建哪种索引？",
      },
      options: [
        {
          text: { en: "None yet: compare with all of them", th: "ยังไม่ต้องมี เทียบกับทุกชิ้นไปเลย", zh: "先不建：全部比一遍" },
          why: { en: "8,000 distances take about a millisecond, nothing is missed, and there is nothing to tune.", th: "8,000 ครั้งใช้ราวหนึ่งมิลลิวินาที ไม่พลาดอะไร และไม่ต้องปรับค่า", zh: "8,000 次距离大约一毫秒，什么都不会漏，也没什么可调。" },
          ok: true,
        },
        {
          text: { en: "A graph, because it is the best one", th: "กราฟ เพราะดีที่สุด", zh: "图，因为它最好" },
          why: { en: "It is best when there is much to skip. Here you would get misses and save nothing you can feel.", th: "มันดีที่สุดเมื่อมีให้ข้ามเยอะ ที่นี่จะได้แต่ความพลาด โดยไม่ประหยัดจนรู้สึกได้", zh: "要跳过的多时它才最好。这里只会带来漏检，却省不出能感觉到的时间。" },
        },
        {
          text: { en: "Groups, one for every topic", th: "กลุ่ม แยกตามหัวข้อ", zh: "分组，每个主题一组" },
          why: { en: "Groups are found from the vectors, not from your topics, and 8,000 is too few to need them.", th: "กลุ่มมาจากตัวเวกเตอร์ ไม่ใช่หัวข้อของคุณ และ 8,000 ชิ้นน้อยเกินกว่าจะต้องใช้", zh: "组是从向量里找出来的，不是按你的主题分的，而且 8,000 太少，用不着。" },
        },
      ],
    },
    {
      q: {
        en: "Tests show recall of 88% on your graph index, and you need 95%. What do you try first?",
        th: "ผลทดสอบบอกว่า recall ของ index แบบกราฟอยู่ที่ 88% แต่ต้องการ 95% ลองอะไรก่อน",
        zh: "测试显示你的图索引召回率是 88%，而你需要 95%。先试什么？",
      },
      options: [
        {
          text: { en: "Raise the size of the candidate list at search time", th: "เพิ่มขนาดรายชื่อผู้สมัครตอนค้น", zh: "调大搜索时的候选名单" },
          why: { en: "It changes one setting, needs no rebuild, and costs a bit of time per search.", th: "เปลี่ยนค่าเดียว ไม่ต้องสร้างใหม่ และเสียเวลาเพิ่มนิดเดียวต่อครั้ง", zh: "只改一个设置，不用重建，每次搜索多花一点时间。" },
          ok: true,
        },
        {
          text: { en: "Switch to a larger embedding model", th: "เปลี่ยนไปใช้โมเดล embedding ที่ใหญ่ขึ้น", zh: "换更大的嵌入模型" },
          why: { en: "That changes what counts as close. It doesn't help the index find what is close.", th: "แบบนั้นเปลี่ยนนิยามว่าอะไรใกล้ แต่ไม่ช่วยให้ index หาสิ่งที่ใกล้เจอ", zh: "那改变的是“什么算近”，帮不了索引找到近的。" },
        },
        {
          text: { en: "Return 20 results instead of 10", th: "คืนผลลัพธ์ 20 อันแทน 10", zh: "返回 20 个结果而不是 10 个" },
          why: { en: "It may help a little by accident, but you would also send twice as much on. Turn the real knob.", th: "อาจช่วยได้นิดหน่อยโดยบังเอิญ แต่ต้องส่งข้อมูลต่อเพิ่มสองเท่า ไปปรับค่าที่ตรงจุดดีกว่า", zh: "碰巧可能有点用，但传下去的内容也翻倍了。应该调真正的旋钮。" },
        },
      ],
    },
  ];
})(typeof window !== "undefined" ? window : globalThis);
