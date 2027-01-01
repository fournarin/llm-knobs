# llm-knobs

บทเรียนแบบกดเล่นได้ ว่า LLM ทำงานจริงยังไง หมุนปุ่ม แล้วดูตัวเลขจริงขยับ

[English](README.md) · **ไทย** · [中文](README.zh-CN.md)

<p align="center">
  <img src="docs/home-th.png" width="720" alt="หน้าแรก มีรายชื่อ 18 บทอยู่ด้านข้าง และตัวอย่างโค้ดที่สุ่มคำถัดไป">
</p>

**[เปิดบทเรียนในเบราว์เซอร์ →](https://fournarin.github.io/llm-knobs/?lang=th)** ใช้บนมือถือได้ ไม่ต้องติดตั้งอะไร

**โมเดลนี้ใส่ GPU ของคุณได้ไหม** [เครื่องคำนวณ KV cache](https://fournarin.github.io/llm-knobs/lessons/02-kv-cache/?lang=th&m=qwen3-8b&gpu=4090&ctx=32768&n=4#calcBench) ตอบได้ทั้ง Llama, Qwen, Mistral, Phi และ Mixtral ที่ context ยาวเท่าไหร่ ผู้ใช้กี่คนก็ได้ และลิงก์จะจำค่าที่ตั้งไว้ ส่งให้คนอื่นดูต่อได้

แต่ละบทคือหนึ่งหน้า มีคำอธิบายสั้น ๆ มีเครื่องให้ลองหมุน และมีคำถามสัมภาษณ์ที่มักเจอในหัวข้อนั้น กราฟ ขนาด และความเร็วคำนวณสด ๆ จาก config ของโมเดลจริงและสูตรจากเปเปอร์ต้นฉบับ (บทที่ 1 มีทั้งคะแนนตัวอย่างที่เขียนขึ้นเองและค่าจริงจาก GPT-2 XL โดยบอกไว้ชัดว่าอันไหนเป็นอันไหน) ไม่มีภาพกราฟที่ก๊อปมาจากที่อื่น

หลังจากได้ลองหมุนแล้ว มีคำถามที่ตอบผิดจะบอกว่าพลาดตรงไหน และโค้ด Python สั้น ๆ ที่คัดลอกไปรันได้เลย หน้า[ทบทวนรวมทุกบท](https://fournarin.github.io/llm-knobs/review/?lang=th) สุ่มมาหกข้อจากทั้งคอร์ส ส่วน[คำศัพท์](https://fournarin.github.io/llm-knobs/glossary/?lang=th) รวมทุกคำไว้ที่เดียว

## บทเรียน

| | บท | อ่านจบแล้วตอบได้ว่า |
|---|---|---|
| 01 | [Temperature, top-k และ top-p](https://fournarin.github.io/llm-knobs/lessons/01-sampling/?lang=th) | ทำไม `top-p = 0.9` ค่าเดียวกัน พรอมต์หนึ่งเหลือ 3 token แต่อีกพรอมต์เหลือ 8 |
| 02 | [KV cache และ memory ของ GPU หายไปไหน](https://fournarin.github.io/llm-knobs/lessons/02-kv-cache/?lang=th) (มีภาพ cache แบบ 3 มิติ) | คำขอเดียวยาว 128k token กับ Llama 3.1 8B ใช้ memory เท่าไหร่ (cache 16 GiB มากกว่า weight ของมันเองที่ 15 GiB) |
| 03 | [Speculative decoding: เดาเร็ว ตรวจทีเดียว](https://fournarin.github.io/llm-knobs/lessons/03-speculative-decoding/?lang=th) | โมเดลเล็กทำให้โมเดลใหญ่เร็วขึ้น 2 ถึง 3 เท่าได้ยังไง โดยการแจกแจงความน่าจะเป็นของผลลัพธ์ยังเหมือนโมเดลใหญ่เป๊ะสักตัว |
| 04 | [Quantization: โมเดลเดิม แต่ใช้ bit น้อยลง](https://fournarin.github.io/llm-knobs/lessons/04-quantization/?lang=th) | ทำไม weight ใหญ่ตัวเดียวทำให้ตัวอื่นส่วนใหญ่ถูกปัดเป็นศูนย์ และฟอร์แมต 4 bit แก้ยังไง |
| 05 | [Mixture of experts: โมเดลใหญ่มาก แต่ใช้แค่ส่วนเดียวต่อ token](https://fournarin.github.io/llm-knobs/lessons/05-mixture-of-experts/?lang=th) | ทำไม Mixtral มีพารามิเตอร์ 46.7B แต่ใช้จริงแค่ 12.9B ต่อ token และจะเกิดอะไรขึ้นถ้าทุก token อยากไปหา expert ตัวเดียวกัน |
| 06 | [RoPE: โมเดลรู้ได้ยังไงว่า token แต่ละตัวอยู่ตรงไหน](https://fournarin.github.io/llm-knobs/lessons/06-rope/?lang=th) | ทำไม attention สนใจแค่ว่า token สองตัวห่างกันแค่ไหน และทำไมโมเดลที่เทรนมา 4,096 token ถึงหลงทางที่ 16,000 |
| 07 | [Prompt caching: ส่วนที่ซ้ำ จ่ายเต็มแค่ครั้งเดียว](https://fournarin.github.io/llm-knobs/lessons/07-prompt-caching/?lang=th) | ทำไมแค่ใส่วันที่ไว้บรรทัดแรก สิบคำขอที่ใช้แคชถึงแพงกว่าไม่ใช้ 11% แล้วจะลดให้เหลือ 22% ได้ยังไง |
| 08 | [ค้นเอกสารให้ RAG: หาหน้าที่ใช่ก่อนเขียนคำตอบ](https://fournarin.github.io/llm-knobs/lessons/08-retrieval/?lang=th) | ทำไมค้นด้วยคำแล้วหาเรื่องคืนเงินไม่เจอ ส่วนค้นด้วยความหมายสับสน E-42 กับ E-24 และจะแยกยังไงว่าการค้นผิดหรือโมเดลผิด |
| 09 | [Agent: พลาดทีละนิดกับพรอมต์ที่ยาวขึ้นเรื่อย ๆ](https://fournarin.github.io/llm-knobs/lessons/09-agents/?lang=th) | ทำไม agent ที่ทำถูก 95% ในแต่ละขั้นถึงทำงานจบแค่หนึ่งในสาม |
| 10 | [Evals: ดีขึ้นจริงหรือแค่โชคดี](https://fournarin.github.io/llm-knobs/lessons/10-evals/?lang=th) | พรอมต์ใหม่ได้คะแนนสูงกว่า 5 แต้มจาก 100 เทสต์ บ่อยแค่ไหนที่เป็นแค่โชค |
| 11 | [Token: ชิ้นส่วนที่โมเดลอ่านแทนตัวอักษร](https://fournarin.github.io/llm-knobs/lessons/11-tokens/?lang=th) | ทำไมประโยคเดียวกันภาษาไทยถึงแพงกว่าภาษาอังกฤษได้หลายเท่า |
| 12 | [Attention: คำหนึ่งมองคำอื่นยังไง](https://fournarin.github.io/llm-knobs/lessons/12-attention/?lang=th) | โมเดลรู้ได้ยังไงว่า “it” คือแมวในประโยคหนึ่ง แต่เป็นถนนในอีกประโยค |
| 13 | [ให้บริการหลายคนพร้อมกัน](https://fournarin.github.io/llm-knobs/lessons/13-serving/?lang=th) | ทำไมแอปแชตถึงช้าตอนคนเยอะ แล้ว GPU ตัวเดียวช่วยอะไรได้บ้าง |
| 14 | [ค้นหาเวกเตอร์เป็นล้าน](https://fournarin.github.io/llm-knobs/lessons/14-vector-search/?lang=th) | ทำไมค้นแค่ 1% ของเอกสารแล้วยังเจออันที่ใช่ |
| 15 | [LoRA: ส่วนเสริมเล็ก ๆ ของโมเดลใหญ่](https://fournarin.github.io/llm-knobs/lessons/15-lora/?lang=th) | ไฟล์ 10 MB เปลี่ยนวิธีเขียนของโมเดล 14 GB ได้ยังไง |
| 16 | [คำตอบที่โปรแกรมอ่านได้](https://fournarin.github.io/llm-knobs/lessons/16-structured-output/?lang=th) | ทำยังไงให้โมเดลตอบเป็น JSON ที่ถูกเป๊ะทุกครั้ง |
| 17 | [คิดให้นานขึ้น ลองอีกครั้ง](https://fournarin.github.io/llm-knobs/lessons/17-thinking/?lang=th) | ทำไมโมเดลเก่งขึ้นเมื่อตอบคำถามเดิมสิบรอบ |
| 18 | [ใส่ใน GPU ของฉันได้ไหม](https://fournarin.github.io/llm-knobs/lessons/18-sizing/?lang=th) | การ์ดที่มีอยู่รันโมเดลไหนได้บ้าง |

<p align="center">
  <img src="docs/lessons.jpg" width="720" alt="ฉาก 3D ของ 6 บทแรก">
</p>

บทที่ 01 ถึง 06 มีคลิปสั้นอยู่ใน [docs/clips](docs/clips) เอาไปโพสต์ที่ไหนก็ได้ และทุกเครื่องทดลองมีปุ่มคัดลอกลิงก์ที่จำค่าที่ตั้งไว้

<p align="center">
  <img src="docs/lesson-01-th.png" width="720" alt="บท 1.4 มีสารบัญด้านข้าง และวงล้อที่ช่องกว้างตามโอกาสของแต่ละคำ">
</p>

บทที่ 01 มีโค้ดที่แก้แล้วรันได้ในหน้า และมี[โจทย์สี่ข้อ](https://fournarin.github.io/llm-knobs/problems/?lang=th)ให้เขียนตัวสุ่มคำเอง โดยเทสต์รันในเบราว์เซอร์ของคุณ

<p align="center">
  <img src="docs/problem-th.png" width="720" alt="หน้าโจทย์ โจทย์กับตัวอย่างอยู่ซ้าย ช่องโค้ดอยู่ขวา และผลเทสต์ที่ไม่ผ่านพร้อมคำตอบที่ถูก">
</p>

## วิธีเปิด

```bash
git clone https://github.com/fournarin/llm-knobs
cd llm-knobs
open index.html        # macOS ถ้าเป็น Linux ใช้ xdg-open index.html ถ้าเป็น Windows ใช้ start index.html
```

เป็น HTML, CSS และ JavaScript ธรรมดา ไม่ต้องติดตั้ง ไม่ต้อง build ไม่ส่งข้อมูลออกเน็ต ไม่มีตัวติดตาม ใช้ออฟไลน์ได้ ภาพ 3 มิติใช้ [three.js](https://threejs.org) r147 (MIT) ซึ่งใส่มาใน [`assets/vendor`](assets/vendor) แล้ว จึงไม่ต้องโหลดจาก CDN ลากที่ภาพ 3 มิติเพื่อหมุนดูได้

<p align="center">
  <img src="docs/kv-cache.png" width="49%" alt="เครื่องคำนวณ KV cache แบบ 3 มิติ: Llama 3.1 8B บน RTX 4090 24 GB ที่ 32k token 4 คำขอ cache ต้องใช้ 16 GiB แต่ใส่ได้แค่ 74,079 token ข้าง weight 15 GiB ส่วนที่ใส่ไม่ได้เป็นสีแดง">
  <img src="docs/speculative.png" width="49%" alt="แข่ง speculative decoding: ใน 48 รอบของโมเดลใหญ่ แบบปกติได้ 48 token แบบ speculative ได้ 142 token">
  <img src="docs/quantization.png" width="98%" alt="เครื่องทดลอง quantization: weight 128 ตัวที่ 4 bit มีตัวผิดปกติใช้ scale ร่วมกัน 93 ตัวกลายเป็นศูนย์ ความคลาดเคลื่อนเฉลี่ย 66%">
</p>

## ตรวจตัวเลขยังไง

- คณิตศาสตร์ทั้งหมดอยู่ในไฟล์เดียวคือ [`assets/math.js`](assets/math.js) หน้าเว็บแค่วาดสิ่งที่ไฟล์นี้คืนมา
- ประโยคที่อ้างตัวเลขในเนื้อหาถูกเขียนเป็นเทสต์ใน [`tests/math.test.js`](tests/math.test.js) เช่น 128 KiB ต่อ token, 3.36 token ต่อรอบ, คำตอบที่ว่า temperature สูงเหลือ token มากกว่า และการเช็กว่า speculative sampling ให้การกระจายเท่าโมเดลใหญ่จริงจากการสุ่ม 200,000 ครั้ง
- ขนาดโมเดล (จำนวน layer, head, KV head, ขนาด head) มาจาก `config.json` ของแต่ละโมเดลบน Hugging Face
- ท้ายทุกบทมีรายชื่อเปเปอร์ พร้อมบอกว่าใช้สมการหรือหัวข้อไหน

```bash
node --test tests/*.test.js
```

บทที่ 01 เปิดมาด้วย logit ที่เขียนขึ้นเอง และในหน้าก็บอกไว้ชัด ส่วนพรอมต์ที่กำกับว่า GPT-2 XL ใช้ค่าจริงจากโมเดลนั้น ถ้าอยากเพิ่มอีก [`scripts/dump_logits.py`](scripts/dump_logits.py) ดึง logit ของคำถัดไปจากโมเดลบน Hugging Face ออกมาในรูปแบบเดียวกันได้

## ภาษา

ทุกหน้ามีปุ่ม EN / ไทย / 中文 มุมขวาบน ครั้งแรกจะเลือกตามภาษาของเบราว์เซอร์ ยินดีรับคำแปลภาษาญี่ปุ่นและเกาหลี

## ช่วยกันทำ

เจอตัวเลขผิดหรือประโยคที่ชวนเข้าใจผิด ช่วยเปิด issue แล้วชี้ไปที่เปเปอร์หรือแหล่งที่ขัดแย้งด้วย นี่คือการช่วยที่มีประโยชน์ที่สุด ดูวิธีได้ใน [CONTRIBUTING.md](CONTRIBUTING.md)

เสนอบทใหม่ก็ได้ บทที่ดีควรมีปุ่มเดียวที่หมุนแล้วเห็นอะไรที่คาดไม่ถึง

## แหล่งอ้างอิง

ดูรายการเต็มใน [README ภาษาอังกฤษ](README.md#sources) และท้ายแต่ละบท

## สัญญาอนุญาต

[MIT](LICENSE)
