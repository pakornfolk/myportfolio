const i18n = { th: { back: '← กลับหน้าหลัก', heroA: 'ประสบการณ์', heroB: 'ฝึกงาน', lead: 'ประสบการณ์ฝึกงานด้านการดูแลและพัฒนาเว็บไซต์ พร้อมสนับสนุนงาน IT และโสตทัศนูปกรณ์ ณ คณะพยาบาลศาสตร์ มหาวิทยาลัยมหิดล', viewSites: 'ดูผลงานเว็บไซต์', allWork: 'ดูผลงานทั้งหมด', institution: 'คณะพยาบาลศาสตร์<br>มหาวิทยาลัยมหิดล', periodLabel: 'ช่วงเวลา', period: '1 มิ.ย. – 31 ก.ค. 2569', roleLabel: 'บทบาท', role: 'Web Administrator & IT Support', locationLabel: 'สถานที่', location: 'คณะพยาบาลศาสตร์ มหาวิทยาลัยมหิดล', overviewTitle: 'สิ่งที่ได้ลงมือทำ<span class="accent-dot">.</span>', overviewDesc: 'ได้ฝึกการทำงานกับเว็บไซต์ของหน่วยงานจริง ตั้งแต่การจัดระเบียบเนื้อหา ปรับปรุงหน้าตา ไปจนถึงการสนับสนุนงานด้านเทคโนโลยีภายในคณะ', feature1Title: 'ดูแลและปรับปรุงเว็บไซต์', feature1Desc: 'ปรับ Layout, Navigation และการนำเสนอเนื้อหา เพื่อให้เว็บไซต์หน่วยงานอ่านง่ายและใช้งานสะดวกขึ้น', feature2Title: 'จัดการข้อมูลสองภาษา', feature2Desc: 'จัดโครงสร้างเนื้อหาวิชาการและข้อมูลภาควิชา ทั้งภาษาไทยและภาษาอังกฤษ', feature3Title: 'สนับสนุนงาน IT และโสตฯ', feature3Desc: 'ช่วยงานด้านอุปกรณ์มัลติมีเดีย ระบบห้องเรียน และการสนับสนุนด้านเทคนิคภายในคณะ', sitesTitle: 'เว็บไซต์ที่ได้ร่วมพัฒนา<span class="accent-dot">.</span>', sitesDesc: 'ผลงานเว็บไซต์จริงระหว่างการฝึกงาน สามารถกดเพื่อเข้าชมหน้าเว็บไซต์ของหน่วยงานได้โดยตรง', galleryTitle: 'ภาพบันทึกประสบการณ์<span class="accent-dot">.</span>', galleryDesc: 'พื้นที่สำหรับภาพกิจกรรมและบรรยากาศการฝึกงาน จะเพิ่มภาพจริงภายหลัง', gallerySoon: 'Internship photo journal / กำลังเตรียมรูปภาพ', placeholder: 'รอเพิ่มรูปภาพ', endTitle: 'ทุกโปรเจกต์คือ<br>โอกาสได้เรียนรู้<span class="accent-dot">.</span>', endDesc: 'ดูผลงานอื่น ๆ ทั้ง Full-Stack, QA, DevOps และ IoT หรือทักมาพูดคุยกันได้ครับ', contact: 'ติดต่อผ่าน LINE', futureTitle: 'การฝึกงานในอนาคต<span class="accent-dot">.</span>', futureDesc: 'เตรียมพื้นที่สำหรับบันทึกประสบการณ์และผลงานฝึกงานในปี 3 และปี 4', visit: 'เข้าชมเว็บไซต์' }, en: { back: '← Back to portfolio', eyebrow: 'INTERNSHIP EXPERIENCE · 2026', heroA: 'Learning through', heroB: 'real-world work.', lead: 'A hands-on internship in web administration and development, with IT and audiovisual support at the Faculty of Nursing, Mahidol University.', viewSites: 'Explore live websites', allWork: 'Explore all projects', institution: 'FACULTY OF NURSING<br>MAHIDOL UNIVERSITY', periodLabel: 'DURATION', period: '1 Jun – 31 Jul 2026', roleLabel: 'ROLE', role: 'Web Administrator & IT Support', locationLabel: 'LOCATION', location: 'Faculty of Nursing, Mahidol University', overviewTitle: 'What I worked on<span class="accent-dot">.</span>', overviewDesc: 'Hands-on experience supporting live university websites, from content structure and interface improvements to on-site technology support.', feature1Title: 'Website improvements', feature1Desc: 'Improved layout, navigation and content presentation to make institutional websites easier to use.', feature2Title: 'Bilingual content', feature2Desc: 'Organized academic and departmental information in both Thai and English.', feature3Title: 'IT & audiovisual support', feature3Desc: 'Assisted with multimedia equipment, classroom systems and day-to-day technical support.', sitesTitle: 'Websites I contributed to<span class="accent-dot">.</span>', sitesDesc: 'Live university websites worked on during the internship. Follow the links to view the published sites.', galleryTitle: 'Moments from the journey<span class="accent-dot">.</span>', galleryDesc: 'A space for internship photos and behind-the-scenes moments. Actual photos will be added later.', gallerySoon: 'Internship photo journal / photos coming soon', placeholder: 'Photos coming soon', endTitle: 'Every project is<br>a chance to learn<span class="accent-dot">.</span>', endDesc: 'Explore more Full-Stack, QA, DevOps and IoT projects, or feel free to connect.', contact: 'Chat on LINE', futureTitle: 'Future internships<span class="accent-dot">.</span>', futureDesc: 'Reserved for internship experience and projects during Years 3 and 4.', visit: 'Visit website' } };
// Internship #1: Year 2, Semester 3 (completed).
// To add future internships, edit internship-data.js instead of modifying this renderer.
let lang = localStorage.getItem('folio_lang') === 'en' ? 'en' : 'th', theme = localStorage.getItem('folio_theme') === 'light' ? 'light' : 'dark';
function render() {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-t]').forEach((element) => {
    element.innerHTML = i18n[lang][element.dataset.t] || '';
  });
  document.getElementById('langToggle').textContent = lang === 'th' ? 'EN' : 'TH';

  // Website mockups are illustrations of the work, not actual screenshots.
  const websites = INTERNSHIPS[0].websites;
  document.getElementById('internSites').innerHTML = websites.map((site) => `
    <article class="intern-site">
      <div class="intern-browser intern-browser--${site.theme}">
        <div class="intern-browser-toolbar">
          <div class="intern-browser-dots"><i></i><i></i><i></i></div>
          <span class="intern-browser-url">${site.domain}</span>
          <span aria-hidden="true">↗</span>
        </div>
        <div class="intern-browser-page">
          <div class="intern-browser-navigation">
            <span class="intern-browser-brand">${site.brand}</span>
            <span class="intern-browser-menu">${site.menu}</span>
          </div>
          <div class="intern-browser-hero">
            <span class="intern-browser-kicker">${site.kicker}</span>
            <strong>${site.headline}</strong>
            <span class="intern-browser-decoration" aria-hidden="true">${site.symbol}</span>
            <span class="intern-browser-pill">${site.tagline}</span>
          </div>
        </div>
      </div>
      <div class="intern-site-copy">
        <span class="intern-site-index">${site.n} / MAHIDOL UNIVERSITY</span>
        <h3>${site.title[lang]}</h3>
        <p>${site.description[lang]}</p>
        <a class="intern-site-link" href="${site.url}" target="_blank" rel="noopener noreferrer">
          <span>${i18n[lang].visit}</span><span aria-hidden="true">↗</span>
        </a>
      </div>
    </article>
  `).join('');

  // Future entries automatically appear once their status changes to "completed".
  document.getElementById('futureInternships').innerHTML = INTERNSHIPS.slice(1).map((entry) => `
    <article class="future-internship-card">
      <span class="future-internship-number">${entry.period[lang]}</span>
      <span class="future-internship-icon" aria-hidden="true">↗</span>
      <h3>${entry.status === 'completed' ? entry.organization[lang] : (lang === 'th' ? 'ประสบการณ์บทถัดไป' : 'The next chapter')}</h3>
      <p>${entry.status === 'completed' ? entry.role[lang] : (lang === 'th' ? 'พื้นที่สำหรับเพิ่มรายละเอียดและผลงานเมื่อเริ่มฝึกงาน' : 'Space for experience and projects from a future internship')}</p>
      <span class="future-internship-status">${entry.status === 'completed' ? (lang === 'th' ? 'เสร็จสิ้น' : 'Completed') : 'COMING SOON'}</span>
    </article>
  `).join('');
  localStorage.setItem('folio_lang', lang);
}

function applyTheme() { document.body.classList.toggle('light', theme === 'light'); document.getElementById('themeToggle').textContent = theme === 'light' ? '☾' : '☼'; localStorage.setItem('folio_theme', theme); }
document.getElementById('langToggle').addEventListener('click', () => { lang = lang === 'th' ? 'en' : 'th'; render(); });
document.getElementById('themeToggle').addEventListener('click', () => { theme = theme === 'dark' ? 'light' : 'dark'; applyTheme(); });
applyTheme();
render();

