# Pakornkiat Vonma — Full-Stack Portfolio & Resume

เว็บไซต์เรซูเม่และพอร์ตโฟลิโอแบบ Full-Stack รองรับทั้งการใช้งานออนไลน์ฟรีบน **Netlify + Supabase** และการรันบนเครื่องด้วย **Node.js + Express + MySQL** พร้อมหน้า **Admin CMS (`/admin`)** สำหรับเพิ่ม ลบ แก้ไขข้อมูลผลงาน ทักษะ ประวัติส่วนตัว และการฝึกงาน (ปี 2, ปี 3, ปี 4)

## โครงสร้างโฟลเดอร์ (Folder Structure)

```text
portfolio/
├── netlify.toml                  # ตั้งค่า Deploy บน Netlify (publish = public)
├── supabase/
│   ├── schema.sql                # ตาราง PostgreSQL + Row Level Security (RLS)
│   └── seed.sql                  # ข้อมูลเริ่มต้นสำหรับนำเข้า Supabase
├── database/
│   ├── schema.sql                # ตาราง MySQL สำหรับรันบนเครื่อง
│   ├── init.js                   # สร้าง DB และ seed ข้อมูลลง MySQL (npm run db:init)
│   └── generate-supabase-seed.js # สร้าง supabase/seed.sql จาก portfolio.json
├── server/
│   ├── index.js                  # Express server ให้บริการไฟล์หน้าเว็บและ API
│   ├── config/db.js              # ตั้งค่า MySQL connection pool
│   ├── middleware/auth.js        # ตรวจสอบสิทธิ์ Admin token (โหมด Local)
│   ├── routes/api.js             # REST API สำหรับอ่านและจัดการข้อมูล
│   └── storage/portfolioStore.js # อ่าน/เขียน MySQL พร้อม fallback และซิงค์ portfolio.json
├── public/
│   ├── index.html                # หน้าเรซูเม่หลัก
│   ├── admin/index.html          # หน้า Admin CMS (/admin)
│   ├── internship/               # หน้าแสดงผลฝึกงานปี 2 และ Coming Soon ปี 3, ปี 4
│   ├── css/                      # tokens.css, base.css, home.css, internship.css, admin.css
│   ├── js/                       # supabase-config.js, supabase-client.js, core.js, home.js, internship.js, admin.js
│   ├── data/portfolio.json       # ข้อมูลหลักและไฟล์สำรอง (Static fallback)
│   └── assets/                   # รูปโปรไฟล์ (profile.jpg) และไฟล์รายงาน PDF
├── .env.example
└── package.json
```

---

## วิธี Deploy ใช้งานจริงฟรี 100% (Netlify + Supabase)

### 1. ตั้งค่า Supabase (Backend + PostgreSQL + Auth)
1. สมัครและสร้างโปรเจกต์ใหม่ที่ [supabase.com](https://supabase.com/) (Free Plan)
2. ไปที่ **SQL Editor** -> คัดลอกไฟล์ [supabase/schema.sql](supabase/schema.sql) มารันก่อน (เพื่อสร้างตารางและตั้งค่า RLS ให้คนทั่วไปอ่านได้ แต่แก้ได้เฉพาะ Admin ที่ล็อกอิน)
3. จากนั้นคัดลอกไฟล์ [supabase/seed.sql](supabase/seed.sql) มารันใน **SQL Editor** เพื่อนำเข้าข้อมูลผลงาน ทักษะ และการฝึกงานทั้งหมด
4. สร้างบัญชี Admin สำหรับเข้า `/admin`:
   - ไปที่ **Authentication -> Users -> Add user -> Create new user** แล้วใส่อีเมลและรหัสผ่านของคุณ
   - แนะนำ: ไปที่ **Authentication -> Sign In / Providers -> Email** แล้วปิด **Allow new users to sign up** เพื่อไม่ให้คนอื่นสมัครบัญชีมาแก้ข้อมูลได้
5. นำค่าเชื่อมต่อจาก **Project Settings -> API** มาใส่ใน [public/js/supabase-config.js](public/js/supabase-config.js):
   ```js
   window.SUPABASE_CONFIG = {
     url: 'https://YOUR_PROJECT_ID.supabase.co',
     anonKey: 'YOUR_ANON_PUBLIC_KEY'
   };
   ```

### 2. Deploy ขึ้น Netlify (Frontend)
1. Push โค้ดขึ้น GitHub Repository ของคุณ
2. เข้า [netlify.com](https://netlify.com/) -> **Add new site -> Import an existing project** -> เลือก GitHub Repo นี้
3. Netlify จะอ่านค่าจาก [netlify.toml](netlify.toml) (`publish = "public"`) ให้อัตโนมัติ กด **Deploy site** ได้เลย
4. เปิดใช้งานเว็บจริง และเข้า `/admin/` เพื่อล็อกอินด้วย Email/Password จากข้อ 1.4 เพื่อแก้ไขข้อมูลออนไลน์ได้ทันที

*(หมายเหตุ: ถ้า Supabase Free Tier ถูก Pause จากการไม่ได้ใช้งาน 7 วัน หน้าเว็บหลักจะ Fallback ไปอ่านจาก `public/data/portfolio.json` ให้โดยอัตโนมัติ ทำให้หน้าเรซูเม่ไม่ล่ม)*

---

## วิธีรันบนเครื่อง (Local Development: Express + MySQL)

1. ติดตั้งแพ็กเกจ:
   ```bash
   npm install
   ```
2. ตั้งค่าไฟล์ `.env` (อ้างอิงจาก `.env.example`)
3. สร้างฐานข้อมูลและนำเข้าข้อมูลลง MySQL:
   ```bash
   npm run db:init
   ```
4. รันเซิร์ฟเวอร์:
   ```bash
   npm start
   ```
   - หน้าเว็บไซต์หลัก: `http://localhost:3000/`
   - หน้าจัดการข้อมูล (Admin): `http://localhost:3000/admin/`
