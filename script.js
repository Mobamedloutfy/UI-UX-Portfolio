/* ===== script.js — Mohamed Loutfy Portfolio ===== */

// ---- Theme Toggle Logic ----
const themeToggle = document.getElementById('themeToggle');
const savedTheme = localStorage.getItem('theme');
const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
let currentTheme = savedTheme || (prefersDark ? 'dark' : 'light');

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('theme', theme);
}
applyTheme(currentTheme);

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
    applyTheme(currentTheme);
  });
}

// ---- Navbar Scroll Behavior ----
const navbar = document.getElementById('navbar');
let lastScrollY = 0;

window.addEventListener('scroll', () => {
  const currentScrollY = window.scrollY;
  
  // Scrolled background & blur
  if (currentScrollY > 20) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
  
  // Smart Hide/Show (Vertical only)
  if (currentScrollY > lastScrollY && currentScrollY > 150) {
    navbar.classList.add('hide-nav');
  } else {
    navbar.classList.remove('hide-nav');
  }
  
  lastScrollY = currentScrollY;
  updateActiveNav();
});

// ---- Active Nav Link ----
function updateActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');
  let current = '';
  sections.forEach(section => {
    const sectionTop = section.offsetTop - 120;
    if (window.scrollY >= sectionTop) current = section.getAttribute('id');
  });
  navLinks.forEach(link => {
    link.classList.toggle('active', link.getAttribute('href') === '#' + current);
  });
}

// ---- Hamburger Menu ----
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');

hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  navLinks.classList.toggle('open');
});

navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    navLinks.classList.remove('open');
  });
});

// ---- Counter Animation ----
function animateCounter(el) {
  const target = parseInt(el.getAttribute('data-target'));
  const duration = 2000;
  const step = target / (duration / 16);
  let current = 0;
  const timer = setInterval(() => {
    current += step;
    if (current >= target) {
      current = target;
      clearInterval(timer);
    }
    el.textContent = Math.floor(current);
  }, 16);
}

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCounter(entry.target);
      counterObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll('.stat-number').forEach(el => counterObserver.observe(el));

// ---- Skill Bar & Counter Animation ----
const skillObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const card = entry.target;
      const fill = card.querySelector('.skill-bar-fill');
      const toolFill = card.querySelector('.tool-bar-fill');
      const percentEl = card.querySelector('.skill-percent');
      
      if (fill) {
        const width = fill.getAttribute('data-width');
        setTimeout(() => { 
          fill.style.width = width + '%'; 
        }, 200);
      }

      if (toolFill) {
        const width = toolFill.getAttribute('data-width');
        setTimeout(() => {
          toolFill.style.width = width + '%'; 
        }, 200);
      }
      
      if (percentEl) {
        animateCounter(percentEl);
      }
      
      skillObserver.unobserve(card);
    }
  });
}, { threshold: 0.2 });

document.querySelectorAll('.skill-card').forEach(el => skillObserver.observe(el));
document.querySelectorAll('.tool-bar-card').forEach(el => skillObserver.observe(el));

// ---- Scroll Reveal ----
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => {
        entry.target.classList.add('visible');
      }, (entry.target.dataset.delay || 0));
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

// Add reveal classes dynamically
const revealSections = [
  { selector: '.about-img-wrapper', cls: 'reveal-left' },
  { selector: '.about-content', cls: 'reveal-right' },
  { selector: '.work-card', cls: 'reveal', delayMult: 100 },
  { selector: '.skill-card', cls: 'reveal', delayMult: 80 },
  { selector: '.tool-item', cls: 'reveal', delayMult: 50 },
  { selector: '.tool-bar-card', cls: 'reveal', delayMult: 80 },
  { selector: '.contact-form', cls: 'reveal-right' },
  { selector: '.section-header', cls: 'reveal' },
];

revealSections.forEach(({ selector, cls, delayMult }) => {
  document.querySelectorAll(selector).forEach((el, i) => {
    el.classList.add(cls);
    if (delayMult) el.dataset.delay = i * delayMult;
    revealObserver.observe(el);
  });
});

