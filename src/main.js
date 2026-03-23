import { gsap } from 'gsap';
import { createCity, enableZoomPan } from './city.js';
import { createBuilding, animateConstruction, highlightFloor, moveElevator } from './building.js';
import { renderPanel, transitionPanel } from './panel.js';
import { SoundEngine } from './sound.js';

const FLOORS = [
  { id: 'R', label: 'thoughts' },
  { id: '2', label: 'recent-career' },
  { id: '1', label: 'early-career' },
  { id: 'G', label: 'me' },
];

const FLOOR_TITLES = {
  G: 'Bharath Chippa',
  1: 'Early Career | Bharath Chippa',
  2: 'Recent Career | Bharath Chippa',
  R: 'Thoughts | Bharath Chippa',
};

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let currentFloor = 'G';
let detailInitialized = false;
const sound = new SoundEngine();

function init() {
  const cityView = document.getElementById('city-view');
  const detailView = document.getElementById('detail-view');
  const cityWrapper = cityView.querySelector('.city-wrapper');

  // Sound toggle
  const soundToggle = document.getElementById('sound-toggle');
  if (sound.muted) soundToggle.classList.add('muted');
  soundToggle.addEventListener('click', () => {
    sound.init();
    const muted = sound.toggleMute();
    soundToggle.classList.toggle('muted', muted);
  });

  // Init sound on first interaction
  const initSoundOnce = () => {
    sound.init();
    document.removeEventListener('click', initSoundOnce);
    document.removeEventListener('touchstart', initSoundOnce);
  };
  document.addEventListener('click', initSoundOnce);
  document.addEventListener('touchstart', initSoundOnce);
  sound.init();

  // Create city
  const { svg: citySvg, sim: citySim } = createCity();
  cityWrapper.appendChild(citySvg);
  enableZoomPan(citySvg);
  citySim.start();

  // Start city ambience on first interaction
  const startAmbienceOnce = () => {
    sound.init();
    sound.startAmbience();
    document.removeEventListener('click', startAmbienceOnce);
    document.removeEventListener('touchstart', startAmbienceOnce);
  };
  document.addEventListener('click', startAmbienceOnce);
  document.addEventListener('touchstart', startAmbienceOnce);

  // Fade in city
  if (!prefersReducedMotion) {
    gsap.fromTo(citySvg, { opacity: 0 }, { opacity: 1, duration: 1.5, ease: 'power2.out' });
  }

  // Pulse the "ENTER" hint
  const hint = citySvg.querySelector('.city-hint');
  if (hint && !prefersReducedMotion) {
    gsap.to(hint, {
      'fill-opacity': 0.15,
      duration: 1.5,
      yoyo: true,
      repeat: -1,
      ease: 'sine.inOut',
    });
  }

  // Click hero building -> zoom into detail view
  const heroBldg = citySvg.querySelector('#hero-building');
  if (heroBldg) {
    heroBldg.addEventListener('click', () => enterDetailView());
  }

  // Back button
  document.getElementById('back-to-city').addEventListener('click', () => exitDetailView());

  // Handle popstate
  window.addEventListener('popstate', (e) => {
    if (e.state && e.state.view === 'city') {
      exitDetailView(false);
    } else if (e.state && e.state.view === 'detail') {
      enterDetailView(false);
      if (e.state.floor) selectFloor(e.state.floor, false);
    }
  });

  // Set initial state
  history.replaceState({ view: 'city' }, '', '/');
}

function enterDetailView(pushState = true) {
  const cityView = document.getElementById('city-view');
  const detailView = document.getElementById('detail-view');

  // Elevator ding + fade out ambience
  sound.playElevatorDing();
  sound.stopAmbience();

  if (pushState) {
    history.pushState({ view: 'detail', floor: 'G' }, '', '/');
  }

  if (prefersReducedMotion) {
    cityView.classList.remove('active');
    detailView.classList.add('active');
    initDetailView();
    return;
  }

  // Zoom transition: city fades + scales, detail materializes
  const citySvg = cityView.querySelector('#city-svg');
  const heroBldg = citySvg?.querySelector('#hero-building');

  // Calculate zoom target
  let transformOrigin = '50% 50%';
  if (heroBldg) {
    const svgRect = citySvg.getBoundingClientRect();
    const heroRect = heroBldg.getBoundingClientRect();
    const cx = ((heroRect.left + heroRect.width / 2 - svgRect.left) / svgRect.width) * 100;
    const cy = ((heroRect.top + heroRect.height / 2 - svgRect.top) / svgRect.height) * 100;
    transformOrigin = `${cx}% ${cy}%`;
  }

  gsap.to(cityView, {
    opacity: 0,
    scale: 2.5,
    filter: 'blur(8px)',
    duration: 0.8,
    ease: 'power2.in',
    transformOrigin,
    onComplete: () => {
      cityView.classList.remove('active');
      // Reset city transform for return
      gsap.set(cityView, { scale: 1, filter: 'none', opacity: 1 });

      detailView.classList.add('active');
      gsap.fromTo(detailView,
        { opacity: 0, filter: 'blur(6px)' },
        { opacity: 1, filter: 'blur(0px)', duration: 0.6, ease: 'power2.out' }
      );
      initDetailView();
    }
  });
}

