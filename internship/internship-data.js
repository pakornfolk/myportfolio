/**
 * INTERNSHIP CONTENT — edit this file to add future internships.
 *
 * Internship #1: Year 2 / Semester 3, Faculty of Nursing (2026).
 * Future entries are intentionally placeholders, NOT claims of completed work.
 *
 * When you finish your Year 3 or Year 4 internship:
 * 1. Change status from "planned" to "completed".
 * 2. Fill in organization, role, period, and add website objects if needed.
 * 3. Add actual photos to ../assets/images/internships/year-3 or year-4.
 * 4. Replace the Coming Soon gallery in index.html with your images.
 * 5. For a full detailed page, copy this page into a new internship/year-3/ folder.
 *
 * Website mockups below are illustrative UI previews, not live screenshots.
 */
const INTERNSHIPS = [
  {
    id: 'year-2-semester-3',
    status: 'completed',
    period: { th: 'ปี 2 เทอม 3 · 2569', en: 'Year 2 · Semester 3 · 2026' },
    organization: { th: 'คณะพยาบาลศาสตร์ มหาวิทยาลัยมหิดล', en: 'Faculty of Nursing, Mahidol University' },
    role: { th: 'Web Administrator & IT Support', en: 'Web Administrator & IT Support' },
    websites: [
      {
        n: '01', theme: 'who', domain: 'ns.mahidol.ac.th/division/who',
        brand: 'WHO CC', menu: 'ABOUT   RESEARCH   PARTNERS',
        kicker: 'MAHIDOL UNIVERSITY · NURSING',
        headline: 'HEALTH<br>FOR ALL<span>.</span>', symbol: '◎', tagline: 'GLOBAL COLLABORATION',
        title: { th: 'ศูนย์ความร่วมมือกับองค์การอนามัยโลก', en: 'WHO Collaborating Centre' },
        description: { th: 'ปรับปรุงเว็บไซต์ การจัดวางข้อมูลและ ux/ui ของเว็บไซต์ศูนย์ความร่วมมือฯ', en: 'Improving the website, including data layout and UX/UI of the Cooperation Center website.' },
        url: 'https://ns.mahidol.ac.th/division/who/who-index.html'
      },
      {
        n: '02', theme: 'medical', domain: 'ns.mahidol.ac.th/department/mn_th',
        brand: 'MEDICAL NURSING', menu: 'HOME   PROGRAMS   PEOPLE',
        kicker: 'FACULTY OF NURSING',
        headline: 'LEARNING<br>& CARE<span>.</span>', symbol: '✳', tagline: 'EDUCATION · RESEARCH',
        title: { th: 'ภาควิชาการพยาบาลอายุรศาสตร์', en: 'Department of Medical Nursing' },
        description: { th: 'พัฒนาและออกแบบเว็บไซต์ภาควิชาให้ทันสมัย ใช้งานง่ายมากขึ้น ทั้งเวอร์ชั่นภาษาไทยและภาษาอังกฤษ', en: "Develop and redesign the department's website to be more modern and user-friendly, in both Thai and English versions." },
        url: 'https://ns.mahidol.ac.th/department/mn_th/'
      },
      {
        n: '03', theme: 'surgical', domain: 'ns.mahidol.ac.th/department/sn_th',
        brand: 'SURGICAL NURSING', menu: 'HOME   NEWS   ACADEMICS',
        kicker: 'MAHIDOL UNIVERSITY',
        headline: 'KNOWLEDGE<br>IN ACTION<span>.</span>', symbol: '✦', tagline: 'NURSING · INNOVATION',
        title: { th: 'ภาควิชาการพยาบาลศัลยศาสตร์', en: 'Department of Surgical Nursing' },
        description: { th: 'พัฒนาและออกแบบเว็บไซต์ภาควิชาให้ทันสมัย ใช้งานง่ายมากขึ้น ทั้งเวอร์ชั่นภาษาไทยและภาษาอังกฤษ รองรับทุกอุปกรณ์', en: 'Develop and design a modern and user-friendly departmental website, available in both Thai and English versions, compatible with all devices.' },
        url: 'https://ns.mahidol.ac.th/department/sn_th/'
      }
    ]
  },
  {
    id: 'year-3', status: 'planned',
    period: { th: 'ฝึกงานปี 3', en: 'Year 3 Internship' },
    organization: { th: '', en: '' }, role: { th: '', en: '' }, websites: []
  },
  {
    id: 'year-4', status: 'planned',
    period: { th: 'ฝึกงานปี 4', en: 'Year 4 Internship' },
    organization: { th: '', en: '' }, role: { th: '', en: '' }, websites: []
  }
];
