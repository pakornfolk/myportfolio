let PROJECTS = [];
const copy = {
   th: {
     navWork: 'ผลงาน',
     navAbout: 'เกี่ยวกับ',
     navSkills: 'ทักษะ',
     navExperience: 'ประสบการณ์',
     navContact: 'ติดต่อ',
     heroTitleA: 'สวัสดีครับ',
     heroTitleB: 'ผม โฟล์ค.',
     heroStudent: 'นักศึกษา ICT มหาวิทยาลัยมหิดล',
     heroDesc: 'ผมปกรณ์เกียรติ์ วนมา นักศึกษาชั้นปีที่ 3 สาขาวิทยาการและเทคโนโลยีดิจิทัล สนใจงานด้าน Fullstack Developer (Web & App) และ งานด้าน Software Development มีประสบการณ์จากการฝึกงานและโปรเจกต์ต่างๆในมหาวิทยาลัย ดูผลงานกันก่อนได้นะครับ ขอบคุณครับ',
     viewWork: 'ดูผลงานของผม',
     sayHello: 'พูดคุยผ่าน LINE',
     workEyebrow: 'ผลงาน',
     workTitle: 'ผลงานที่ลงมือทำ<span class="accent-dot">.</span>',
     workDesc: 'รวมโปรเจกต์มหาวิทยาลัย งานส่วนตัว และผลงานเว็บไซต์ที่ได้ทำจริง',
     aboutTitle: 'ชอบเรียนรู้จากการลงมือทำ<span class="accent-dot">.</span>',
     aboutP1: 'ผมโฟล์ค นักศึกษาชั้นปีที่ 3 สาขาวิทยาการและเทคโนโลยีดิจิทัล คณะ ICT มหาวิทยาลัยมหิดล สนใจทั้งงาน Frontend, Backend และการพัฒนาซอฟต์แวร์ให้ใช้งานได้จริง',
     aboutP2: 'ที่ผ่านมาได้ทำเว็บไซต์ที่ใช้งานจริง โปรเจกต์มหาวิทยาลัย และงานทดลองด้านเทคโนโลยี ชอบแก้ปัญหา เรียนรู้จากการทำงานเป็นทีม และปรับรายละเอียดเล็ก ๆ ให้ผู้ใช้งานสะดวกขึ้น',
     skillsTitle: 'เทคโนโลยีที่ใช้<span class="accent-dot">.</span>',
     skillsDesc: 'เครื่องมือและเทคโนโลยีที่ใช้ในการทำงาน — ยังเรียนรู้เพิ่มเติมอยู่เสมอ',
     experienceTitle: 'เรียนรู้ผ่านประสบการณ์<span class="accent-dot">.</span>',
     eduTitle: 'มหาวิทยาลัยมหิดล',
     eduSubtitle: 'คณะ ICT · สาขาวิทยาการและเทคโนโลยีดิจิทัล',
     eduDesc: 'นักศึกษาชั้นปีที่ 3 เรียนรู้การพัฒนาซอฟต์แวร์ ฐานข้อมูล แอปมือถือ DevOps และการทดสอบซอฟต์แวร์ผ่านรายวิชาและโปรเจกต์กลุ่ม',
     internTitle: 'คณะพยาบาลศาสตร์ มหาวิทยาลัยมหิดล',
     internSubtitle: 'Web Administrator · ฝึกงาน',
     internDesc: 'ปรับปรุงเว็บไซต์ภาควิชาและสนับสนุนงานด้าน IT และโสตทัศนูปกรณ์ โดยเน้นการจัดวางข้อมูล การใช้งานเว็บไซต์ และเนื้อหาทั้งภาษาไทยและอังกฤษ',
     internExplore: 'ดูรายละเอียดการฝึกงาน',
     contactTitle: 'ช่องทางการติดต่อ<span class="accent-dot">.</span>',
     contactButton: 'ติดต่อผ่าน LINE',
     backTop: 'กลับขึ้นด้านบน <i class="fa-solid fa-arrow-up" aria-hidden="true"></i>',
     all: 'ทั้งหมด',
     personal: 'ส่วนตัว / งานจริง',
     university: 'มหาวิทยาลัย',
     internship: 'ฝึกงาน',
     details: 'ดูรายละเอียด',
     source: 'ซอร์สโค้ด',
     demo: 'เว็บไซต์',
     report: 'รายงาน',
     figma: 'Figma',
     features: 'สิ่งที่ทำ',
     learnings: 'สิ่งที่ได้เรียนรู้',
     journeyTitle: 'เส้นทางการฝึกงาน<span class="accent-dot">.</span>',
     journeyDesc: 'ประสบการณ์ฝึกงานแต่ละช่วงของการศึกษา พร้อมพื้นที่สำหรับผลงานในอนาคต',
     journeyDone: 'เสร็จสิ้นแล้ว',
     journeyY2: 'คณะพยาบาลศาสตร์ มหาวิทยาลัยมหิดล',
     journeyY3: 'ฝึกงานปี 3',
     journeyY4: 'ฝึกงานปี 4',
     journeyPending: 'รอเพิ่มประสบการณ์และผลงาน',
     journeyView: 'ดูรายละเอียดการฝึกงาน',
     journeyExplore: 'ดูหน้าฝึกงาน'
  },
   en: {
     navWork: 'Projects',
     navAbout: 'About',
     navSkills: 'Skills',
     navExperience: 'Experience',
     navContact: 'Contact',
     heroTitleA: 'Hello',
     heroTitleB: "I'"+"m Folk.",
     heroStudent: 'ICT Mahidol University',
     heroDesc: "I'm Pakornkiat Vonma, a third-year Digital Science and Technology student. I am interested in a Full-stack Developer (Web & App) and in Software Development. I have gained practical experience through internships and various university projects. Please feel free to take a look at my work—thank you!",
     viewWork: 'Explore my work',
     sayHello: 'Say hello on LINE',
     workEyebrow: 'SELECTED WORK',
     workTitle: 'Things I’ve built<span class="accent-dot">.</span>',
     workDesc: 'A collection of university projects, personal experiments and real-world web work.',
     aboutTitle: 'Curious about how things work<span class="accent-dot">.</span>',
     aboutP1: "I'm Folk, a third-year Digital Science and Technology student at Mahidol University's Faculty of ICT. My interests span frontend, backend and making software reliable.",
     aboutP2: "I've worked on real websites, university team projects and hands-on technical labs. I enjoy learning by building, solving problems with teammates and improving the details that make products easier to use.",
     skillsTitle: 'Tools I work with<span class="accent-dot">.</span>',
     skillsDesc: "Technologies I've used in work — always learning more.",
     experienceTitle: 'Learning by doing<span class="accent-dot">.</span>',
     eduTitle: 'Mahidol University',
     eduSubtitle: 'Faculty of ICT · Digital Science and Technology',
     eduDesc: 'Third-year student exploring software development, databases, mobile apps, DevOps and software testing through coursework and team projects.',
     internTitle: 'Faculty of Nursing, Mahidol University',
     internSubtitle: 'Web Administrator · Internship',
     internDesc: 'Improved departmental websites and supported IT and audiovisual tasks. Worked on information layout, usability and web content in Thai and English.',
     internExplore: 'Explore internship experience',
     contactTitle: 'Contact channel<span class="accent-dot">.</span>',
     contactButton: 'Chat with me on LINE',
     backTop: 'BACK TO TOP <i class="fa-solid fa-arrow-up" aria-hidden="true"></i>',
     all: 'All projects',
     personal: 'Personal / Live',
     university: 'University',
     internship: 'Internship',
     details: 'View details',
     source: 'Source code',
     demo: 'Live site',
     report: 'Report',
     figma: 'Figma',
     features: 'Features',
     learnings: 'What I learned',
     journeyTitle: 'Internship journey<span class="accent-dot">.</span>',
     journeyDesc: 'A record of hands-on experience, with room for the next chapters.',
     journeyDone: 'COMPLETED',
     journeyY2: 'Faculty of Nursing, Mahidol University',
     journeyY3: 'Year 3 internship',
     journeyY4: 'Year 4 internship',
     journeyPending: 'Experience and projects to be added.',
     journeyView: 'Explore experience',
     journeyExplore: 'View internship page'
  }
};
const skills = [['Programming Languages', ['HTML', 'CSS', 'JavaScript', 'Dart', 'Python', 'Java']], ['Frontend & Mobile', ['React', 'Flutter', 'Responsive Design', 'HTML5', 'CSS3']], ['Backend & APIs', ['Spring Boot', 'Node.js', 'REST APIs', 'Postman']], ['Database & Cloud', ['PostgreSQL', 'MySQL', 'Firebase', 'Supabase']], ['DevOps & Deployment', ['Docker', 'Git', 'GitHub Actions (CI/CD)', 'Netlify', 'Vercel']], ['QA & Testing', ['JUnit 5', 'Playwright', 'Unit Testing', 'E2E Testing', 'Automated Testing']], ['Design & Collaboration', ['Figma', 'GitHub', 'Teamwork']]];
let lang = localStorage.getItem('folio_lang') === 'en' ? 'en' : 'th';
let theme = localStorage.getItem('folio_theme') === 'light' ? 'light' : 'dark';
let filter = 'all';
const $ = id => document.getElementById(id);
const t = k => copy[lang][k] || k;
const escapeHTML = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const localized = (o) => typeof o === 'object' && o !== null ? (o[lang] || o.th || '') : o || '';
const groups = ['all', 'personal', 'university', 'internship'];
const palettes = ['#2e5678', '#75552e', '#275a54', '#5e375d', '#355878', '#425d79', '#286457', '#594276', '#515f8b', '#3c6968', '#715c33', '#28685c'];
const visualTitles = { 'nt-service': 'NT / SERVICE', 'littlemagic-queue': 'LITTLE MAGIC', 'internship-who': 'WHO / CC', 'frontend-decoded': '</>', 'internship-mn': 'MEDICAL NURSING', 'internship-sn': 'SURGICAL NURSING', 'mobile-damaged-report': 'CAMPUS CARE', 'university-group-backend': 'API / DATA', 'qa-master': 'QA / MASTER', 'qa-main': 'QA / MAIN', 'apartment-devops': 'APARTMENT / DEVOPS', 'smart-room-iot': 'SMART / ROOM' };
function applyLang() { document.documentElement.lang = lang; document.querySelectorAll('[data-i18n]').forEach(el => el.innerHTML = t(el.dataset.i18n)); $('langToggle').textContent = lang === 'th' ? 'EN' : 'TH'; renderFilters(); renderProjects(); renderSkills(); localStorage.setItem('folio_lang', lang); }
function renderFilters() { $('filters').innerHTML = groups.map(g => `<button class="filter ${g === filter ? 'active' : ''}" data-filter="${g}" aria-pressed="${g === filter}">${t(g)}</button>`).join(''); document.querySelectorAll('[data-filter]').forEach(b => b.addEventListener('click', () => { filter = b.dataset.filter; renderFilters(); renderProjects(); })); }
function projectPreview(p, index) {
  const id = p.id;
  const domain = p.addressUrl || (p.links?.github ? 'github.com / project repository' : 'university / project');
  const safeDomain = escapeHTML(domain);
  const presets = {
    'nt-service': { brand: 'NT<span>SERVICE</span>', nav: 'HOME　 SERVICES　 CONTACT', eyebrow: 'YOUR TRUSTED AUTO CARE', headline: 'KEEP YOUR<br>CAR <em>RUNNING.</em>', foot: 'FAMILY BUSINESS · WEB APPLICATION', style: 'garage' },
    'littlemagic-queue': { brand: 'little<span>magic <i class="fa-solid fa-star" aria-hidden="true"></i></span>', nav: 'BOOK　 PLAY　 EXPLORE', eyebrow: 'BOARD GAME CAFÉ', headline: 'A LITTLE<br><em>MAGIC.</em>', foot: 'BOOKING · REAL-TIME QUEUE', style: 'magic' },
    'frontend-decoded': { brand: '&lt;/&gt; <span>DECODED</span>', nav: 'HTML　 CSS　 JS', eyebrow: 'LEARN BY BUILDING', headline: 'CODE.<br><em>CREATE.</em>', foot: 'INTERACTIVE LEARNING', style: 'code' },
    'internship-who': { brand: 'WHO <span>CC</span>', nav: 'ABOUT　 RESEARCH', eyebrow: 'MAHIDOL UNIVERSITY', headline: 'HEALTH<br><em>FOR ALL.</em>', foot: 'INSTITUTIONAL WEBSITE', style: 'health' },
    'internship-mn': { brand: 'MAHIDOL <span>ICT</span>', nav: 'ACADEMICS　 PEOPLE', eyebrow: 'FACULTY OF NURSING', headline: 'MEDICAL<br><em>NURSING.</em>', foot: 'INTERNSHIP · WEB', style: 'health' },
    'internship-sn': { brand: 'MAHIDOL <span>ICT</span>', nav: 'ACADEMICS　 NEWS', eyebrow: 'FACULTY OF NURSING', headline: 'SURGICAL<br><em>NURSING.</em>', foot: 'INTERNSHIP · WEB', style: 'health' },
    'mobile-damaged-report': { brand: 'CAMPUS <span>CARE</span>', nav: 'REPORT　 TRACK', eyebrow: 'MOBILE APPLICATION', headline: 'REPORT.<br><em>RESOLVE.</em>', foot: 'FLUTTER · REST API', style: 'campus' },
    'university-group-backend': { brand: 'API <span>/ DATA</span>', nav: 'CLIENT　 API　 DB', eyebrow: 'UNIVERSITY PROJECT', headline: 'DATA IN.<br><em>VALUE OUT.</em>', foot: 'NODE.JS · MYSQL', style: 'code' },
    'qa-master': { brand: 'QUALITY <span>ASSURANCE</span>', nav: 'TEST　 VERIFY', eyebrow: 'SOFTWARE TESTING · MASTER', headline: 'TEST.<br><em>IMPROVE.</em>', foot: 'QA · MASTER BRANCH', style: 'qa' },
    'qa-main': { brand: 'QUALITY <span>ASSURANCE</span>', nav: 'TEST　 VERIFY', eyebrow: 'SOFTWARE TESTING · MAIN', headline: 'BUILD.<br><em>VERIFY.</em>', foot: 'QA · MAIN BRANCH', style: 'qa' },
    'apartment-devops': { brand: 'APARTMENT <span>APP</span>', nav: 'DASHBOARD　 UNITS', eyebrow: 'FULL-STACK · DEVOPS', headline: 'BUILD.<br><em>DEPLOY.</em>', foot: 'REACT · SPRING BOOT · CI/CD', style: 'apartment' },
    'smart-room-iot': { brand: 'SMART <span>ROOM</span>', nav: 'SENSORS　 ALERTS', eyebrow: 'ESP32 · INTERNET OF THINGS', headline: 'SENSE.<br><em>ALERT.</em>', foot: 'MQTT · NODE-RED · TELEGRAM', style: 'iot' }
  };
  const preset = presets[id] || {
    brand: escapeHTML(localized(p.title)).slice(0, 34), nav: 'OVERVIEW　 PROJECT',
    eyebrow: escapeHTML(localized(p.category)), headline: 'EXPLORE<br><em>THE PROJECT.</em>',
    foot: escapeHTML((p.tech || []).slice(0, 3).join(' · ')), style: 'generic'
  };
  return `<div class="project-visual project-preview preview-${preset.style}" aria-label="${escapeHTML(localized(p.title))}">
    <div class="preview-browser"><span class="browser-dots"><i></i><i></i><i></i></span><span class="browser-domain">${safeDomain}</span><span class="browser-arrow"><i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i></span></div>
    <div class="preview-page"><div class="preview-navbar"><strong>${preset.brand}</strong><small>${preset.nav}</small></div>
    <div class="preview-content"><span class="preview-eyebrow">${preset.eyebrow}</span><div class="preview-headline">${preset.headline}</div><div class="preview-bottom"><span>${preset.foot}</span></div></div>
    <div class="preview-deco" aria-hidden="true"></div></div>
  </div>`;
}