// ---- Work Filter ----
const filterBtns = document.querySelectorAll('.filter-btn');
const workCards = document.querySelectorAll('.work-card');

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.getAttribute('data-filter');
    workCards.forEach(card => {
      const category = card.getAttribute('data-category');
      if (filter === 'all' || category === filter) {
        card.classList.remove('hidden');
        card.style.animation = 'fadeInUp 0.4s ease forwards';
      } else {
        card.classList.add('hidden');
      }
    });
  });
});

// ---- Contact Form ----
const contactForm = document.getElementById('contactForm');
const formSuccess = document.getElementById('formSuccess');
const submitBtn = document.getElementById('submitBtn');

// ---- Contact Form Submission ----
if (contactForm) {
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    submitBtn.disabled = true;
    const btnText = submitBtn.querySelector('span');
    const originalText = btnText.textContent;
    btnText.textContent = 'Sending...';
    
    try {
      const formData = new FormData(contactForm);
      const response = await fetch(contactForm.action, {
        method: 'POST',
        body: formData,
        headers: {
          'Accept': 'application/json'
        }
      });
      
      const result = await response.json();
      
      if (response.ok && result.success) {
        contactForm.reset();
        formSuccess.classList.add('show');
        setTimeout(() => formSuccess.classList.remove('show'), 5000);
      } else {
        alert(result.message || 'Oops! There was a problem submitting your form.');
      }
    } catch (error) {
      alert('Oops! There was a problem submitting your form. Please check your internet connection.');
    } finally {
      submitBtn.disabled = false;
      btnText.textContent = originalText;
    }
  });
}

// ---- Hero Card 3D Tilt ----
const heroCard = document.getElementById('heroCard');
if (heroCard) {
  heroCard.addEventListener('mousemove', (e) => {
    const rect = heroCard.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    heroCard.style.transform = `perspective(600px) rotateX(${-y * 10}deg) rotateY(${x * 10}deg) scale(1.02)`;
  });
  heroCard.addEventListener('mouseleave', () => {
    heroCard.style.transform = '';
  });
}

// ---- Smooth Scroll for all anchor links ----
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', (e) => {
    e.preventDefault();
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// ---- Preloader Logic ----
window.addEventListener('load', () => {
  const preloader = document.getElementById('preloader');
  
  // Minimum display time of 1.5 seconds as requested
  setTimeout(() => {
    if (preloader) {
      preloader.classList.add('hide');
      
      // Allow transition to complete before removing from DOM
      setTimeout(() => {
        preloader.remove();
      }, 1000);
    }
  }, 1500);
});


// ---- Parallax Orbs ----
window.addEventListener('scroll', () => {
  const scrollY = window.scrollY;
  const orb1 = document.querySelector('.orb-1');
  const orb2 = document.querySelector('.orb-2');
  const orb3 = document.querySelector('.orb-3');
  if (orb1) orb1.style.transform = `translateY(${scrollY * 0.15}px)`;
  if (orb2) orb2.style.transform = `translateY(${scrollY * -0.1}px)`;
  if (orb3) orb3.style.transform = `translateY(${scrollY * 0.08}px)`;
}, { passive: true });

console.log('%c✨ Mohamed Loutfy Portfolio', 'color:#9333ea;font-size:20px;font-weight:bold;');
console.log('%cUI/UX Designer | Built with passion', 'color:#06b6d4;font-size:13px;');

// ---- Project Modal Logic ----

