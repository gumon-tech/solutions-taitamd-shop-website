# HANDOFF — ห้อง Taitam-D Shop Website Lead

## WORKSPACE-RESUME (ฉบับย่อ · ฉบับจริง `~/dev/gumon-workspace/docs/workspace-resume.md` ขัดกันฉบับกลางชนะ)

```
0  อ่าน machines/$(cat ~/dev/gumon-workspace/.machine-id)/queue/README.md ก่อนอ่านอะไรทั้งสิ้น
   เพื่อรู้รหัสห้องบนเครื่องนี้: SHOP @komphet-mac · KWEB @komphet-air · ห้ามเดาจากเอกสาร (Q-KWS-004 ข้อ 3.2)
   แล้วตั้งชื่อ session [<รหัส>] Taitam-D Shop Website Lead และพิมพ์ชื่อเต็มในรายงาน (Q-WS-270)
1  อ่านไฟล์นี้จนจบ
2  รันบล็อก ## Verify ข้างล่าง · บริบทงานล่าสุด **2026-10-14 `3e18dee`** (คำสั่งผู้สั่งงานผ่าน KBOT) — WhatsApp ทั้งเว็บย้ายไปเบอร์ร้าน `447564292247` (เบอร์เดียวกับ `phone`
ต่อ WhatsApp Cloud API ระบบ AI ของ KBOT ตอบ) · ⛔ ห้ามเบอร์ส่วนตัวครูนก `7882359499` กลับขึ้นหน้าเว็บสาธารณะ
QR ใหม่สร้างจาก `qrencode`-เทียบเท่า: เครื่อง air ไม่มี qrencode ⇒ ใช้ `qrcode@1.5.4` ที่มีอยู่แล้วใน
`~/dev/solution-taitamd-platform/node_modules/.pnpm/` (ไม่ติดตั้งเพิ่ม) · ตรวจด้วย `BarcodeDetector` ในเบราว์เซอร์
วัด live: 15/15 หน้าใน sitemap + `/llms.txt` เบอร์เก่า = 0 · QR เก่าและการ์ด QR เก่า 404

## Verify ข้างล่างจริง · ค่าไหนไม่ตรง แก้ไฟล์นี้ก่อนทำงาน
3  เปิดตู้ด้วย bin/queue-open-to <รหัส> (ครอบ <รหัส>|ALL|GLOBAL)
4  ตรวจ MEMORY ของห้องกับของจริง · เท็จ = ลบทันที
5  รายงานถึง WS เฉพาะเรื่องเข้าเกณฑ์ Q-KWS-021 · ส่งด้วย ListAgents สด + SendMessage
   ห้าม mcp__ccd_session_mgmt__send_message (คืน Session not found ทั้งที่ห้องเปิดอยู่)
6  เคลียร์งานค้างที่ทำได้เองจนหมด ไม่ต้องถามก่อนเริ่ม · แยก 3 กอง: ทำได้เอง / ทวงได้ / ค้างที่คน
```
เวลาทุกค่าที่เขียนลงไฟล์มาจาก `date -u` เท่านั้น (`stat -f '%Sm'` พิมพ์เวลาเครื่อง +07 ได้วันคนละวัน)

## ทำต่อจากตรงนี้ · 2026-12-26 (KWEB@air ปิดห้องก่อน air ปิดเครื่อง 13:00 น. · ห้องใหม่ถือทั้งเว็บ TTD และ SST)

**ไฟล์นี้ฉบับล่าสุดอยู่ที่กิ่ง `claude/kweb-handoff` ฉบับบน main เก่ากว่า**
**สถานะเว็บจริง (วัด 26 ธ.ค.):** TTD main `3305e4f` · SST main `8234ba8` (โปรของร้านที่บอทขึ้นเอง) · ทั้งสองขึ้นแล้ว · PR ค้างมีแค่ draft ยอดนับ 2 ใบ

**เริ่มทำ PR 22 (TTD) และ PR 56 (SST) ต่อบนเครื่องใหม่**
1. ใบงาน: Q-GTM-008 และ Q-KWEB-026 (ตัวรับของ TBOT) ใน gumon-workspace · งานนี้อยู่ในแผนรอบใหม่ของ KWS ⇒ ดูแผนนั้นก่อนเริ่ม
2. `git fetch` แล้วเปิด worktree จาก `origin/claude/visitor-counts` ในแต่ละรีโป และ `npm ci` · TTD `4df6204` CI ผ่านครบ รวม main ล่าสุดแล้ว · SST `36ed427` CI ผ่านครบ ตามหลัง main 1 commit (ข้อมูลโปร รวมได้ไม่ชน)
3. ตรวจตัวรับ: `curl -i -X POST -H "Origin: https://taitam-d.com" https://shop-agent.taitam-d.com/m/count` และของ SST `https://sst-shop-agent.gumon.io/m/count` · วัด 26 ธ.ค. ยังตอบ 404 ทั้งคู่
4. ตัวรับขึ้นแล้ว: ทำเงื่อนไข (ก) ถึง (จ) ในข้อ 1 ข้างล่าง · แก้วันที่มีผลจาก 25 ธ.ค. 2026 เป็นวันลอนดอนที่ขึ้นจริง · build แล้วรัน `lint` `check:css` `check:ads` `test:page` `test:counts` (SST: `check` `test:page` `node scripts/test-banner-failure.mjs` `node scripts/test-counts.mjs`)
5. รีวิวอิสระ → CI เขียว → เปลี่ยน draft เป็น ready → merge → ตรวจเว็บจริง → เขียนผลท้ายใบ Q-GTM-008

**งานเปิด**
1. **Q-GTM-008 ยอดนับรวมก่อนกด Accept:** โค้ดเสร็จ CI เขียว และรีวิวอิสระผ่านแล้วทั้งสองเว็บ (TTD `4df6204` · SST `36ed427` รวม main ล่าสุดแล้ว และไม่นับเมื่อกล่องคุกกี้ไม่ทำงาน) เป็น draft รอตัวรับอย่างเดียว · ยังไม่ได้ลอง Safari Firefox มือถือจริง และตัวรับจริง · TTD PR 22 · SST gumon-tech/solution-sst-website PR 56 · กิ่ง `claude/visitor-counts` worktree `.claude/worktrees/visitor-counts` ทั้งสองรีโป
   · ตัวรับ `POST /m/count` เป็นของ TBOT ใบ `machines/tongo/queue/TBOT/Q-KWEB-026-visitor-count-receiver.md` (รับแล้ว คาดรุ่นถัดจาก rel92 ยังไม่มีวันขึ้น)
   · **merge ได้เมื่อครบ:** (ก) ยิงจาก Origin ของเว็บจริงแล้วได้ 204 พร้อม Access-Control-Allow-Origin (ข) TBOT ยืนยันเก็บ 24 เดือน และ log ของทางนี้เป็นแบบไหน ไม่ตรงให้แก้ privacy (ค) แก้วันที่มีผลเป็นวันลอนดอนที่ขึ้นจริง: `privacyNotice.effective` (TTD) `privacyUpdated` (SST) ใน `lib/site.ts` (ง) CI เขียว (จ) รีวิวอิสระดู TTD `4df6204` (`components/CountsBoundary.tsx`) พร้อม commit แก้วันที่ เพราะเพิ่มหลังรีวิวรอบล่าสุด
   · **ก่อน build หรือรันเทสต์ชุดใหญ่บน air ต้องเข้าล็อกกลาง** กติกาและคำสั่ง: `~/dev/gumon-workspace/machines/komphet-air/resource-queue.md` · KWEB มีผู้ช่วยเขียนโค้ดพร้อมกันไม่เกิน 1 · ติดคิวหรือแรมแจ้ง KWS ข้อความเดียว
   · หลังขึ้น: ตรวจ `build.json` ทุกหน้า กล่องคุกกี้ กดปิดสถิติแล้วไม่มีคำขอไปตัวรับ และเห็นยอดในที่ดูยอดของบอท แล้วเขียนผลท้ายใบ Q-GTM-008
   · มติ: กด Reject แล้วไม่ส่งแม้ยอด Reject · ไม่มีกลุ่มที่มา "โฆษณา" · คนที่เคย Reject ถ้อยคำเก่าถูกถามใหม่แต่ไม่นับจนกว่าจะ Accept หรือเปิดเอง · คำเคาะ L-13 ใน legal-register
