const root = document.documentElement;
const nav = document.querySelector('nav');
const menu = document.querySelector('#menu');
const anchors = [...nav.querySelectorAll('a')];
const sections = anchors.map(link => document.querySelector(link.hash));

function save(key, value) {
  try { localStorage.setItem('ink-' + key, value); } catch { /* private browsing */ }
}

function language(lang) {
  root.lang = lang;
  document.querySelector('#cv').href = lang === 'en' ? 'Tang-Da-Huang-CV-EN.pdf' : 'Tang-Da-Huang-CV.pdf';
}

try {
  if (localStorage.getItem('ink-language') === 'en') language('en');
  if (localStorage.getItem('ink-theme') === 'dark') root.dataset.theme = 'dark';
} catch { /* keep the document defaults */ }

document.querySelector('#language').addEventListener('click', () => {
  language(root.lang === 'en' ? 'zh-CN' : 'en');
  save('language', root.lang);
  activeSection();
});

document.querySelector('#theme').addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  save('theme', root.dataset.theme);
});

function openMenu(open) {
  menu.setAttribute('aria-expanded', open);
  nav.classList.toggle('open', open);
}
menu.addEventListener('click', () => openMenu(!nav.classList.contains('open')));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) openMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    openMenu(false);
    menu.focus();
  }
});

function activeSection() {
  const end = window.scrollY + window.innerHeight >= root.scrollHeight - 3;
  const target = anchors.findIndex(link => link.hash === location.hash);
  const atTarget = target >= 0 && sections[target].getBoundingClientRect().top >= 60;
  const index = window.scrollY < 3 ? 0 : end ? (atTarget ? target : sections.length - 1) :
    sections.findLastIndex(section => section.getBoundingClientRect().top <= 92);
  anchors.forEach((link, i) => {
    if (i === index) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', activeSection, { passive:true });
window.addEventListener('resize', activeSection);
window.addEventListener('hashchange', activeSection);
activeSection();

const filters = document.querySelectorAll('[data-filter]');
function filterPapers(value) {
  filters.forEach(button => button.setAttribute('aria-pressed', button.dataset.filter === value));
  document.querySelectorAll('article').forEach(article => {
    article.hidden = value !== 'all' && article.dataset.status !== value;
  });
  activeSection();
}
filters.forEach(button => button.addEventListener('click', () => filterPapers(button.dataset.filter)));

// Index, news, and shared paper links should also work when the target is filtered out.
function revealPaper(hash) {
  if (!hash.startsWith('#paper-')) return;
  const article = document.getElementById(hash.slice(1));
  if (article?.hidden) {
    filterPapers('all');
    article.scrollIntoView();
  }
}
document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#paper-"]');
  if (link && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
    revealPaper(link.hash);
  }
});
window.addEventListener('hashchange', () => revealPaper(location.hash));

document.querySelectorAll('.summary').forEach(button => {
  const panel = document.getElementById(button.getAttribute('aria-controls'));
  button.addEventListener('click', () => {
    panel.hidden = !panel.hidden;
    button.setAttribute('aria-expanded', !panel.hidden);
  });
});
