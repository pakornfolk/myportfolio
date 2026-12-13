# Pakornkiat Vonma — Full-Stack Portfolio & Resume

เว็บไซต์เรซูเม่และพอร์ตโฟลิโอแบบ Full-Stack สำหรับรวบรวมผลงาน ทักษะ ประวัติการศึกษา และบันทึกเส้นทางการฝึกงาน (ปี 2–ปี 4) พร้อมระบบจัดการข้อมูลหลังบ้าน (Admin CMS) และระบบวิเคราะห์ผู้เข้าชมแบบเรียลไทม์ รองรับการสลับภาษา **ไทย / อังกฤษ (TH/EN)** และธีม **Dark / Light**

---

## เทคโนโลยีที่ใช้ (Tech Stack)

### Frontend
- **ภาษาและโครงสร้างหลัก**: HTML5, CSS3, Vanilla JavaScript (ES6+)
- **การออกแบบและสไตล์**: CSS Custom Properties (`tokens.css`) แยกจัดการธีม Dark/Light, Responsive Layout (CSS Grid & Flexbox), Scroll Reveal และ Spotlight Card Hover
- **ฟอนต์และไอคอน**: Google Fonts (`Plus Jakarta Sans`, `Noto Sans Thai`, `Prompt`, `JetBrains Mono`), Remix Icon และ Font Awesome

### Backend, Database & Auth
- **โหมดใช้งานจริง (Cloud — Supabase)**:
  - **PostgreSQL** เก็บข้อมูลพอร์ตโฟลิโอ (`profile`, `skill_groups`, `projects`, `internships`) และบันทึก session ผู้เข้าชม (`visitor_sessions`)
  - **Row Level Security (RLS)** เปิดให้ผู้เข้าชมอ่านข้อมูลหน้าเว็บได้เท่านั้น และจำกัดสิทธิ์การแก้ไขข้อมูลรวมถึงการดูข้อมูลผู้เข้าชมเฉพาะ Admin ที่ผ่านการยืนยันตัวตน
  - **Supabase Auth** สำหรับล็อกอินเข้าใช้งานระบบจัดการหลังบ้าน (`/admin`)
  - **PostgreSQL RPC Functions & Supabase Realtime Presence** สำหรับนับจำนวนผู้เข้าชมต่อ session และแสดงจำนวนผู้ที่กำลังเปิดดูเว็บอยู่แบบสด
  - **Static Fallback**: หากเชื่อมต่อ Supabase ไม่ได้ หน้าเว็บหลักจะสลับไปอ่านข้อมูลจาก `public/data/portfolio.json` อัตโนมัติ
- **โหมดสำรอง / รันบนเครื่อง (Local Server)**:
  - **Node.js + Express.js** ให้บริการไฟล์หน้าเว็บและ REST API (`/api/*`)
  - **MySQL (`mysql2`)** พร้อมตัวสำรองข้อมูลแบบ JSON (`portfolioStore.js`) และหน่วยความจำชั่วคราวสำหรับสถิติผู้เข้าชม (`visitorStore.js`)

### Deployment
- **Frontend Hosting**: Deploy บน **Netlify** โดยเผยแพร่ไฟล์จากโฟลเดอร์ `public` ตามค่าที่กำหนดใน `netlify.toml`
- **Backend / Database / Auth**: ทำงานร่วมกับ **Supabase** บน Cloud แบบเต็มรูปแบบ

---

## ฟีเจอร์หลักของเว็บไซต์

- **หน้าพอร์ตโฟลิโอหลัก (`/`)**
  - แนะนำตัวและสถิติภาพรวม พร้อมป้ายแสดงสถานะผู้กำลังเข้าชมสดและยอดเข้าชมรวม
  - แสดงผลงานพร้อมตัวกรองหมวดหมู่ (`ทั้งหมด`, `แนะนำ`, `ส่วนตัว / งานจริง`, `ฝึกงาน`, `มหาวิทยาลัย`), ระบบดูเพิ่มเติม (Pagination) และหน้าต่าง Modal แสดงรายละเอียดฟีเจอร์ สิ่งที่ได้เรียนรู้ และลิงก์เดโม่/GitHub/Figma/PDF
  - แสดงข้อมูลส่วนตัว การศึกษา ทักษะแยกหมวดหมู่ และช่องทางติดต่อ (รองรับคลิกคัดลอกอีเมล)