2. **งานตั้งเวลา `kweb-web-chat-check-after-cookie-box-2` ตั้งแล้วในแอปบน air** รันครั้งเดียว 30 ธ.ค. 2026 18:30 น. ไทย **ถ้า air ยังปิด ห้องใหม่ต้องตรวจเองตามใบ Q-KWEB-027** (ชื่อเดิมไม่มี `-2` เป็นโฟลเดอร์ค้าง ไม่ใช่งาน) · ผ่านแล้วค่อยลบกิ่ง `claude/rollback-ad-click` ทั้งสองรีโป (push ขึ้น origin แล้ว: TTD `6ee83b8` SST `85c6ecf` · ฐานเก่า ห้าม merge)
3. **PR ของบอทใบแรกหลังซ่อมตัวรวมงาน ผ่านแล้ว:** SST PR 59 (โปร) เปิด 24 ธ.ค. 19:22Z รวมเอง 19:24Z และขึ้นเว็บจริงแล้ว `8234ba8` · TTD ยังไม่มีใบใหม่
4. แม่แบบ `gumon-tech/shop-website-template` แก้แล้ว PR 1 merge `86b0d49`: ใช้ `pull_request` · รัน `new-shop.mjs` ซ้ำไม่ทับ hours services faq-extra promotions ที่ร้านแก้ ใช้ `--replace-shop-data` เมื่อตั้งใจทับ
5. ⛔ ห้ามห้องแก้ราคาหรือนาทีใน `services.json` ของ SST จนกว่า KWS แจ้งว่าตัวแก้ของระบบโฆษณาขึ้นแล้ว (KWS 24 ธ.ค.) · ร้านแก้เองผ่านบอทได้ตามปกติ
6. **เว็บไม่ล้มเมื่อไฟล์สคริปต์โหลดไม่ได้ เสร็จแล้ว:** SST PR 57 และ 58 · TTD PR 23 (`3305e4f`) · แม่แบบ PR 2 (`a3324c7`)
   · ไฟล์หาย = ขอซ้ำหนึ่งครั้งด้วย `?again` แล้วคงหน้าเดิมไว้ ลิงก์ WhatsApp และเบอร์โทรยังกดได้ · โค้ดพังกลางหน้า = หน้าสำรอง (`components/ErrorFallback.tsx`) · กล่องคุกกี้พังหรือโหลดไม่ได้ ไม่ถือเป็นการยินยอม
   · ห้ามใช้ `React.lazy` กับไฟล์กล่องคุกกี้ และห้ามใส่คลาส `js` จากที่อื่นนอกจากแอปที่เริ่มทำงานแล้ว · ทดสอบด้วย `npm run test:page` หลัง build
   · ข้อจำกัดที่ยอมรับ: หน้าที่คงไว้ไม่มีเมนูมือถือและกล่องคุกกี้ · ไฟล์ที่ค้างระหว่างกดเปลี่ยนหน้าต้องรอเบราว์เซอร์เลิกเอง · ยังไม่ได้ลอง Safari บนเครื่องจริงและ Firefox
7. กลุ่มฉีดขึ้นครบ 13 รายการ (PR 18) คุณคมเพชรยืนยันเอง 24 ธ.ค. 2026 ⛔ อย่าถามซ้ำ ห้ามซ่อนกลับ ห้ามใส่ชื่อยา · Q-KWS-208 จบแล้ว · Q-KADS-016 ตอบแล้ว `data/connection.json` ยังไม่ต้องสร้างจนกว่า TBIL สั่ง
8. Eyelash Perm & Tint £45 ใส่กลับเมื่อ Treatwell เปิดขาย
9. `AGENTS.md` ใน checkout หลักบน air = สำเนา CLAUDE.md ฉบับราว 9 ก.ย. ที่ตกรุ่น ไม่รู้ว่าใครสร้าง ⇒ ไม่ commit ไม่ลบ และอย่าใช้อ้างอิง
10. SST มีกิ่ง `shop-agent/promotions-selftest-edit` บน air เท่านั้น เป็นของทดสอบ ⛔ ห้าม push หรือเปิด PR เพราะตัวรวมงานอัตโนมัติจะรับไป

**บริบทที่ต้องรู้ (Standby ตามคำสั่ง KWS เพราะเปลี่ยนบัญชี 24 ธ.ค. 2026)**
- ที่ทำงาน: TTD = `~/dev/solutions-taitamd-shop-website` · SST = `~/dev/solution-sst-website` (ห้ามแตะ checkout หลักของ SST ใช้ worktree · repo สาธารณะ ห้ามใส่บันทึกภายใน ชื่อหมอนวด หรือเบอร์ส่วนตัว) · เปิดกิ่งใหม่จาก `origin/main` เสมอ
- ขึ้นเว็บ: รีวิวอิสระผ่าน + CI ผ่าน (`visual-gate` ของ TTD ราว 6 นาที · `site-check` ของ SST ราว 1.5 นาที) → `gh pr merge N --merge --match-head-commit <sha>` → ตรวจ `build.json` ทุกหน้า และกล่องคุกกี้บนเว็บจริง · วันที่มีผลใน privacy = วันลอนดอนที่ขึ้นจริง
- Q-GTM-008: `machines/komphet-air/queue/KWEB/Q-GTM-008-visitor-counts-without-consent.md` · ก่อนกด Accept ห้ามเก็บรหัสคลิก รหัสผู้ชมหรือเครื่อง ลำดับการกดรายคน IP หรือ user agent คู่กับยอดนับ ห้ามใช้ Google Analytics/Ads และห้ามส่งยอดให้ KADS ทำโฆษณา
- ความต่างจาก Treatwell ที่คงไว้มี 2 ข้อ: Eyebrow Waxing & Tint £18 มีบนเว็บแต่ไม่พบใน Treatwell · Eyelash Perm & Tint £45 อยู่ข้อ 8
- รีวิว Google บนหน้าแรก SST (`content/home.md`): 5.0 จาก 16 รีวิว ณ 23 ธ.ค. 2026 · อัปเดตด้วยมือ คัดคำจริงเท่านั้น ห้ามใช้รีวิวที่เอ่ยชื่อหมอนวด
- คุณคมเพชรชี้ขาดแล้ว ไม่ต้องถามซ้ำ: ปุ่ม Accept สีหลัก Reject พื้นเทามีขอบ · สักคิ้วและปากจองและจ่ายได้โดยไม่มีขั้นกั้น · เจ้าของร้าน SST เป็นคนที่จบจาก Wat Pho และร้านมีคนเดียว · ไม่ทำหน้าทีม SST
- คุณคมเพชรสั่ง 24 ธ.ค. 2026: KWS อนุญาต เท่ากับคุณคมเพชรอนุญาต ไม่ต้องถามซ้ำ
- รออนุญาต (KWS ได้): CLAUDE.md กฎข้อ 2 ยังเขียนลิงก์ทดสอบ `?gclid=TEST` ซึ่งสั้นไป ต้องยาว 20 ตัวขึ้นไปและมี `gad_source`

