// The little help page lesson 08 searches, sentence by sentence.
//   s: the sentence as shown.  w: its words for keyword search, small words left out.
//   v: hand-set meaning, [paying, faults, time]. Real embedding models learn hundreds of
//      directions that have no names. Three named ones can be drawn, and read.
// Questions: need lists the sentences that hold the answer (null: the page doesn't have it).
(function (root) {
  const S = (sec, v, en, enw, th, thw, zh, zhw) => ({ sec, v, s: { en, th, zh }, w: { en: enw.split(" "), th: thw.split(" "), zh: zhw.split(" ") } });
  root.HANDBOOK = {
    sections: [
      { en: "Returns", th: "คืนสินค้า", zh: "退货" },
      { en: "Delivery", th: "จัดส่ง", zh: "配送" },
      { en: "Problems", th: "ปัญหาการใช้งาน", zh: "使用问题" },
      { en: "Warranty", th: "ประกัน", zh: "保修" },
    ],
    sentences: [
      S(0, [0.75, 0.1, 0.65], "You can send anything back within 30 days.", "send anything back 30 days", "ส่งของคืนได้ภายใน 30 วัน", "ส่ง ของ คืน 30 วัน", "30 天内任何商品都可以寄回。", "30 天 商品 寄回"),
      S(0, [0.98, 0.05, 0.2], "The money goes to the card you paid with.", "money card paid", "เงินจะกลับเข้าบัตรที่ใช้จ่าย", "เงิน กลับ บัตร จ่าย", "钱会回到你付款用的卡上。", "钱 回到 付款 卡"),
      S(0, [0.85, 0.3, 0.1], "Earbuds can't come back once the seal is open.", "earbuds come back seal open", "หูฟังแบบเสียบที่แกะซีลแล้วส่งกลับไม่ได้", "หูฟัง เสียบ แกะ ซีล ส่ง กลับ", "入耳式耳机拆封后不能寄回。", "入耳式 耳机 拆封 寄回"),
      S(0, [0.9, 0.05, 0.25], "Keep the receipt until then.", "keep receipt", "เก็บใบเสร็จไว้จนกว่าจะถึงตอนนั้น", "เก็บ ใบเสร็จ", "在那之前请留好小票。", "留好 小票"),
      S(1, [0.1, 0.02, 0.95], "Orders placed before 2 PM leave the same day.", "orders 2 pm leave same day", "สั่งก่อนบ่าย 2 ส่งออกวันเดียวกัน", "สั่ง บ่าย 2 ส่ง วัน เดียวกัน", "下午 2 点前下单，当天发出。", "下午 2 点 下单 当天 发出"),
      S(1, [0.05, 0.02, 0.98], "Bangkok takes 1 day, other provinces 3.", "bangkok 1 day provinces 3", "กรุงเทพฯ 1 วัน ต่างจังหวัด 3 วัน", "กรุงเทพฯ 1 วัน ต่างจังหวัด 3", "曼谷 1 天到，其他府 3 天。", "曼谷 1 天 府 3"),
      S(1, [0.1, 0.1, 0.9], "You get a tracking number by text.", "tracking number text", "เลขพัสดุจะส่งให้ทาง SMS", "เลข พัสดุ ส่ง sms", "快递单号会用短信发给你。", "快递 单号 短信"),
      S(1, [0.1, 0.7, 0.6], "If the box is crushed, refuse it at the door.", "box crushed refuse door", "ถ้ากล่องบุบ ปฏิเสธรับที่หน้าประตูได้เลย", "กล่อง บุบ ปฏิเสธ รับ ประตู", "如果箱子压坏了，当面拒收。", "箱子 压坏 拒收"),
      S(2, [0.02, 0.97, 0.12], "If the headphones won't turn on, charge them for 20 minutes.", "headphones turn on charge 20 minutes", "ถ้าหูฟังเปิดไม่ติด ให้ชาร์จไว้ 20 นาที", "หูฟัง เปิด ไม่ติด ชาร์จ 20 นาที", "耳机打不开时，先充电 20 分钟。", "耳机 打不开 充电 20 分钟"),
      S(2, [0.03, 0.96, 0.05], "Error E-24 means the left side lost its connection.", "error e-24 left side lost connection", "รหัส E-24 แปลว่าข้างซ้ายหลุดการเชื่อมต่อ", "รหัส e-24 ข้างซ้าย หลุด เชื่อมต่อ", "错误 E-24 表示左边断开了连接。", "错误 e-24 左边 断开 连接"),
      S(2, [0.03, 0.96, 0.05], "Error E-42 means the battery is too hot.", "error e-42 battery hot", "รหัส E-42 แปลว่าแบตเตอรี่ร้อนเกินไป", "รหัส e-42 แบตเตอรี่ ร้อน", "错误 E-42 表示电池过热。", "错误 e-42 电池 过热"),
      S(2, [0.02, 0.95, 0.15], "To start fresh, hold both buttons for 10 seconds.", "start fresh hold both buttons 10 seconds", "ถ้าจะเริ่มใหม่ กดสองปุ่มค้างไว้ 10 วินาที", "เริ่ม ใหม่ กด ปุ่ม ค้าง 10 วินาที", "想恢复初始状态，同时按住两个键 10 秒。", "恢复 初始 按住 键 10 秒"),
      S(3, [0.45, 0.6, 0.6], "The warranty lasts 2 years.", "warranty lasts 2 years", "ประกันมีอายุ 2 ปี", "ประกัน อายุ 2 ปี", "保修期是 2 年。", "保修期 2 年"),
      S(3, [0.5, 0.8, 0.1], "It covers faults, not drops or water.", "covers faults drops water", "ครอบคลุมของเสียจากโรงงาน ไม่รวมตกหรือโดนน้ำ", "ครอบคลุม ของเสีย โรงงาน ตก น้ำ", "它包括产品故障，不包括摔落或进水。", "包括 产品 故障 摔落 进水"),
      S(3, [0.3, 0.75, 0.35], "For a repair, open a ticket with the serial number.", "repair open ticket serial number", "ถ้าจะส่งซ่อม ให้เปิดเคสพร้อมหมายเลขเครื่อง", "ซ่อม เปิด เคส หมายเลข เครื่อง", "需要维修时，用序列号提交工单。", "维修 序列号 提交 工单"),
      S(3, [0.1, 0.6, 0.75], "A repair takes about 7 days.", "repair takes 7 days", "ซ่อมใช้เวลาราว 7 วัน", "ซ่อม ใช้เวลา 7 วัน", "维修大约需要 7 天。", "维修 需要 7 天"),
    ],
    questions: [
      { v: [0.03, 0.96, 0.05], need: [10], q: { en: "What does E-42 mean?", th: "E-42 คืออะไร", zh: "E-42 是什么意思？" }, w: { en: ["e-42", "mean"], th: ["e-42"], zh: ["e-42"] } },
      { v: [0.98, 0.08, 0.22], need: [1], q: { en: "How do I get a refund?", th: "ขอรีฟันด์ยังไง", zh: "怎么申请退款？" }, w: { en: ["get", "refund"], th: ["ขอ", "รีฟันด์"], zh: ["申请", "退款"] } },
      { v: [0.02, 0.97, 0.1], need: [8], q: { en: "They're dead. What now?", th: "มันดับไปเลย ทำไงดี", zh: "没反应了，怎么办？" }, w: { en: ["dead", "now"], th: ["ดับ"], zh: ["没反应"] } },
      { v: [0.1, 0.62, 0.74], need: [15], q: { en: "How long does a repair take?", th: "ซ่อมนานแค่ไหน", zh: "维修要多久？" }, w: { en: ["long", "repair", "take"], th: ["ซ่อม", "นาน"], zh: ["维修", "多久"] } },
      { v: [0.82, 0.22, 0.4], need: [0, 2], q: { en: "Can I return earbuds I opened, and until when?", th: "หูฟังแบบเสียบที่แกะแล้วคืนได้ไหม คืนได้ถึงเมื่อไร", zh: "拆开的入耳式耳机能退吗？最晚什么时候？" }, w: { en: ["return", "earbuds", "opened", "until", "when"], th: ["หูฟัง", "เสียบ", "แกะ", "คืน"], zh: ["拆开", "入耳式", "耳机", "退"] } },
      { v: [0.1, 0.75, 0.55], need: [7], q: { en: "My parcel arrived damaged.", th: "พัสดุมาถึงแล้วแต่เสียหาย", zh: "包裹送到时已经损坏。" }, w: { en: ["parcel", "arrived", "damaged"], th: ["พัสดุ", "ถึง", "เสียหาย"], zh: ["包裹", "送到", "损坏"] } },
      { v: [0.35, 0.25, 0.8], need: null, q: { en: "Do you have a shop in Phuket?", th: "มีหน้าร้านที่ภูเก็ตไหม", zh: "你们在普吉有门店吗？" }, w: { en: ["shop", "phuket"], th: ["หน้าร้าน", "ภูเก็ต"], zh: ["普吉", "门店"] } },
    ],
  };

  // sentences grouped into chunks of `size`, never across a section, each with its words and meaning
  root.HANDBOOK.chunks = function (size, lang) {
    const out = [];
    this.sections.forEach((_, sec) => {
      const ids = this.sentences.map((x, i) => i).filter((i) => this.sentences[i].sec === sec);
      for (let a = 0; a < ids.length; a += size) {
        const mine = ids.slice(a, a + size);
        out.push({ sec, ids: mine, words: mine.flatMap((i) => this.sentences[i].w[lang]), v: [0, 1, 2].map((d) => mine.reduce((s, i) => s + this.sentences[i].v[d], 0) / mine.length) });
      }
    });
    return out;
  };

  // The whole search: o = { q, how: "words" | "meaning" | "both", k, size, lang }
  root.HANDBOOK.search = function (o, LK) {
    const q = this.questions[o.q], chunks = this.chunks(o.size, o.lang);
    const words = LK.bm25(q.w[o.lang], chunks.map((c) => c.words)), meaning = chunks.map((c) => LK.cosine(q.v, c.v));
    const score = o.how === "words" ? words : o.how === "meaning" ? meaning : LK.fuse([LK.ranks(words), LK.ranks(meaning)]);
    const rank = LK.ranks(score);
    const top = chunks.map((c, i) => i).filter((i) => rank[i] && rank[i] <= o.k).sort((a, b) => rank[a] - rank[b]);
    const sent = top.flatMap((i) => chunks[i].ids);
    return { q, chunks, words, meaning, score, rank, top, sent, found: !!q.need && q.need.every((i) => sent.includes(i)) };
  };
})(typeof window !== "undefined" ? window : globalThis);
