import { gsap } from 'gsap';
import { portfolioData } from './data.js';

// SVG icon paths for social links
const SOCIAL_ICONS = {
  github: '<path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path>',
  linkedin: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle>',
  twitter: '<path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z"></path>',
  email: '<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline>',
};

// Simple markdown renderer
function renderMarkdown(text) {
  if (!text) return '';

  const lines = text.split('\n');
  const result = [];
  let currentParagraph = [];

  for (const line of lines) {
    if (line.match(/^### /)) {
      if (currentParagraph.length > 0) {
        result.push('<p>' + currentParagraph.join(' ') + '</p>');
        currentParagraph = [];
      }
      const headingText = line.replace(/^###\s*/, '').replace(/\*\*/g, '').trim();
      result.push('<h3>' + headingText + '</h3>');
    } else if (line.trim() === '') {
      if (currentParagraph.length > 0) {
        result.push('<p>' + currentParagraph.join(' ') + '</p>');
        currentParagraph = [];
      }
    } else {
      currentParagraph.push(line);
    }
  }

  if (currentParagraph.length > 0) {
    result.push('<p>' + currentParagraph.join(' ') + '</p>');
  }

  let html = result.join('');
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
  return html;
}

// Floor header labels
const FLOOR_LABELS = {
  G: 'FL-G // IDENTITY',
  1: 'FL-01 // EXPERIENCE [2020\u20132023]',
  2: 'FL-02 // EXPERIENCE [2023\u2013PRESENT]',
  R: 'FL-R // TRANSMISSIONS',
};

function panelHeader(floorId) {
  return `<div class="panel-header">${FLOOR_LABELS[floorId]}</div>`;
}

function renderGroundFloor() {
  const { name, title, socialLinks } = portfolioData.hero;
  return `
    ${panelHeader('G')}
    <div class="panel-content">
      <h1>${name}</h1>
      <p>${title}</p>
      <div class="social-links">
        ${socialLinks.map(link => `
          <a href="${link.url}" class="social-link" target="_blank" rel="noopener noreferrer" aria-label="${link.type}">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              ${SOCIAL_ICONS[link.type] || ''}
            </svg>
          </a>
        `).join('')}
      </div>
    </div>
  `;
}

function renderExperienceFloor(floorId) {
  const items = floorId === '1' ? portfolioData.earlyCareer : portfolioData.recentCareer;
  return `
    ${panelHeader(floorId)}
    <div class="panel-content">
      ${items.map(item => `
        <div class="experience-item">
          <h3>&gt; ${item.title} @ ${item.company}</h3>
          <p class="experience-meta">${item.timeframe}</p>
          <p>${item.description}</p>
        </div>
      `).join('')}
    </div>
  `;
}

function renderThoughtsList() {
  return `
    ${panelHeader('R')}
    <div class="panel-content">
      ${portfolioData.thoughts.map(thought => `
        <div class="thought-item" data-thought-id="${thought.id}">
          <div class="thought-title">${thought.title}</div>
          <div class="thought-date">${thought.date}</div>
          <div class="thought-summary">${thought.summary}</div>
        </div>
      `).join('')}
    </div>
  `;
}

function renderThoughtDetail(thoughtId) {
  const thought = portfolioData.thoughts.find(t => t.id === thoughtId);
  if (!thought) return '<p>Not found.</p>';

  return `
    <div class="thought-detail">
      <a href="#" class="back-link" data-back-to-thoughts>\u2190 back to transmissions</a>
      ${panelHeader('R')}
      <h1>${thought.title}</h1>
      <time>${thought.date}</time>
      <div class="thought-body">
        ${renderMarkdown(thought.content)}
      </div>
    </div>
  `;
}

// Bind thought item clicks within the panel
function bindThoughtClicks(container) {
  container.querySelectorAll('.thought-item').forEach(item => {
    item.addEventListener('click', () => {
      const id = item.dataset.thoughtId;
      container.innerHTML = renderThoughtDetail(id);
      bindBackLink(container);

      // Update URL
      history.pushState({ floor: 'R', thought: id }, '', `/thought-${id}`);
    });
  });
}

function bindBackLink(container) {
  const backLink = container.querySelector('[data-back-to-thoughts]');
  if (backLink) {
    backLink.addEventListener('click', (e) => {
      e.preventDefault();
      renderPanel('R', container);
      history.pushState({ floor: 'R' }, '', '/thoughts');
    });
  }
}

export function renderPanel(floorId, container) {
  let html;
  switch (floorId) {
    case 'G': html = renderGroundFloor(); break;
    case '1': html = renderExperienceFloor('1'); break;
    case '2': html = renderExperienceFloor('2'); break;
    case 'R': html = renderThoughtsList(); break;
    default: html = renderGroundFloor();
  }

  container.innerHTML = html;

  if (floorId === 'R') {
    bindThoughtClicks(container);
  }
}

export function transitionPanel(floorId, container) {
  // Dissolve out (blur + fade), swap, materialize in
  gsap.to(container, {
    opacity: 0,
    y: -8,
    filter: 'blur(6px)',
    duration: 0.35,
    ease: 'power2.in',
    onComplete: () => {
      renderPanel(floorId, container);
      gsap.fromTo(container,
        { opacity: 0, y: 15, filter: 'blur(4px)' },
        {
          opacity: 1, y: 0, filter: 'blur(0px)',
          duration: 0.5,
          ease: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
        }
      );
    }
  });
}