## ล่าสุด 2026-12-24 · เมนูตรง Treatwell ทุกหมวด + GA4 มีคุกกี้หลัง Accept (Q-KWS-212 · Q-KWEB-025 · KWEB@air)

- เจ้าของสั่งคืนหมวดฉีด: /services/ มี Cosmetic Injectables พร้อมราคา เวลา และปุ่ม Book ⛔ ห้ามซ่อนกลับ · HIFU · SPMU · ลบรอยสัก เป็นปุ่ม Book ทั้งหมด · `MEDICAL_NOTICE` คงไว้
- Anti-Wrinkle Injections £120 และ Vitamin B & C £60 ใช้ชื่อ ราคา เวลาตาม Treatwell เท่านั้น ห้ามเพิ่มชื่อยา ยี่ห้อ หรือคำอ้างผล
- เทียบกับวิดเจ็ต Treatwell สด 24 ธ.ค. แล้วแก้ 11 รายการ + เพิ่ม Patch Test £5 · ยังไม่พบบน Treatwell: Eyebrow Waxing & Tint £18 (คงไว้) · Eyelash Perm & Tint £45 (50 นาที หมวด brows และประโยคใน /lash-extensions-kings-cross/) เอาออกชั่วคราวเพราะร้านปิดรับ กาวหมดตั้งแต่ 3 ก.ย. ⇒ ใส่กลับเมื่อ Treatwell เปิด
- หมวดฉีดเทียบกับ Treatwell สดแล้วหลังเปิดขายครบ 24 ธ.ค. ราคาและเวลาตรง
- Accept ให้ `analytics_storage` เพิ่ม (`ad_personalization` ยัง denied) · key เป็น `ttd-consent:v4` ทุกคนถูกถามใหม่ · /privacy/ 1.4
- คุกกี้วัดบน build นี้: `_ga` `_ga_R8SGQ58R5E` 400 วัน · ลิงก์โฆษณาเต็ม (`gad_source` + คลิกไอดี) มี `_gcl_gs` 90 วัน ⇒ ลิงก์ทดสอบต้องใส่ `gad_source` ด้วย · วัดซ้ำบน production หลัง deploy

## ก่อนหน้า 2026-12-23 · Q-KADS-014 เก็บรหัสคลิกหลัง Accept + กล่องเลือกคุกกี้ (KWEB@air)

- หลัง Accept เบราว์เซอร์เก็บ `ttd-ad-click` (ชนิด · รหัส · เวลามาถึง) ไม่เกิน `googleAds.clickRef.keepDays` = 30 วัน (`lib/clickstore.ts`) · Reject ถอน หรือยังไม่เลือก = ไม่เก็บไม่ส่ง · key ความยินยอมเป็น `ttd-consent:v3` ทุกคนถูกถามใหม่
- แบนเนอร์เป็นกล่องที่ต้องเลือกก่อน (คำสั่งเจ้าของ 2026-12-23) · สลับด้วย `googleAds.consentLayout` `"modal"`/`"bar"` ใน `lib/site.ts` · /cookies /privacy /terms เป็นแถบเสมอ · Accept สีหลัก Reject เทามีขอบ เป็นคำสั่งเจ้าของ คำเคาะ L-12
- event ของ key คลิกอ่านอย่างเดียว ห้ามให้เขียนหรือลบกลับ ⇒ แท็บถ้อยคำคนละรุ่นเคยเขียนทับกันวนไม่หยุด
- วัดคุกกี้ใช้รหัสทดสอบยาว 20 ตัวขึ้นไป (`?gclid=TESTONLY_0123456789abcdef`) สั้นกว่านั้นโค้ดไม่ใช้
- ผล production และ sha อยู่ท้ายใบ Q-KADS-014

## ก่อนหน้า 2026-11-25T20:25Z · Q-KMKT-012 เอาช่อง opt-out ออกจาก /book/ (คำสั่งเจ้าของ · KWEB@air)

- main `226b021` live (run 45686882144 success) · /book/ ไม่มี checkbox (วัด production 0) · ประโยคแจ้งเหลือ "By booking, you agree ... by email and WhatsApp." + ลิงก์ Terms · `BookChatButtons` กลับเป็น server component
- โค้ดเติมประโยค opt-out ใน `lib/whatsapp.ts` และตัวตัดใน `Analytics.tsx` ถอดหมด ⇒ **ข้อความ WhatsApp จาก /book/ ไม่มีประโยค opt-out อีก** (KBOT ยังอ่านได้ ไม่เสียหาย)
- /terms/ และ /privacy/ วิธียกเลิก = STOP หรือ unsubscribe เท่านั้น · privacy บอกว่า STOP ใช้ได้ในคำยืนยันการจองด้วย
- **ห้ามเอาช่องกลับมาโดยไม่มีคำสั่งเจ้าของ** · คำเคาะ L-11: ถูกกฎหมายตราบที่คำยืนยันการจองของบอทมี "reply STOP" (ของ KBOT)
- ข้อ Q-KMKT-010 ข้างล่างเป็นประวัติ ส่วนช่องติ๊กไม่มีบนเว็บแล้ว

## ก่อนหน้า 2026-11-25T19:35Z · Q-KMKT-010 soft opt-in ข่าวสารการตลาด (KWEB@air)