function exitDetailView(pushState = true) {
  const cityView = document.getElementById('city-view');
  const detailView = document.getElementById('detail-view');

  // Resume city ambience
  sound.resumeAmbience();

  if (pushState) {
    history.pushState({ view: 'city' }, '', '/');
  }

  if (prefersReducedMotion) {
    detailView.classList.remove('active');
    cityView.classList.add('active');
    return;
  }

  gsap.to(detailView, {
    opacity: 0,
    filter: 'blur(6px)',
    duration: 0.4,
    ease: 'power2.in',
    onComplete: () => {
      detailView.classList.remove('active');
      gsap.set(detailView, { opacity: 1, filter: 'none' });

      cityView.classList.add('active');
      gsap.fromTo(cityView,
        { opacity: 0, scale: 1.5, filter: 'blur(4px)' },
        { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 0.7, ease: 'power2.out' }
      );
    }
  });
}

function initDetailView() {
  if (detailInitialized) return;
  detailInitialized = true;

  const buildingWrapper = document.querySelector('#detail-view .building-wrapper');
  const panelContainer = document.querySelector('#detail-view .panel-container');

  const svg = createBuilding();
  svg.setAttribute('role', 'navigation');
  svg.setAttribute('aria-label', 'Click a floor to navigate');
  buildingWrapper.appendChild(svg);

  // Floor click handlers
  ['G', '1', '2', 'R'].forEach(id => {
    const floorGroup = svg.querySelector(`#floor-${id}`);
    if (floorGroup) {
      floorGroup.addEventListener('click', () => selectFloor(id));
    }
  });

  panelContainer.setAttribute('role', 'region');
  panelContainer.setAttribute('aria-live', 'polite');

  currentFloor = 'G';
  renderPanel(currentFloor, panelContainer);

  if (!prefersReducedMotion) {
    panelContainer.style.opacity = '0';
    panelContainer.style.transform = 'translateY(10px)';

    animateConstruction(svg, sound, () => {
      highlightFloor(currentFloor);
      gsap.to(panelContainer, {
        opacity: 1, y: 0, duration: 0.5, ease: 'power2.out',
      });
    });
  } else {
    highlightFloor(currentFloor);
  }
}

const FLOOR_ORDER = { G: 0, 1: 1, 2: 2, R: 3 };

function selectFloor(floorId, pushState = true) {
  if (floorId === currentFloor && pushState) return;

  // Elevator ding on floor change
  sound.playElevatorDing();

  const prevIndex = FLOOR_ORDER[currentFloor];
  const nextIndex = FLOOR_ORDER[floorId];
  const goingUp = nextIndex > prevIndex;
  currentFloor = floorId;

  // Highlight the floor on the building
  highlightFloor(floorId);

  // Move the elevator car
  const elevatorTl = moveElevator(floorId);

  // Slide panel content in sync — slide direction matches elevator
  const panelContainer = document.querySelector('#detail-view .panel-container');
  const slideOut = goingUp ? 40 : -40;
  const slideIn = goingUp ? -30 : 30;

  gsap.to(panelContainer, {
    opacity: 0,
    y: slideOut,
    filter: 'blur(3px)',
    duration: 0.3,
    ease: 'power2.in',
    onComplete: () => {
      renderPanel(floorId, panelContainer);
      gsap.fromTo(panelContainer,
        { opacity: 0, y: slideIn, filter: 'blur(3px)' },
        { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.4, ease: 'power2.out' }
      );
    }
  });

  document.title = FLOOR_TITLES[floorId] || 'Bharath Chippa';

  if (pushState) {
    const floorDef = FLOORS.find(f => f.id === floorId);
    const path = floorId === 'G' ? '/' : `/${floorDef.label}`;
    history.pushState({ view: 'detail', floor: floorId }, '', path);
  }
}

document.addEventListener('DOMContentLoaded', init);