function renderProjects() {
  const data = PROJECTS.filter(p => filter === 'all' || p.groupType === filter);
  $('projectCount').textContent = `${String(data.length).padStart(2, '0')} PROJECTS`;
  $('projectGrid').innerHTML = data.map(p => {
    const ix = PROJECTS.indexOf(p);
    const category = localized(p.category);
    const desc = localized(p.desc);
    const title = localized(p.title);
    const links = p.links || {};
    return `<article class="project-card reveal visible">
      ${projectPreview(p, ix)}
      <div class="project-body">
        <div class="project-topline"><span>${escapeHTML(category)}</span><span>${String(ix + 1).padStart(2, '0')} / ${PROJECTS.length}</span></div>
        <h3>${escapeHTML(title)}</h3><p>${escapeHTML(desc)}</p>
        <div class="chips">${(p.tech || []).slice(0, 5).map(x => `<span class="chip">${escapeHTML(x)}</span>`).join('')}</div>
        <div class="project-footer"><button type="button" data-project="${ix}">${t('details')} <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i></button>
        ${links.github ? `<a href="${escapeHTML(links.github)}" target="_blank" rel="noopener noreferrer">GITHUB <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i></a>` : links.live ? `<a href="${escapeHTML(links.live)}" target="_blank" rel="noopener noreferrer">${t('demo')} <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i></a>` : links.report ? `<a href="${escapeHTML(links.report)}" target="_blank" rel="noopener noreferrer">PDF <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i></a>` : '<span></span>'}</div>
      </div></article>`;
  }).join('');
  document.querySelectorAll('[data-project]').forEach(b => b.addEventListener('click', () => openProject(Number(b.dataset.project))));
}
function renderSkills() { $('skillsGrid').innerHTML = skills.map(([name, items], i) => `<article class="skill-card reveal visible"><span class="skill-index">0${i + 1} / TOOLKIT</span><h3>${name}</h3><div class="skill-list">${items.map(x => `<span>${escapeHTML(x)}</span>`).join('')}</div></article>`).join(''); }
function openProject(i) { const p = PROJECTS[i], links = p.links || {}, features = localized(p.features), learnings = localized(p.learnings); const list = a => Array.isArray(a) && a.length ? `<ul>${a.map(x => `<li>${escapeHTML(x)}</li>`).join('')}</ul>` : ''; const buttons = [['live', 'demo'], ['github', 'source'], ['figma', 'figma'], ['report', 'report']].filter(([key]) => links[key]).map(([key, label]) => `<a href="${escapeHTML(links[key])}" target="_blank" rel="noopener noreferrer">${t(label)} <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i></a>`).join(''); $('dialogContent').innerHTML = `<div class="section-index">${escapeHTML(localized(p.category))}</div><h2>${escapeHTML(localized(p.title))}</h2><p>${escapeHTML(localized(p.desc))}</p><div class="chips">${(p.tech || []).map(x => `<span class="chip">${escapeHTML(x)}</span>`).join('')}</div>${Array.isArray(features) && features.length ? `<h3 style="margin-top:26px">${t('features')}</h3>${list(features)}` : ''}${Array.isArray(learnings) && learnings.length ? `<h3 style="margin-top:22px">${t('learnings')}</h3>${list(learnings)}` : ''}<div class="dialog-links">${buttons}</div>`; $('projectDialog').showModal(); }
function applyTheme() { document.body.classList.toggle('light', theme === 'light'); $('themeToggle').innerHTML = theme === 'light' ? '<i class="fa-solid fa-moon" aria-hidden="true"></i>' : '<i class="fa-solid fa-sun" aria-hidden="true"></i>'; localStorage.setItem('folio_theme', theme); }
$('themeToggle').addEventListener('click', () => { theme = theme === 'dark' ? 'light' : 'dark'; applyTheme(); });
$('langToggle').addEventListener('click', () => { lang = lang === 'th' ? 'en' : 'th'; applyLang(); });
$('menuToggle').addEventListener('click', () => { const opened = $('navLinks').classList.toggle('open'); $('menuToggle').setAttribute('aria-expanded', String(opened)); });
document.querySelectorAll('.nav-links a').forEach(a => a.addEventListener('click', () => { $('navLinks').classList.remove('open'); $('menuToggle').setAttribute('aria-expanded', 'false'); }));
$('closeDialog').addEventListener('click', () => $('projectDialog').close());
$('projectDialog').addEventListener('click', e => { if (e.target === $('projectDialog'))
    $('projectDialog').close(); });
async function loadProjects() {
    try {
        const response = await fetch('js/projects.json', { cache: 'no-store' });
        if (!response.ok)
            throw new Error(`HTTP ${response.status}`);
        const records = await response.json();
        if (!Array.isArray(records))
            throw new Error('projects.json must contain an array');
        const ids = new Set();
        for (const record of records) {
            if (!record || typeof record.id !== 'string' || !record.id.trim() || ids.has(record.id) ||
                !record.title?.th || !record.title?.en || !record.desc?.th || !record.desc?.en ||
                !record.groupType || !Array.isArray(record.tech)) {
                throw new Error('Invalid or duplicate project record: ' + (record?.id || 'unknown'));
            }
            ids.add(record.id);
        }
        PROJECTS = records;
        applyLang();
    }
    catch (error) {
        console.error('Could not load portfolio projects:', error);
        $('projectCount').textContent = '— PROJECTS';
        $('projectGrid').innerHTML = '<p role="alert">ไม่สามารถโหลดข้อมูลโปรเจกต์ได้ / Could not load projects. Please run the website using a local web server (see README.md).</p>';
    }
}
applyTheme();
loadProjects();
const observer = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) {
    e.target.classList.add('visible');
    observer.unobserve(e.target);
} }), { threshold: .08 });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