const portfolioProjects = {
  'shatabni': {
    tag: 'Web & Mobile App',
    title: 'Shatabni: End-to-End Construction Solution',
    desc: 'A comprehensive multi-platform solution designed to bridge the gap between office owners, design engineers, site supervisors, and clients. Featuring specialized interfaces for real-time project tracking and seamless coordination.',
    hashtags: ['#ConstructionSaaS', '#ProjectTracking', '#DesignEngineering', '#PropTech', '#UIUX'],
    images: [
      // Owner Dashboard
      'project-7/owner-dashboard/intro.jpg',
      'project-7/design-system.jpg',
      'project-7/owner-dashboard/1.jpg',
      'project-7/owner-dashboard/2.jpg',
      'project-7/owner-dashboard/3.jpg',
      'project-7/owner-dashboard/4.jpg',
      'project-7/owner-dashboard/5.jpg',
      'project-7/owner-dashboard/6.jpg',
      'project-7/owner-dashboard/7.jpg',
      'project-7/owner-dashboard/8.jpg',
      'project-7/owner-dashboard/9.jpg',
      'project-7/owner-dashboard/10.jpg',
      'project-7/owner-dashboard/11.jpg',
      'project-7/owner-dashboard/12.jpg',
      'project-7/owner-dashboard/13.jpg',
      'project-7/owner-dashboard/14.jpg',
      'project-7/owner-dashboard/15.jpg',
      'project-7/owner-dashboard/16.jpg',
      'project-7/owner-dashboard/17.jpg',
      'project-7/owner-dashboard/18.jpg',
      'project-7/owner-dashboard/19.jpg',
      'project-7/owner-dashboard/20.jpg',
      'project-7/owner-dashboard/21.jpg',
      'project-7/owner-dashboard/22.jpg',
      'project-7/owner-dashboard/23.jpg',
      'project-7/owner-dashboard/24.jpg',
      'project-7/owner-dashboard/25.jpg',
      'project-7/owner-dashboard/26.jpg',
      'project-7/owner-dashboard/27.jpg',
      'project-7/owner-dashboard/28.jpg',
      'project-7/owner-dashboard/29.jpg',
      // Design Dashboard
      'project-7/design-dashboard/intro.png',
      'project-7/design-dashboard/1.jpg',
      'project-7/design-dashboard/2.jpg',
      'project-7/design-dashboard/3.jpg',
      'project-7/design-dashboard/4.jpg',
      'project-7/design-dashboard/5.jpg',
      'project-7/design-dashboard/6.jpg',
      'project-7/design-dashboard/7.jpg',
      'project-7/design-dashboard/8.jpg',
      'project-7/design-dashboard/9.jpg',
      'project-7/design-dashboard/10.jpg',
      'project-7/design-dashboard/11.jpg',
      'project-7/design-dashboard/12.jpg',
      'project-7/design-dashboard/13.jpg',
      'project-7/design-dashboard/14.jpg',
      'project-7/design-dashboard/15.jpg',
      'project-7/design-dashboard/16.jpg',
      'project-7/design-dashboard/17.jpg',
      'project-7/design-dashboard/18.jpg',
      // App 1
      'project-7/app-1/intro.png',
      'project-7/app-1/1.png',
      'project-7/app-1/2.png',
      'project-7/app-1/3.png',
      'project-7/app-1/4.png',
      'project-7/app-1/5.png',
      'project-7/app-1/6.png',
      // App 2
      'project-7/app-2/intro.png',
      'project-7/app-2/4.png'
    ]
  },
  'doctorSaas': {
    tag: 'Web Design',
    title: 'Doctor SaaS - Web Design',
    desc: 'Doctor SaaS is a premium, all-in-one medical management suite designed to modernize clinical workflows. It features a comprehensive ecosystem including a patient portal, specialized dashboards for clinic owners, doctors, and nurses, and a powerful administrative control center.\n\nThe project focuses on high-efficiency data management and a clean, accessible UI that ensures healthcare professionals can focus on patient care rather than software complexity.\n\nKey modules included:\n• Patient Website: Seamless booking and health record access\n• Clinic Owner Dashboard: Business analytics and management tools\n• Staff Portals: Tailored experience for Doctors and Nurses\n• Landing Page: High-conversion presentation for the SaaS platform\n• Admin Dashboard: Full-scale system control and user management',
    hashtags: ['#DesignFigma', '#DoctorAppointment', '#SaaS', '#HealthTech'],
    images: [
      // Patient Website
      'project-5/patient-website/intro.jpg',
      'project-5/design-system-1.jpg',
      'project-5/design-system-2.jpg',
      'project-5/patient-website/1.jpg',
      'project-5/patient-website/2.jpg',
      'project-5/patient-website/3.jpg',
      'project-5/patient-website/4.jpg',
      'project-5/patient-website/5.jpg',
      'project-5/patient-website/6.jpg',
      'project-5/patient-website/7.jpg',
      'project-5/patient-website/8.jpg',
      'project-5/patient-website/9.jpg',
      'project-5/patient-website/10.jpg',
      'project-5/patient-website/11.jpg',
      'project-5/patient-website/12.jpg',
      'project-5/patient-website/13.jpg',
      'project-5/patient-website/14.jpg',
      'project-5/patient-website/15.jpg',
      // Clinic Owner Dashboard
      'project-5/clinic-owner-dashboard/intro.jpg',
      'project-5/clinic-owner-dashboard/1.jpg',
      'project-5/clinic-owner-dashboard/2.jpg',
      'project-5/clinic-owner-dashboard/3.jpg',
      'project-5/clinic-owner-dashboard/4.jpg',
      'project-5/clinic-owner-dashboard/5.jpg',
      'project-5/clinic-owner-dashboard/6.jpg',
      'project-5/clinic-owner-dashboard/7.jpg',
      'project-5/clinic-owner-dashboard/8.jpg',
      'project-5/clinic-owner-dashboard/9.jpg',
      'project-5/clinic-owner-dashboard/10.jpg',
      'project-5/clinic-owner-dashboard/11.jpg',
      'project-5/clinic-owner-dashboard/16.jpg',
      'project-5/clinic-owner-dashboard/17.jpg',
      'project-5/clinic-owner-dashboard/18.jpg',
      'project-5/clinic-owner-dashboard/19.jpg',
      'project-5/clinic-owner-dashboard/20.jpg',
      'project-5/clinic-owner-dashboard/21.jpg',
      'project-5/clinic-owner-dashboard/22.jpg',
      // Clinic Staff - Doctor
      'project-5/clinic-staff-doctor/intro.jpg',
      'project-5/clinic-staff-doctor/1.jpg',
      'project-5/clinic-staff-doctor/2.jpg',
      'project-5/clinic-staff-doctor/3.jpg',
      'project-5/clinic-staff-doctor/4.jpg',
      'project-5/clinic-staff-doctor/5.jpg',
      'project-5/clinic-staff-doctor/6.jpg',
      'project-5/clinic-staff-doctor/7.jpg',
      // Clinic Staff - Nurse
      'project-5/clinic-staff-nurse/intro.jpg',
      'project-5/clinic-staff-nurse/1.jpg',
      'project-5/clinic-staff-nurse/2.jpg',
      'project-5/clinic-staff-nurse/3.jpg',
      'project-5/clinic-staff-nurse/4.jpg',
      'project-5/clinic-staff-nurse/5.jpg',
      'project-5/clinic-staff-nurse/6.jpg',
      'project-5/clinic-staff-nurse/7.jpg',
      // Landing Page
      'project-5/landing-page/intro.jpg',
      'project-5/landing-page/1.jpg',
      'project-5/landing-page/2.jpg',
      'project-5/landing-page/3.jpg',
      'project-5/landing-page/4.jpg',
      'project-5/landing-page/5.jpg',
      // Admin Dashboard
      'project-5/admin-dashboard/intro.jpg',
      'project-5/admin-dashboard/1.jpg',
      'project-5/admin-dashboard/2.jpg',
      'project-5/admin-dashboard/3.jpg',
      'project-5/admin-dashboard/4.jpg',
      'project-5/admin-dashboard/5.jpg',
      'project-5/admin-dashboard/6.png',
      'project-5/admin-dashboard/7.png',
      'project-5/admin-dashboard/8.png',
      'project-5/admin-dashboard/9.jpg',
      'project-5/admin-dashboard/10.jpg'
    ]
  },
  'swiftRide': {
    tag: 'Mobile App',
    title: 'Swift Ride App',
    desc: 'Swift Ride is a modern ride-hailing mobile application designed to provide users with a fast, convenient, and seamless transportation experience.\n\nThe app focuses on intuitive navigation, real-time ride tracking, and an easy booking process to ensure users can quickly find, book, and manage rides.\n\nKey features include:\n• Quick ride booking with real-time location tracking\n• User-friendly map interface for easy navigation\n• Driver & Ride details for enhanced transparency\n• Clean and modern UI design emphasizing usability and readability\n• Smooth interaction flows from search to booking to ride completion\n\nThe project aims to create a reliable and enjoyable ride-hailing experience, combining thoughtful UX design with visually appealing UI elements.',
    hashtags: ['#Figma', '#MobileApp', '#RideHailingApp'],
    images: [
      'project-4/intro-1.png',
      'project-4/design-system-1.jpg',
      'project-4/design-system-2.jpg',
      'project-4/design-system-3.jpg',
      'project-4/1-1.png',
      'project-4/1-2.png',
      'project-4/2-1.png',
      'project-4/3-1.png',
      'project-4/4-1.png',
      'project-4/5-1.png',
      'project-4/6-1.png',
      'project-4/onboarding-1.png',
      'project-4/problem-1.png',
      'project-4/splash-1.png',
      'project-4/user-flow-1.png'
    ]
  },
  'soundcloud': {
    tag: 'Case Study',
    title: 'SoundCloud Redesign',
    desc: 'A comprehensive music platform bridging the gap between artists and listeners. It offers an immersive streaming experience, enabling direct interaction with creators and seamless social sharing within a vibrant musical community.',
    hashtags: ['#UIUX', '#WebDesign', '#MusicApp', '#Figma'],
    images: [
      'project-1/3.jpg',
      'project-1/5.jpg',
      'project-1/6.jpg',
      'project-1/7.jpg',
      'project-1/8.jpg',
      'project-1/9.jpg'
    ]
  },
  'streamCo': {
    tag: 'Web Design',
    title: 'Stream.co',
    desc: 'This project is a fully designed streaming web application focused on delivering a seamless and engaging user experience.\n\nThe platform allows users to browse, search, and play multimedia content efficiently, with an intuitive interface and well-structured navigation.\n\nKey features include:\n• User-friendly browsing and search for content discovery\n• Smooth playback controls and media interaction\n• Clean and modern UI design emphasizing readability and accessibility\n• Responsive layouts optimized for desktop and tablet\n• Well-organized information architecture for quick content access\n\nThe goal of this project was to create a visually appealing and functional streaming experience that enhances user engagement while maintaining usability across different devices.',
    hashtags: ['#Figma', '#WebDesign', '#Streaming', '#Gaming'],
    images: [
      'project-3/intro-1.jpg',
      'project-3/1.jpg',
      'project-3/2.jpg',
      'project-3/3.jpg',
      'project-3/4.jpg',
      'project-3/5.jpg',
      'project-3/6.jpg',
      'project-3/7.jpg',
      'project-3/8.jpg',
      'project-3/9.jpg',
      'project-3/10.jpg',
      'project-3/11.jpg',
      'project-3/12.jpg',
      'project-3/13.jpg',
      'project-3/14.jpg',
      'project-3/15.jpg',
      'project-3/16.jpg'
    ]
  },
  'figmaPlugin': {
    tag: 'Figma Plugin',
    title: 'Design Token Converter Plugin',
    desc: 'The Design Token Converter is a custom Figma plugin developed to streamline the process of transforming design tokens into production-ready code across multiple platforms.\n\nWith this plugin, users can upload a JSON file containing design tokens—such as colors, typography, spacing, border radius, and other style variables—and automatically generate code for CSS, SwiftUI, Kotlin, and Dart.\n\nKey features include:\n• Automatic organization of spacing tokens (padding, margin, gap)\n• Smart naming suggestions for token consistency\n• Auto-fill for quick value inputs\n• Direct export to Figma Variables in correct format\n• Optional automatic push to GitHub with fully structured files for multi-platform projects\n\nThe plugin is designed to save designers and developers time, ensure consistency across platforms, and maintain a seamless handoff from design to code.',
    hashtags: ['#Figma', '#Plugin', '#DesignTokens'],
    link: 'https://www.figma.com/community/plugin/1555015863734282271/design-token-converter',
    images: [
      'figma-plugin/frame-6.jpg',
      'figma-plugin/frame-7.jpg',
      'figma-plugin/gallery-1.jpg',
      'figma-plugin/gallery-2.jpg',
      'figma-plugin/gallery-3.jpg',
      'figma-plugin/gallery-4.jpg'
    ]
  },
  'hipchat': {
    tag: 'Mobile App',
    title: 'HipChat',
    desc: 'HipChat is a modern mobile chat app designed to deliver a seamless messaging experience through a clean interface and intuitive user flow.',
    hashtags: ['#MobileApp', '#Figma', '#Chat'],
    images: [
      'project-2/772.jpg',
      'project-2/773.jpg',
      'project-2/774.jpg',
      'project-2/775.jpg',
      'project-2/776.jpg',
      'project-2/777.jpg',
      'project-2/778.jpg',
      'project-2/779.jpg',
      'project-2/780.jpg',
      'project-2/781.jpg'
    ]
  }
};