- **หน้าเส้นทางการฝึกงาน (`/internship/`)**
  - แสดงรายละเอียดผลงานฝึกงานชั้นปีที่ 2 พร้อมเว็บไซต์ที่ร่วมพัฒนาจริง และหน้า Roadmap เตรียมความพร้อมสำหรับชั้นปีที่ 3 และปี 4
- **ระบบนับผู้เข้าชมแบบรักษาความเป็นส่วนตัว**
  - นับ 1 ครั้งต่อ 1 session (รีเฟรชหน้าเว็บไม่เพิ่มยอดซ้ำ) และไม่เก็บ IP หรือข้อมูลส่วนบุคคล
  - แยกนับรายการจากหน้าหลักและหน้าฝึกงาน โดยไม่นับการเข้าใช้งานหน้า `/admin` และรองรับปุ่ม **ไม่นับเครื่องนี้**
  - รองรับลิงก์ติดแท็ก `?ref=...` (เช่น `?ref=resume`, `?ref=agoda`) เพื่อดูแหล่งที่มาของการเข้าชมและโปรเจกต์ที่เปิดดู
- **หน้าจัดการข้อมูลหลังบ้าน (`/admin/`)**
  - จัดการเพิ่ม ลบ แก้ไขข้อมูลโปรเจกต์ ทักษะ ประวัติส่วนตัว และบันทึกการฝึกงานได้ทันที
  - แท็บ **ผู้เข้าชม (Visitors)** สำหรับดูยอดผู้กำลังดูตอนนี้ ยอดวันนี้ 7 วันล่าสุด ยอดรวม กราฟแท่ง 14 วันย้อนหลัง โปรเจกต์ที่ถูกเปิดดูบ่อยที่สุด รายการเข้าชมล่าสุด และตัวสร้างลิงก์ติดแท็ก `?ref=`

---

## โครงสร้างโฟลเดอร์ (Project Structure)

```text
portfolio/
├── netlify.toml                    # ค่าตั้งค่าการ Deploy บน Netlify (publish = public)
├── package.json                    # Dependencies ของฝั่ง Node.js / Express
├── supabase/
│   ├── schema.sql                  # โครงสร้างตารางหลักและ RLS สำหรับ Supabase PostgreSQL
│   ├── seed.sql                    # ข้อมูลเริ่มต้นสำหรับนำเข้า Supabase
│   └── visitor_analytics.sql       # ตารางและ RPC สำหรับระบบนับผู้เข้าชมบน Supabase
├── database/
│   ├── schema.sql                  # โครงสร้างตาราง MySQL สำหรับโหมด Local
│   ├── init.js                     # สคริปต์สร้างและนำเข้าข้อมูลเริ่มต้นลง MySQL
│   └── generate-supabase-seed.js   # สคริปต์สร้าง supabase/seed.sql จาก portfolio.json
├── server/
│   ├── index.js                    # Express server หลัก
│   ├── config/db.js                # การเชื่อมต่อ MySQL connection pool
│   ├── middleware/auth.js          # ตรวจสอบสิทธิ์ Admin token ในโหมด Local
│   ├── routes/api.js               # REST API สำหรับข้อมูลพอร์ตโฟลิโอและสถิติผู้เข้าชม
│   └── storage/
│       ├── portfolioStore.js       # จัดการข้อมูลพอร์ตโฟลิโอ (MySQL + JSON fallback)
│       └── visitorStore.js         # จัดเก็บสถิติผู้เข้าชมชั่วคราวในโหมด Local
└── public/
    ├── index.html                  # หน้าเรซูเม่และพอร์ตโฟลิโอหลัก
    ├── admin/index.html            # หน้า Admin CMS (/admin)
    ├── internship/                 # หน้าฝึกงานปี 2 และ Roadmap ปี 3–ปี 4
    ├── css/                        # tokens.css, base.css, home.css, internship.css, admin.css
    ├── js/                         # core.js, home.js, internship.js, admin.js, visitor.js, supabase-*.js
    ├── data/portfolio.json         # ข้อมูลหลักและไฟล์สำรอง (Static fallback)
    └── assets/                     # รูปโปรไฟล์และไฟล์เอกสารรายงาน PDF
```