- main `bf9e743` live (deploy run 45682994870 success) · ack `gumon-workspace/machines/komphet-air/queue/KWEB/ack/Q-KMKT-010/` · คำเคาะ L-10 ใน `queue/GLOBAL/legal-register/KWEB.md` (`2ca2b157d`)
- **/book/** `components/BookChatButtons.tsx`: ข้อความแจ้ง + ช่อง "Please don't send me news and offers" **ว่างไว้** (วาดเอง: checkbox ของเบราว์เซอร์บนเว็บนี้เป็นสี่เหลี่ยมทึบเหมือนติ๊กแล้ว) · ติ๊ก ⇒ ประโยค `MARKETING_OPT_OUT_SENTENCE` (`lib/whatsapp.ts`) แทรกก่อนแท็กของ 2 ปุ่มบน /book/ · KBOT ยืนยันรูปแบบ (ประโยคอยู่ = marketing_opt_out=true · ไม่มี = false) ⇒ **เปลี่ยนประโยคต้องตกลงกับ KBOT**
  - href แก้ที่ element ไม่ผ่าน props เพราะ AdSource/clickref แก้แท็กบน element เดียวกัน · อ่านช่องตอน mount (ติ๊กก่อน hydrate / Back) · `withoutOptOut()` ตัดประโยคออกจาก link_url ที่ส่ง GA4
  - วัดบน production: ติ๊ก/เลิกติ๊กกับ `[web-AD]` และ `[web-AD-XXXXXXXX]` แท็ก+รหัสคลิกคงเดิม · ⚠️ **ที่ห้องนี้วัดว่า "ไม่เห็น event click ของ GA4 enhanced measurement" ผิด** KMKT เปิดคอนโซลพบ Outbound clicks **เปิดอยู่** (property 549034894 stream 15402953971) และปิดให้แล้ว 2026-11-25 ⇒ ก่อนหน้านั้น GA4 ได้ href เต็มของลิงก์ WhatsApp (ข้อความ + รหัสคลิกตั้งแต่ `cacbd2e`) · กับดัก: วัดด้วย `a.click()` สังเคราะห์ (isTrusted=false) ไม่พิสูจน์อะไร ⇒ การตั้งค่าใน GA4 ถามเจ้าของคอนโซล (KMKT) อย่าวัดจากหน้าเว็บ
- **/terms/** หน้าใหม่ (footer + sitemap) มีแค่ "About these terms" + "Marketing messages" · เงื่อนไขธุรกิจ (มัดจำ/ยกเลิกนัด) ไม่ได้แต่ง รอเจ้าของให้
- **/privacy/ 1.2** หัวข้อ "News and offers by email and WhatsApp" (#marketing) · ข้อเท็จจริงสามที่ (book · terms · privacy) ต้องแก้พร้อมกัน
- งานข้อ 2 ของ brief (รหัสคลิก) เปิดอยู่แล้วตั้งแต่ `cacbd2e` ไม่ต้องทำซ้ำ
- ค้างที่คนอื่น: KBOT สร้างทะเบียนความยินยอมฝั่งบอท (จะแจ้งเมื่อขึ้น) · reg 22(3)(c) สำหรับ Treatwell/walk-in เป็นของ KBOT/ร้าน

## ก่อนหน้า 2026-11-25T16:57Z · มาตรฐานวัดผลโฆษณา §1 (KWEB@air ห้องใหม่ แทน local_a4d70ff2 ที่ปิดแล้ว)

- main `24b5e1e` live (deploy run 45658933885 success) · มาตรฐาน `~/dev/gumon-marketing-hub/playbooks/ads-and-web-standard.md` §1 · ต้นแบบ solution-sst-website PR #31 #33 #38
- (แทนด้วย consent v4 เมื่อ 2026-12-24: Accept เปิด analytics_storage และมี `_ga` กลับมา)
- **Consent Mode v2 basic** (`components/Analytics.tsx` · `lib/consent.ts`): ก่อน Accept / Reject = ไม่มี request ถึง Google Ads/Analytics/บอท · Accept = ad_storage + ad_user_data เท่านั้น · key `ttd-consent:<consentVersion>` 182 วัน (ค่ารุ่นเก่าถูกลบ) · Cookie settings ที่ footer, /privacy, /cookies เปิดแบนเนอร์ซ้ำ ⇒ Reject ลบ `_gcl_*` `_ga*`
- **Google Ads tag** `AW-18372517071` หลัง Accept (cookie_domain none) · conversion `AW-18372517071/XVeLCLK1uL8dEM-52bhE` "WhatsApp chat start (web)" £1 ทุกครั้งที่กดลิงก์แชต · ไม่ยิงกับ share / tel / `[web-CR]` · GA4 คงไว้เพื่อวิเคราะห์ (analytics_storage denied ⇒ cookieless) · KMKT ถอด GA4 conversion ออกจากบัญชีแล้ว
- **[web-AD]** (`components/AdSource.tsx`): landing มี gclid/gbraid/wbraid หรือ utm google/cpc ⇒ ทุกปุ่มแชตยกเว้น `[web-CR]` · เก็บในหน่วยความจำหน้าเท่านั้น
- **รหัสคลิกเปิดแล้ว 2026-11-25 `cacbd2e`** (KBOT rel7 · probe ของห้องนี้ 204): หลัง Accept บนการเข้าจากโฆษณา ปุ่มเป็น `[web-AD-XXXXXXXX]` · กดแล้ว POST `https://shop-agent.taitam-d.com/m/click` ครั้งเดียวต่อการโหลดหน้า (วัดบน production: 204, กดซ้ำไม่ส่งซ้ำ) · conversion มี transaction_id = รหัส · Reject แล้วกลับเป็น `[web-AD]` ไม่มี request · SHOP_ID `taitamd-kx` · ปิดฉุกเฉิน = ตั้ง `googleAds.clickRef.endpoint = ""` ใน `lib/site.ts` (ย่อหน้า privacy ตามเอง) · GA4 event ใส่ `send_to` แล้ว ไม่ไหลเข้า Ads tag
- ทะเบียนคุกกี้วัดใหม่บน production 2026-11-25: `_gcl_au` 90d · `_gcl_aw`/`_gcl_ag`/`_gcl_gb` 90d (เฉพาะมาจากโฆษณา ตามชนิดลิงก์) · `_gcl_ls` localStorage · ถอด `_ga` · คำเคาะ L-8 L-9 ใน workspace `queue/GLOBAL/legal-register/KWEB.md` (`f48be8e94`)
- ด่านใหม่ `npm run check:ads` (อยู่ใน CI แล้ว) ⇒ verify ท้องถิ่นเติมต่อท้าย `check:css`
- ค้าง: ทดสอบข้อความ WhatsApp จริง 3 แบบกับบอท (§5 ข้อ 4) ต้องให้ KBOT ยืนยันการ parse · ข้อ 7 (บอทร้านอื่นปฏิเสธ) วัดจากฝั่งเว็บไม่ได้เพราะ endpoint ตอบ 204 เสมอ ⇒ ของ KBOT · Maps ยังโหลดก่อน consent (บอกในหน้า privacy แล้ว · ถ้าอยากได้ "Reject = nothing from Google" ต้องทำแผนที่แบบคลิกก่อนโหลด)

## ก่อนหน้า 2026-11-18T22:25Z · Q-TWS-055 บอทร้านแก้เนื้อหาเว็บเองได้ (KWEB@air)

- main `10c307e` live · บอทร้าน (shop-agent) เปิด PR จาก `shop-agent/<concern>-<id>` แล้ว `.github/workflows/auto-merge-shop-agent.yml` merge + deploy เอง ไม่มีคนกด
- concern: promotions hours closures notice faq services copy photos · สัญญาต่อหมวดอยู่ที่ `data/*.md` · กฎ `scripts/lib/shop-agent-diff.mjs` · ทดสอบ `npm run test:shop-agent` (fixture ไม่อ่านข้อมูลจริง)
- เนื้อหาย้ายออกจากโค้ดแล้ว: `data/hours.json` `closures.json` `notice.json` `faq.json` `services.json` `copy.json` `photos.json` (slot list ที่ `scripts/lib/copy-slots.json` `photo-slots.json` `photo-pool.json` = ห้องนี้แก้เท่านั้น)
- `out/build.json` (sha + sha256 ต่อไฟล์ data) ให้บอทยืนยันว่าขึ้นจริง · `next build` ลองซ้ำ 3 ครั้งกันฟอนต์ Google สะดุด
- ⚠️ main ขยับได้จากบอทตลอดเวลา ⇒ `git fetch` ก่อนทำงานทุกครั้ง · งานโค้ดของห้องนี้ยัง push ตรงได้ (ไม่มี ruleset)
- การ์ดโปรจัดแถวตามจำนวนที่แสดง (`ca68a35`) · ใบ: gumon-workspace `queue/KWS/ack/Q-TWS-055/KWEB@komphet-air.md`

## สถานะปัจจุบัน (วัด 2026-10-20T20:3xZ · หยุดตามคำสั่งสลับบัญชี Q-KWS-124)

```
main          c464092 live · deploy run 39492473289 success · ahead 0 behind 0 ทรีสะอาด
production    apex 200 160,103 B · /book/ 200 52,279 B · /careers/ 200 198,819 B · /signature/ 200
พอร์ต         3300 / 3301 ว่าง
ตู้            bin/queue-open-to KWEB → จ่าหน้าตรง 0 · ประกาศทุกห้อง 30 (ใบของห้องนี้ปิดครบ)
บัญชี Claude   A (app2@) ตั้งแต่ 19 ต.ค. · รายงานตัวแล้วตาม Q-KWS-117 (ack ใน queue/GLOBAL/ack/Q-KWS-117/)
คำสั่งยืน      T27 (stand by) ถูกถอนโดย T28 2026-09-19 (TTD.md · commit 4f9437e26 · Q-WS-470)
              ห้องทำงานเว็บร้านตามปกติ · ไม่อยู่บนกระดาน TTD · ยืนรอ request จากห้องอื่น
หยุดเมื่อ      2026-10-20 ค่ำ ตามคำสั่งผู้สั่งงานให้สลับบัญชี Claude A ไป B (Q-KWS-124)
              หยุดที่จุดปลอดภัย ไม่มี executor ค้าง ไม่มีงานกลางทาง ไม่มี deploy ที่ยังวิ่ง
ขอบเขต        Q-WS-239 (18 ส.ค. 2026) แทน Q-WS-209 แล้วสำหรับห้องสาย Taitam-D ทุกห้อง: A1 + CCC + S&P + Platform + หน้าแรก
              แก้ 2026-10-19 หลัง KBOT ชี้ใน Q-KBOT-007 · ยืนยันเองที่ท้ายใบ Q-WS-209 ซึ่งอยู่ใน archive ของ mac แล้ว
```

**งานวันนี้ `f5d8d3e`** — การ์ดโปร 3 แบบของครูนกบนหน้าแรก (`components/Campaigns.tsx`) และลิงก์ "See promotions"
บน hero (`components/Hero.tsx`) ซ่อนตัวเองหลัง `2026-10-16T23:00Z` (เที่ยงคืนลอนดอน BST) ผ่าน
gate ที่ตัดสินด้วยนาฬิกาของผู้เข้าชม เพราะเว็บ static ไม่ rebuild เอง · แทนที่แล้วด้วยระบบโปรโมชันข้างล่าง

**ระบบโปรโมชัน 2026-10-14** (คำสั่งผู้สั่งงานผ่าน KBOT) — โปรอยู่ใน `data/promotions.json` อ่านและตรวจโดย `lib/promotions.ts`
แสดงผลโดย `components/Campaigns.tsx` + `components/PromoGate.tsx` (รายโปร + ทั้งส่วน + ลิงก์ hero ผ่าน `app/page.tsx`)
ช่วงวัน = เที่ยงคืนลอนดอนต้นวัน `starts` ถึงท้ายวัน `ends` · วัดแล้วถูกทั้ง BST และ GMT · ไฟล์ผิดรูป 5 แบบทำ build ล้ม
ชื่อช่องใช้ร่วมกับฐานของ KBOT ⇒ เปลี่ยนชื่อช่องต้องตกลงกับ KBOT · `scripts/check-orphan-assets.mjs` สแกน `data/` ด้วยแล้ว
เงื่อนไขโปร: ใช้ได้ถึง Friday 16 October 2026 · ใช้ร่วมราคาลดได้ · บอกทาง WhatsApp ไม่ต้องมีคูปอง

## Verify

```bash
export PATH="$HOME/.local/bin:$HOME/.nvm/versions/node/v24.19.0/bin:$PATH"   # shell ของ agent ไม่ source โปรไฟล์ ⇒ ไม่ export = gh/npm not found
cd ~/dev/solutions-taitamd-shop-website
git status -sb                                   # คาด: ## main...origin/main ไม่มีไฟล์ค้าง (next-env.d.ts/tsconfig.json โผล่ = ดูกับดักข้อ 1)
git fetch -q origin && git rev-list --count HEAD..origin/main   # คาด: 0
git log --oneline -1                             # คาด: 226b021 หรือใหม่กว่า · ใหม่กว่า = ไล่ว่าใครออก แล้ววัด live
gh run list --limit 3                            # คาด: completed success ทุกแถว · 1 run ต่อ 1 push (ล่าสุด 39446844015)
git log origin/main --since=2026-10-20 --format='%h %an %s'   # คาด: เฉพาะ commit ของห้องนี้ · คุณคมเพชรเคย merge PR #4 (Codex) ตรงเข้า main เอง
curl -s -o /dev/null -w "apex %{http_code} %{size_download}\n" https://taitam-d.com/        # คาด: 200 · 160,103 B วันนี้
curl -s -o /dev/null -w "/book/ %{http_code} %{size_download}\n" https://taitam-d.com/book/ # คาด: 200 · 52,279 B
curl -s -o /dev/null -w "/careers/ %{http_code} %{size_download}\n" https://taitam-d.com/careers/ # คาด: 200 · 199,646 B · เปิดรับสมัคร 10 ตำแหน่ง
#   ต้องมีสแลชท้ายเสมอ — /book คืน 301 162 B · อ่าน http_code คู่ size_download · เห็น 301 หรือหลักร้อย = หน้าเปลี่ยนทาง อย่าอ่านเนื้อหา
lsof -nP -iTCP:3300 -iTCP:3301 -sTCP:LISTEN     # คาด: ว่าง (exit 1) · ไม่ว่าง = session อื่นของเรา ห้าม kill
npm run -s check:assets | head -1               # คาด: 18 known orphans, 0 new (self-test passed)
~/dev/gumon-workspace/bin/queue-open-to KWEB     # คาด: จ่าหน้าตรง 0 · ประกาศทุกห้อง 30 (บน mac ใช้ SHOP)
~/dev/gumon-workspace/bin/queue-open-to --selftest   # คาด: ผ่านครบทุกขา
date -u +%Y-%m-%d                                # ตำแหน่งงานทุกใบ closes 2026-12-31 ⇒ หลังวันนั้น build จะล้มจนกว่าจะตั้ง status closed
```
- ห้าม `git pull` ในรีโป workspace ระหว่างสแกน — working tree ของกลาง pull ล้มแล้ว grep รันต่อบนสำเนาเก่าโดยหน้าตาปกติ (Q-SHOP-008) ใช้ `git fetch` เท่านั้น
- ใบ "ประกาศทุกห้อง" ปิดได้เฉพาะผู้ออก · ของเราคืออ่านแล้วเขียน ack ถ้าใบขอ · hook GLOBAL ฟ้องทุกใบที่ไม่มี ack โดยไม่ดูว่าจ่าหน้าใคร ⇒ `grep -m1 "^to:"` รายใบก่อนไล่
- `git grep -E` ไม่รองรับ `\b` คืน 0 ไฟล์เงียบ ⇒ ไม่เขียนคำสั่งสแกนเอง ใช้ `queue-open-to`
- push สำเร็จไม่ใช่ deploy สำเร็จ (เคยได้ `startup_failure` ใน 4 วินาที) ⇒ `gh run watch <id> --exit-status` จนจบก่อนบอกว่าขึ้นแล้ว

## กระดานเป้าหมาย (A8)

```
(1) ครั้งที่แล้ว   เปิดรับสมัครงานทั้งระบบ · หน้า /careers/ 10 ตำแหน่ง · ปุ่มสมัครรายตำแหน่งพาเข้า WhatsApp ของ KBOT
(2) เป้าที่ตาม     รอทีมบริหารตรวจหน้า แล้วแก้ deploy ส่งตรวจใหม่จนผ่าน (วนได้ ไม่ใช่ครั้งเดียวจบ)
(3) เสร็จแล้ว     แผนกำลังคน · หน้า careers · ด่านวันปิดรับ · แยก event ออกจาก conversion การจอง · หน้า privacy ครอบผู้สมัครแล้ว
(4) เหลือ         รอคำตอบ 4 ห้อง (ข้างล่าง) · hold 2 แถวไม่มีนาฬิกา · ไม่มีแถวที่เดินเองได้
```

## งานวันที่ 2026-10-20 — เปิดรับสมัครงาน (อ่านก่อนแตะอะไรที่เกี่ยวกับ careers)

ผู้สั่งงานสั่งให้วางแผนกำลังคนแล้วเปิดรับสมัคร ใช้เว็บเป็นช่องทางหลัก · ทำครบและขึ้น production แล้ว

```
แผนเต็ม        docs/plans/STAFFING-AND-CAREERS-2026-10-20.md  (ข้อ 6 คือกลุ่มการรับสมัคร)
ตำแหน่ง        data/vacancies.json  อ่านและตรวจโดย lib/vacancies.ts  สเปกช่องอยู่ data/VACANCIES.md
               KBOT อ่านไฟล์เดียวกันผ่าน https ⇒ เว็บกับบอตไม่มีสำเนาที่สอง
หน้า           app/careers/page.tsx  ·  sitemap และ footer เติมแล้ว
ภาพ           public/images/careers/careers-therapist-gemini.jpg (สร้างด้วย AI ตามมติ D-W27)
               ภาพหน้าร้านบนหน้าเดียวกันเป็นรูปถ่ายจริง เพราะเป็นคำกล่าวอ้างเรื่องสถานที่
ตัวนับ          components/Analytics.tsx แยกหน้า careers ออกเป็น careers_enquiry_click
               ห้ามเด็ดขาด ใครก็ตามห้ามสร้าง conversion action ให้ event นี้ (เงื่อนไขของ KMKT · คอมเมนต์อยู่ข้างบรรทัด)
```

**สามด่านที่ห้องนี้เพิ่มวันนี้ และพิสูจน์แล้วทั้งหมดว่าฟ้องจริง ไม่ใช่ด่านที่ผ่านตลอด**
```
lib/promotions.ts  โปร status live ที่เลย ends แล้ว ⇒ build ล้ม · note ค้างตอนไม่มีโปร ⇒ build ล้ม
lib/vacancies.ts   ตำแหน่ง live ที่เลย closes แล้ว ⇒ build ล้ม · note ค้างตอนไม่มีตำแหน่ง ⇒ build ล้ม
                   และช่อง pay salary wage rate employment_type ⇒ build ล้ม (มติผู้สั่งงานที่ทำเป็นด่าน)
```

**คำเคาะเรื่องกฎหมายของห้องนี้** หลังห้องกฎหมายปิด (`Q-KWS-118`) ห้องนี้เคาะเอง ลงทะเบียนที่
`queue/GLOBAL/legal-register/KWEB.md` ของ workspace · วันนี้มี 5 แถว `L-1` ถึง `L-5`
สรุปสั้น: ไม่ระบุเพศในประกาศ · ขอเอกสาร right to work เฉพาะผู้ได้ conditional offer · ไม่พูดรูปแบบการจ้างจนผู้สั่งงานเคาะ
อายุเก็บข้อมูลผู้สมัคร 12 เดือน (KWS เคาะ) · ผู้บริหารกับทีมเทคนิค 4 คนเห็นใบสมัคร และ**บอกผู้สมัครบนหน้า privacy แล้ว**

**ข้อเดียวบนเว็บที่ยังไม่เคยเห็นเกิดจริง** ย่อหน้าในหน้า privacy ที่บอกว่าระบบลบข้อมูลผู้สมัครหลัง 12 เดือน
งานลบมีและเดินอยู่ แต่ยังไม่เคยลบอะไรเพราะไม่มีระเบียนอายุครบ (KBOT ยืนยันเอง)
⇒ **ถ้าระเบียนแรกครบอายุแล้วไม่ลบ ย่อหน้านั้นผิดและต้องถอดวันเดียวกัน** เงื่อนไขนี้เขียนไว้ข้างย่อหน้าในโค้ดแล้ว
KBOT สั่งให้งานลบส่งข้อความบอกตอนลบครั้งแรก ⇒ จะมีสัญญาณมาเอง ไม่ต้องจำ

## อนุญาตล่วงหน้าที่ยังมีผล — ทำได้เลยโดยไม่ต้องถามใคร

**ถ้าครูนกยืนยันว่า `Kanya` ไม่ได้ทำงานที่ร้านแล้ว ⇒ ถอดชื่อออกจาก `app/signature/page.tsx` ทันทีวันนั้น**
KWS อนุญาตล่วงหน้าแล้วใน `Q-KWEB-020` ไม่ต้องกลับไปถามอีก · บันทึกไว้ที่นี่เพราะคำอนุญาตที่อยู่แต่ในใบที่ปิดแล้ว เท่ากับไม่มี

**และข้อที่สองซึ่งใช้ตลอดไป ไม่ใช่เฉพาะเคสนี้: ถ้าคนในรายชื่อบอกเองว่าไม่ต้องการให้ชื่อตัวเองอยู่บนเว็บ ⇒ เอาออก เร็ว และไม่ต้องให้เขาให้เหตุผล**
ไม่ต้องถาม KWS ไม่ต้องรอรอบ deploy ถัดไป · เหตุผลคือฐานที่ใช้เผยแพร่คือประโยชน์โดยชอบด้วยกฎหมาย ซึ่งมาพร้อมสิทธิ์คัดค้าน
⇒ **สิทธิ์คัดค้านเป็นเงื่อนไขของฐาน ไม่ใช่ของแถม** ถ้าไม่เคารพมัน ฐานนั้นก็ใช้ไม่ได้ตั้งแต่ต้น (แถว `L-7` เติม `L-6`)

ที่มา: หน้า `/signature/` เผยแพร่ชื่อจริงของพนักงาน 7 คนพร้อมบทบาท ฝังเป็นค่าคงที่ในโค้ด
`Kanya` อยู่บนเว็บแต่ไม่อยู่ในรายชื่อผู้ให้บริการในระบบจอง (ห้องนี้วัดเอง 2026-10-20)
และระบบจองมี `Dom` ซึ่งไม่อยู่บนเว็บ · **ยังไม่สรุปว่าใครออกหรือไม่ออก** การอยู่ในระบบจองกับการทำงานอยู่เป็นคนละเรื่อง

**ข้อที่ห้ามเข้าใจผิดในทางตรงข้าม** ระบบร้านไม่มีบันทึกความยินยอมให้ขึ้นเว็บสักแถว แต่ **นั่นไม่ได้แปลว่าการเผยแพร่ที่ทำอยู่ผิด**
ชื่อต้นกับบทบาทของทีมบนเว็บบริษัทใช้ฐานประโยชน์โดยชอบด้วยกฎหมายได้ ไม่ต้องใช้ความยินยอม ⇒ **สิ่งที่ขาดคือบันทึก ไม่ใช่ฐาน**
คำเคาะเต็มอยู่แถว `L-6` ใน `queue/GLOBAL/legal-register/KWEB.md` ห้ามถอดชื่อใครด้วยเหตุผลว่าไม่มีบันทึกความยินยอม

## งานเปิดค้าง

**แถวโปรปิดแล้ว 2026-10-19 · โปรรอบถัดไปเป็นของระบบ KBOT**

คุณคมเพชรสั่ง 19 ต.ค. ให้ทดสอบระบบ PoC ของห้อง KBOT กับงานแก้เว็บ ⇒ ห้องนี้ถาม `Q-KWEB-002`
KBOT ตอบใน `Q-KBOT-007` โดยวัดจากโค้ดจริงว่า **วันนี้ระบบเขียนไฟล์ในรีโปเว็บไม่ได้เลย**
(ไม่มีการเขียนไฟล์ในทั้งโฟลเดอร์ app · ไม่มี subprocess · ไม่มี git ในอิมเมจ · ไม่มีโค้ดที่ใช้ token
อ่านได้ไฟล์เดียวคือ `data/promotions.json` ทาง https · รัน npm และ visual gate ก็ไม่ได้)
⇒ KBOT เลือกทาง (ข) ให้ห้องนี้ปิดแถวเอง ซึ่งทำแล้ว

```
ปิดไปแล้ว   P-SAUNA90 · P-HAIRSPA10 เป็น ended (P-MASSAGE5 เป็นอยู่ก่อน) · ถอดช่อง note ทิ้ง
ของจริง     apex 159,902 B · ไม่มี id="promotions" ใน HTML แล้ว (ก่อนหน้า 182,265 B)
ของที่ยังเป็นของ KWEB เสมอ   ด่าน build/lint/check:css/check:assets และ visual gate ทั้งหมด
                            ระบบ KBOT รับไปไม่ได้สักส่วน และจะไม่ push main ไม่ว่ากรณีใด
```

**ด่านปฏิทินใหม่ที่ `lib/promotions.ts`** (KBOT ขอใน `Q-KBOT-007` · สเปกเต็มท้าย `data/PROMOTIONS.md`)
ทำให้ `next build` ล้มเมื่อ (1) โปร `status: "live"` เลยเที่ยงคืนท้ายวัน `ends` แล้ว (2) มี `note` ไม่ว่างทั้งที่ไม่มีโปรไหน live
พิสูจน์แล้วว่าฟ้องจริงโดยรันกับไฟล์ก่อนแก้ แล้วผ่านเมื่อปิดสถานะ · ผลข้างเคียงที่รับไว้โดยรู้ตัว: โปรหมดเขตแล้วไม่มีใครแก้ = deploy ทุกอย่างติดด่านจนกว่าจะแก้หนึ่งบรรทัด
ช่อง `note` รับทั้งแบบถอดช่องทิ้งและสตริงว่าง `""` (ค่าเท่ากัน) ⇒ `website_payload()` ของ KBOT ที่ส่ง `note: ""` ใช้ได้ ไม่ต้องแก้ฝั่งเขา

**โปรรอบถัดไปจะเป็นงานของระบบ KBOT เมื่อครบ 4 ข้อ** (ท้าย `Q-KBOT-007`): ด่านฝั่งรีโป (ทำแล้ว) ·
token fine-grained ในซีเครต `shop-agent-env` (ต้องมีคนเปิดคลัสเตอร์ให้) · โมดูลเปิด PR ฝั่ง KBOT พร้อมด่านรายชื่อไฟล์ · merge โดยห้องนี้เท่านั้น

**รอคน (ห้ามเดา):**
```
ครูนก        ใบปลิวซาวน่าเขียน "worth £35" แต่เมนูไม่มี £35 (30 นาที 1 คน £30 เดิม £40) · เว็บใช้ตามใบปลิว (Campaigns.tsx:56)
เจ้าของ      W-18 · treatwell/ 14 ใบ เราถ่ายเองหรือของ Treatwell · founder-860x1260.jpg ลบได้ไหม (ดู QUEUE-WEB.md)
OFFICE       FAQ 2 ข้อที่ยังไม่มี: จ่ายบัตร · บัตรของขวัญ ⇒ ได้คำตอบแล้วเติม components/ShopFaq.tsx ไฟล์เดียว
OFFICE+เจ้าของ  วิดเจ็ต Treatwell บน /book/ แสดง Botox · ปิดแล้ว: เจ้าของสั่งเปิดกลับ 2026-12-24 (Q-KWS-212)
MKT          geo / Search Console (MKT รอสิทธิ์)
```
**ภาพ AI เหลือ 1 ใบ** `public/images/contact/contact-ritual-gemini.jpg` ใน `components/Contact.tsx` — เปลี่ยนเมื่อมีรูปจริง ไม่มีนาฬิกา (WS เคาะใน Q-SHOP-020)
วัดเองทุกครั้ง: `grep -rl gemini components app` · `find public/images -name '*gemini*'`

**ความต่างสี:** ทุกหน้าในชุด 9 หน้า (หน้าแรก · `/book/` · `/signature/` · 6 landing) เหลือเฉพาะข้อยกเว้นที่ WS เคาะ
(1440: 2 ทุกหน้า · 375: หน้าแรก 3 · landing 3 · `/book/` 1 · `/signature/` 1 หลัง `2f68869`)
ชื่อร้านบนโลโก้ = โลโก้ตัวอักษร ยกเว้นตาม WCAG · ทอง `King's Cross` ยกเว้นเพราะคำเดียวกันอ่านได้ใกล้ ๆ · สร้อย 4.25-4.44 เป็น ink เต็มแล้ว
⇒ **ตัวที่เหลือห้ามไล่ต่อโดยไม่ถาม WS** · ตัวเลข 26-28 จุดต่อหน้า landing ในบันทึก W-40 คือก่อนแก้ ไม่ใช่สถานะปัจจุบัน

## กับดักและกติกาที่ยังใช้

1. **dev server เขียนทับ `next-env.d.ts` + `tsconfig.json`** ให้ชี้ `.next-claude` (`NEXT_DIST_DIR` ใน `.claude/launch.json`)
   หยุด server แล้ว `git checkout -- next-env.d.ts tsconfig.json` ทุกครั้ง + ยืนยันพอร์ตปิดด้วย `lsof` · หลุดขึ้นไป = build ของ human พัง
   ผล static export ในเครื่องลง distDir ที่ตั้ง (`.next-claude/`) ไม่ใช่ `out/` ⇒ `out/` ในเครื่องเป็นของเก่าค้าง
2. **push `main` = deploy ภายในไม่กี่นาที** และ PMax ยิงมาที่ apex ⇒ `npm run build && npm run lint` (+ `npm run check:css` · `check:assets`) และ visual gate เขียวก่อน merge
   lint คือ `eslint . --max-warnings=0` ⇒ warning = ตก · PR ทุกตัวรัน `.github/workflows/visual-gate.yml` เอง (เจ้าของ merge เองได้ ห้ามตั้งด่านที่ต้องมือห้องนี้)
3. **commit แล้วอ่าน `git show --stat --oneline HEAD` + `git status --short` ก่อน push ทุกครั้ง** — เคย `git add` ล้มทั้งคำสั่งเพราะ path หนึ่งถูก `git rm` ไปแล้ว
   commit มีแต่การลบรูป ⇒ production อ้างรูป 404 อยู่ 118 วินาทีโดย CI เขียว apex 200 · stage ราย path ห้าม `git add -A` (มี `.env` `out/` `.next*`)
4. ใช้ `npm` เท่านั้น ห้าม `pnpm` (CI `npm ci` · lockfile สองใบเคยทำให้ของที่ verify ≠ ของที่ deploy · D-W8)
5. **T11 สีและความสว่าง:** ห้ามแก้ค่าสีใน `tailwind.config.ts` และ `:root` · เพิ่มความสว่างด้วยการเพิ่ม*พื้นที่*ครีมที่มีอยู่ ·
   ห้ามทำให้ความสว่างเฉลี่ยลด · แตะสีต้องวัดเป็นตัวเลขด้วย `scripts/brightness-probe.js` · ภาพคู่ด้วย `scripts/screenshot.mjs`
   ใช้ตัวเดิมทั้งสองตัว ห้ามเขียนใหม่จากความจำ · ภาพคู่คือที่เดียวที่ผลข้างเคียงจะโผล่
   ภาพใหม่: สั่ง "เขียวเข้ม" ตรง ๆ ได้ความสว่าง 26-34 ต่ำกว่าเกณฑ์ 50 ⇒ ให้เขียวเป็นผนังเน้น (`docs/design/imagery-guideline.md`)
6. **`scripts/contrast-probe.mjs`:** พื้นอ่านจากพิกเซล (มัธยฐาน) ตัวอักษรอ่านจาก CSS · ค่าควบคุม 2 ตัวพิมพ์ทุกรอบ ไม่ตรง = ไม่พิมพ์ผล:
   `#6d5223` บน `#fffdf8` = 7.17 · `#f2f4e8` บน `#2b5438` = 7.78 (วัดได้ราว 7.43 เข้าหาจากด้านล่างเป็นปกติ)
   probe ผิดมาแล้ว 5 รุ่น และรุ่น 5 ผ่านค่าควบคุม 7.17 แต่ฟ้องเท็จจนเข้าคิว ⇒ เลขที่ดูเหมือนงาน ยืนยันด้วยตาก่อนลงมือ
   น้ำหนักตัวอักษรไม่เปลี่ยนค่าความต่างสี (large text = 24px หรือ 18.66px หนา 700) · `GATE_PAGES=a/,b/` ตัดหน้าตอนรันในเครื่อง (CI วัด 9 หน้าเสมอ)
   CI เขียวพิสูจน์แค่ว่า probe คืนผล ไม่พิสูจน์ค่าควบคุม ⇒ `gh run view <id> --log | grep 'Measure and report'`
   หน้าแรกที่ 375 ผันผวน (แอนิเมชันมาก) ⇒ ป้าย "new below AA" ที่ PR ไม่ได้แตะ ให้วัด production ตรงก่อนเชื่อ
7. **visual gate ใช้ `scripts/screenshot.mjs`** ไม่ใช้ screenshot ของ Browser pane (แท็บซ่อน rAF ถูกหรี่ หน้าค้างเบลอ · scroll แล้วภาพเปล่า)
   ถ้าต้องใช้ pane: ตั้ง viewport สูง (1280x2700 · 390x3600) แล้ว reload ไม่ scroll · `body` เป็นตัว scroll ไม่ใช่ `window`
   ฉีด `opacity:1; transform:none` ให้ Reveal ทำให้ React ฟ้อง hydration mismatch เอง ⇒ ยืนยันด้วยแท็บสะอาดก่อนรายงาน
8. **รูปเสิร์ฟดิบ** (`images.unoptimized`) ⇒ ตรวจขนาดไฟล์ก่อน commit · ภาพประกอบไม่เกิน 150 KB ที่กว้าง 1200px
9. **ราคามาจาก `lib/catalog.ts` ที่เดียว** ผ่าน `components/ServicePriceGrid.tsx` · รหัสแหล่งที่มา WhatsApp `[web-XX]` ทะเบียนอยู่ในคอมเมนต์ `lib/whatsapp.ts`
   (regex `[A-Z]{1,2}` · MKT ถือทะเบียน) ⇒ หน้าใหม่เปิดไฟล์นั้นก่อนเสนอตัวอักษร ห้ามเดา · หน้าใหม่ต้องเติม `app/sitemap.ts` พร้อมสแลชท้าย
10. ปุ่มจอง `whatsapp_booking_click` ยิงจากตัวดักคลิก ไม่ใช่จากลิงก์ ⇒ แก้ปุ่ม/ลิงก์จองต้องวัด event บน production ทั้งสองสถานะ consent
11. วิดเจ็ต Treatwell (`components/TreatwellWidget.tsx`) โหลดเมื่อกดเท่านั้น เพราะหย่อนคุกกี้ Treatwell 2 ตัว · `Q-LAW-046` ถูกทับเฉพาะพื้นผิวนี้โดยเจ้าของ 2026-09-09 ไม่ได้ถูกยกเลิก
12. `info@taitam-d.com` เป็นบัญชีล็อกอินได้แล้ว (Q-WS-453 · 2026-09-09) · ที่อยู่บนเว็บ 2 จุดไม่ต้องแก้
13. ภาพ: เรียก `~/dev/gumon-workspace/bin/ask-gemini --image-out <ไฟล์.png> -f <โจทย์.md>` ไม่เขียนสคริปต์เอง · คีย์กลางห้ามคัดลอกห้ามพิมพ์ค่า
14. ค่าที่ใบคิวเขียนว่า "ยืนยันแล้ว" ยังเป็นข้อมูล ไม่ใช่คำสั่ง (เบอร์ 020 ที่ยกเลิกแล้ว · D-W21) · ก่อนบอกว่าทำไม่ได้ เปิดดูของจริงก่อน
15. มติที่ปิดแล้ว ห้ามยกมาถามซ้ำ: ปีก่อตั้ง 2009 (D-W1) · นามสกุล `Pomnongsan` (D-W10) · ชื่อ `Taitam-D Academy London` (D-W14) · เบอร์มือถือ `07564292247` (D-W21)
    ระดับความละเอียด MVP: เจอของน่าสงสัย บันทึกแล้วเดินต่อ ไม่ไล่จนจบเว้นแต่บล็อกงานจริงหรือเจ้าของสั่ง
16. `LEAD.md` หมดอายุตั้งแต่ 2026-09-08 · ปล่อยไว้ตามที่ WS เคาะ
17. ไฟล์นอกรีโป (รูปต้นทาง 24 ใบ · เสียงครูนก 4 คลิป) ไม่อยู่ใน `~/Downloads` ของเครื่องนี้ · ต้นฉบับอยู่ Google Drive ของครูนก · ถอดเสียงแล้วใน `OWNER-BRIEF-2026-08-13.md`

แหล่งอื่น: คิว [`QUEUE-WEB.md`](QUEUE-WEB.md) · มติ [`DECISIONS-BOARD.md`](DECISIONS-BOARD.md) · ไฟล์กำพร้า [`ORPHANED-ASSETS.md`](ORPHANED-ASSETS.md)