let currentModalImgIndex = 0;
let currentProjectImages = [];

function openProjectModal(projectId) {
  const modal = document.getElementById('projectModal');
  const project = portfolioProjects[projectId];
  
  if(modal && project) {
    // Populate text
    document.getElementById('modalTag').textContent = project.tag;
    document.getElementById('modalTitle').textContent = project.title;
    document.getElementById('modalDesc').innerText = project.desc;
    
    // See more logic
    const descWrapper = document.querySelector('.modal-desc-wrapper');
    const seeMoreBtn = document.getElementById('seeMoreBtn');
    if (project.desc.length > 250) {
      descWrapper.classList.add('clamped');
      seeMoreBtn.style.display = 'inline-block';
      seeMoreBtn.textContent = 'See more';
    } else {
      descWrapper.classList.remove('clamped');
      seeMoreBtn.style.display = 'none';
    }
    
    // Populate link
    const linkContainer = document.getElementById('modalLinkContainer');
    const linkAnchor = document.getElementById('modalLink');
    if(project.link && linkContainer && linkAnchor) {
      linkAnchor.href = project.link;
      linkContainer.style.display = 'block';
    } else if(linkContainer) {
      linkContainer.style.display = 'none';
    }
    
    // Populate hashtags
    const hashtagsContainer = document.getElementById('modalHashtags');
    hashtagsContainer.innerHTML = '';
    project.hashtags.forEach(tag => {
      const span = document.createElement('span');
      span.textContent = tag;
      hashtagsContainer.appendChild(span);
    });
    
    // Populate images
    currentProjectImages = project.images;
    currentModalImgIndex = 0;
    
    const imageCol = document.querySelector('.modal-images-col');
    imageCol.innerHTML = `
      <div class="carousel-container" id="modalCarousel">
        <div class="carousel-track">
          ${currentProjectImages.map((src, index) => `
            <div class="carousel-slide">
              <img src="${src}" alt="Project screen ${index + 1}" loading="lazy">
            </div>
          `).join('')}
        </div>
        <button class="carousel-arrow prev" aria-label="Previous">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
        </button>
        <button class="carousel-arrow next" aria-label="Next">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
        </button>
        <div class="carousel-indicators">
          <div class="carousel-dots-track">
            ${currentProjectImages.map((_, index) => `
              <div class="carousel-dot ${index === 0 ? 'active' : (index === 1 ? 'near' : 'far')}"></div>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    // Initialize the carousel logic
    const carouselEl = document.getElementById('modalCarousel');
    initCarousel(carouselEl);
    
    // Reset text content scroll positions
    const infoCol = document.querySelector('.modal-info-col');
    if (infoCol) infoCol.scrollTop = 0;
    
    const bodyLayout = document.querySelector('.modal-body-layout');
    if (bodyLayout) bodyLayout.scrollTop = 0;
    
    // Open modal
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
}

// ---- Reusable Carousel Helper ----
function initCarousel(container) {
  if (!container) return;

  const track       = container.querySelector('.carousel-track');
  const slides      = container.querySelectorAll('.carousel-slide');
  const prevBtn     = container.querySelector('.carousel-arrow.prev');
  const nextBtn     = container.querySelector('.carousel-arrow.next');
  const indicators  = container.querySelector('.carousel-indicators');
  const dotsTrack   = container.querySelector('.carousel-dots-track');

  if (!track || slides.length <= 1) {
    if (prevBtn) prevBtn.style.display = 'none';
    if (nextBtn) nextBtn.style.display = 'none';
    if (indicators) indicators.style.display = 'none';
    return;
  }

  const total    = slides.length;
  const WINDOW   = 5;              // max visible dots
  const DOT_W    = 7 + 6;         // dot width + gap in px (approx)

  // Build all dots inside the track
  dotsTrack.innerHTML = '';
  for (let i = 0; i < total; i++) {
    const d = document.createElement('div');
    d.className = 'carousel-dot';
    d.dataset.index = i;
    dotsTrack.appendChild(d);
  }
  const dots = dotsTrack.querySelectorAll('.carousel-dot');

  // ---------- Core update function ----------
  const updateUI = (activeIndex) => {
    // 1. Update dot classes
    dots.forEach((dot, i) => {
      const dist = i - activeIndex;
      dot.classList.remove('active', 'near', 'far');
      if (dist === 0)            dot.classList.add('active');
      else if (Math.abs(dist) === 1) dot.classList.add('near');
      else                       dot.classList.add('far');
    });

    // 2. Slide the inner track so active dot is always centred in a 5-dot window
    //    clamp the window start so we never show out-of-bounds dots
    const half   = Math.floor(WINDOW / 2);          // 2
    let   start  = activeIndex - half;               // first visible index
    start        = Math.max(0, Math.min(start, Math.max(0, total - WINDOW)));
    const offset = start * DOT_W;
    dotsTrack.style.transform = `translateX(-${offset}px)`;

    // 3. Arrow states
    if (prevBtn) prevBtn.classList.toggle('disabled', activeIndex === 0);
    if (nextBtn) nextBtn.classList.toggle('disabled', activeIndex === total - 1);
  };

  // ---------- Scroll handler with fade ----------
  let scrollTimer = null;
  track.addEventListener('scroll', () => {
    // Fade dots out while dragging/scrolling
    if (indicators) indicators.classList.add('is-scrolling');

    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
      // Snap to nearest slide index
      const index = Math.round(track.scrollLeft / track.clientWidth);
      updateUI(index);
      // Fade back in after snapping
      if (indicators) indicators.classList.remove('is-scrolling');
    }, 120);
  }, { passive: true });

  // ---------- Arrow buttons ----------
  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      const cur = Math.round(track.scrollLeft / track.clientWidth);
      const next = Math.max(0, cur - 1);
      track.scrollTo({ left: track.clientWidth * next, behavior: 'instant' });
      updateUI(next);
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      const cur = Math.round(track.scrollLeft / track.clientWidth);
      const next = Math.min(total - 1, cur + 1);
      track.scrollTo({ left: track.clientWidth * next, behavior: 'instant' });
      updateUI(next);
    });
  }

  // ---------- Dot click ----------
  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
      track.scrollTo({ left: track.clientWidth * i, behavior: 'instant' });
      updateUI(i);
    });
  });

  // Initial state
  updateUI(0);
}

function closeProjectModal() {
  const modal = document.getElementById('projectModal');
  if(modal) {
    modal.classList.remove('open');
    document.body.style.overflow = '';
  }
}

// Close modal when clicking outside the content
document.addEventListener('DOMContentLoaded', () => {
  const modal = document.getElementById('projectModal');
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        closeProjectModal();
      }
    });
  }
  
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && modal.classList.contains('open')) {
      closeProjectModal();
    }
  });
});

// ---- End Project Modal Logic ----

function toggleDesc() {
  const descWrapper = document.querySelector('.modal-desc-wrapper');
  const seeMoreBtn = document.getElementById('seeMoreBtn');
  
  if (descWrapper.classList.contains('clamped')) {
    descWrapper.classList.remove('clamped');
    seeMoreBtn.textContent = 'See less';
  } else {
    descWrapper.classList.add('clamped');
    seeMoreBtn.textContent = 'See more';
  }
}
