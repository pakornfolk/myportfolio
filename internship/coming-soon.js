/** Shared placeholder for Year 3 / Year 4. Replace page content after the internship. */
const year = document.body.dataset.year;
const translations = {
  th: { title: `ฝึกงานปี ${year}`, description: 'พื้นที่สำหรับบันทึกประสบการณ์ สถานที่ฝึกงาน และผลงานที่ได้ลงมือทำจริง โดยจะอัปเดตหลังจากฝึกงานในช่วงนี้', backInternship: 'กลับหน้าฝึกงาน', backPortfolio: 'กลับ Portfolio' },
  en: { title: `Year ${year} internship`, description: 'A space reserved for future internship experience, projects and practical work. Details will be added after completing this internship.', backInternship: 'Internship overview', backPortfolio: 'Back to portfolio' }
};
let lang = localStorage.getItem('folio_lang') === 'en' ? 'en' : 'th';
let theme = localStorage.getItem('folio_theme') === 'light' ? 'light' : 'dark';
function renderLanguage() {
  const t = translations[lang];
  document.documentElement.lang = lang;
  for (const id of ['title', 'description', 'backInternship', 'backPortfolio']) {
    const elementId = id === 'title' ? 'pageTitle' : id === 'description' ? 'pageDescription' : id;
    document.getElementById(elementId).textContent = t[id];
  }
  document.getElementById('langToggle').textContent = lang === 'th' ? 'EN' : 'TH';
  localStorage.setItem('folio_lang', lang);
}
function renderTheme() {
  document.body.classList.toggle('light', theme === 'light');
  document.getElementById('themeToggle').innerHTML = theme === 'light' ? '<i class="fa-solid fa-moon" aria-hidden="true"></i>' : '<i class="fa-solid fa-sun" aria-hidden="true"></i>';
  localStorage.setItem('folio_theme', theme);
}
document.getElementById('langToggle').addEventListener('click', () => { lang = lang === 'th' ? 'en' : 'th'; renderLanguage(); });
document.getElementById('themeToggle').addEventListener('click', () => { theme = theme === 'dark' ? 'light' : 'dark'; renderTheme(); });
renderLanguage();
renderTheme();
