const chapters = [...document.querySelectorAll('.atlas-chapter')];

const openLinkedChapter = () => {
  if (!/^#chapter-(?:[1-9]|1[0-3])$/.test(window.location.hash)) return;
  const chapter = document.getElementById(window.location.hash.slice(1));
  if (!chapter) return;
  chapter.open = true;
  requestAnimationFrame(() => chapter.scrollIntoView({ block: 'start' }));
};
window.addEventListener('hashchange', openLinkedChapter);
openLinkedChapter();

const pageMenu = document.querySelector('.selected-atlas-rail');
const pageMenuButton = document.querySelector('.atlas-menu-toggle');
if (pageMenu && pageMenuButton) {
  document.documentElement.classList.add('atlas-js');
  const navEntries = [...pageMenu.querySelectorAll('nav a[href^="#"]')]
    .map(link => ({ link, section: document.getElementById(link.hash.slice(1)) }))
    .filter(entry => entry.section);
  let activeUpdateQueued = false;
  const updateActiveSection = () => {
    activeUpdateQueued = false;
    const readingLine = Math.min(window.innerHeight * .35, 250);
    let active = null;
    for (const entry of navEntries) {
      if (entry.section.getBoundingClientRect().top <= readingLine) active = entry.link;
    }
    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
      active = navEntries.at(-1)?.link ?? active;
    }
    for (const { link } of navEntries) {
      if (link === active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  };
  const queueActiveUpdate = () => {
    if (activeUpdateQueued) return;
    activeUpdateQueued = true;
    requestAnimationFrame(updateActiveSection);
  };
  window.addEventListener('scroll', queueActiveUpdate, { passive: true });
  window.addEventListener('resize', queueActiveUpdate);
  window.addEventListener('hashchange', queueActiveUpdate);
  window.addEventListener('load', queueActiveUpdate);
  queueActiveUpdate();
  const closePageMenu = () => {
    pageMenu.classList.remove('is-open');
    pageMenuButton.setAttribute('aria-expanded', 'false');
  };
  pageMenuButton.addEventListener('click', () => {
    const open = pageMenu.classList.toggle('is-open');
    pageMenuButton.setAttribute('aria-expanded', String(open));
  });
  pageMenu.querySelector('nav').addEventListener('click', event => {
    if (event.target.closest('a')) closePageMenu();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && pageMenu.classList.contains('is-open')) {
      closePageMenu();
      pageMenuButton.focus();
    }
  });
  document.addEventListener('click', event => {
    if (!pageMenu.contains(event.target)) closePageMenu();
  });
  window.matchMedia('(max-width: 800px)').addEventListener('change', closePageMenu);
}

document.querySelector('#atlas-expand-all')?.addEventListener('click', () => {
  for (const chapter of chapters) chapter.open = true;
});

document.querySelector('#atlas-collapse-all')?.addEventListener('click', () => {
  for (const chapter of chapters) chapter.open = false;
});

document.querySelector('#atlas-video-load')?.addEventListener('click', event => {
  const id = event.currentTarget.dataset.videoId;
  if (!/^[A-Za-z0-9_-]{11}$/.test(id)) return;
  const frame = document.createElement('iframe');
  frame.title = 'Quantum Mechanics book introduction on YouTube';
  frame.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1`;
  frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
  frame.allowFullscreen = true;
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  event.currentTarget.replaceWith(frame);
});

document.querySelector('#atlas-contact-form')?.addEventListener('submit', event => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const name = form.elements.namedItem('name').value.trim();
  const email = form.elements.namedItem('email').value.trim();
  const message = form.elements.namedItem('message').value.trim();
  const subject = 'Quantum Mechanics companion site message';
  const body = `Name: ${name}\nEmail: ${email}\n\n${message}`;
  const destination = `mailto:marioreis@id.uff.br?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  document.querySelector('#atlas-contact-status').textContent = 'Your email application should open with the message prepared. Please send it there to complete the contact.';
  window.location.href = destination;
});
