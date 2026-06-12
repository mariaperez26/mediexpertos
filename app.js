ocument.addEventListener('DOMContentLoaded', () => {

  // ==========================================
  // 1. SCROLL PROGRESS & ANIMATIONS
  // ==========================================
  const progressBar = document.getElementById('progress-bar');
  window.addEventListener('scroll', () => {
    const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = (window.pageYOffset / totalHeight) * 100;
    progressBar.style.width = `${progress}%`;
  });

  // Scroll animations via Intersection Observer
  const sections = document.querySelectorAll('section, .card-hover-effect');
  const observerOptions = {
    root: null,
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };

  const sectionObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('fade-in-up');
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  sections.forEach(section => {
    sectionObserver.observe(section);
  });

  // ==========================================
  // 2. LIGHT / DARK THEME TOGGLE
  // ==========================================
  const themeToggleBtn = document.getElementById('theme-toggle');
  const themeIcon = document.getElementById('theme-icon');
  const htmlElement = document.documentElement;

  // Set initial theme state from localStorage
  const savedTheme = localStorage.getItem('theme') || 'light';
  if (savedTheme === 'dark') {
    htmlElement.classList.add('dark');
    themeIcon.classList.replace('fa-moon', 'fa-sun');
  } else {
    htmlElement.classList.remove('dark');
    themeIcon.classList.replace('fa-sun', 'fa-moon');
  }

  themeToggleBtn.addEventListener('click', () => {
    if (htmlElement.classList.contains('dark')) {
      htmlElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
      themeIcon.classList.replace('fa-sun', 'fa-moon');
    } else {
      htmlElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
      themeIcon.classList.replace('fa-moon', 'fa-sun');
    }
    // Update chart text colors for dark mode if initialized
    updateChartColors();
  });

  // ==========================================
  // 3. MOBILE MENU TOGGLE
  // ==========================================
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');

  mobileMenuBtn.addEventListener('click', () => {
    mobileMenu.classList.toggle('hidden');
  });

  // Close menu when clicking link
  mobileMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      mobileMenu.classList.add('hidden');
    });
  });


  // ==========================================
  // 4. NEURON CANVAS ANIMATION (Hero background)
  // ==========================================
  const canvas = document.getElementById('neuron-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let width = (canvas.width = canvas.offsetWidth);
    let height = (canvas.height = canvas.offsetHeight);

    window.addEventListener('resize', () => {
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    });

    const particles = [];
    const particleCount = 40;
    const maxConnectionDistance = 120;

    class Particle {
      constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.vx = (Math.random() - 0.5) * 0.4;
        this.vy = (Math.random() - 0.5) * 0.4;
        this.radius = Math.random() * 2 + 1;
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;

        if (this.x < 0 || this.x > width) this.vx *= -1;
        if (this.y < 0 || this.y > height) this.vy *= -1;
      }

      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = '#3b8eed';
        ctx.fill();
      }
    }

    for (let i = 0; i < particleCount; i++) {
      particles.push(new Particle());
    }

    function animate() {
      ctx.clearRect(0, 0, width, height);

      // Draw lines connecting particles
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < maxConnectionDistance) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(59, 142, 237, ${1 - dist / maxConnectionDistance})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }

      particles.forEach(p => {
        p.update();
        p.draw();
      });

      requestAnimationFrame(animate);
    }
    animate();
  }


  // ==========================================
  // 5. CHART.JS - 110 PIECES DONUT CHART
  // ==========================================
  const chartCanvas = document.getElementById('pieces-chart');
  let piecesChart;

  function initChart() {
    if (!chartCanvas) return;
    const isDark = htmlElement.classList.contains('dark');
    const labelColor = isDark ? '#94a3b8' : '#64748b';

    piecesChart = new Chart(chartCanvas, {
      type: 'doughnut',
      data: {
        labels: ['Ciudadana', 'Gremial', 'Institucional', 'Reputación'],
        datasets: [{
          data: [30, 18, 28, 34],
          backgroundColor: ['#3b8eed', '#8bc34a', '#0d1e3d', '#800020'],
          borderColor: isDark ? '#0b1329' : '#ffffff',
          borderWidth: 3,
          hoverOffset: 15
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false // We use custom grid labels
          },
          tooltip: {
            callbacks: {
              label: function(context) {
                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                const val = context.raw;
                const pct = ((val / total) * 100).toFixed(1);
                return ` ${context.label}: ${val} piezas (${pct}%)`;
              }
            }
          }
        },
        onClick: (event, elements) => {
          if (elements && elements.length > 0) {
            const index = elements[0].index;
            const labels = ['ciudadana', 'gremial', 'institucional', 'reputacion'];
            switchDetailPanel(labels[index]);
          }
        }
      }
    });
  }

  function updateChartColors() {
    if (!piecesChart) return;
    const isDark = htmlElement.classList.contains('dark');
    piecesChart.data.datasets[0].borderColor = isDark ? '#0b1329' : '#ffffff';
    piecesChart.update();
  }

  function switchDetailPanel(type) {
    const panels = {
      'ciudadana': document.getElementById('detail-ciudadana'),
      'gremial': document.getElementById('detail-gremial'),
      'institucional': document.getElementById('detail-institucional'),
      'reputacion': document.getElementById('detail-reputacion')
    };

    // Hide all
    Object.values(panels).forEach(panel => {
      if (panel) panel.classList.add('hidden');
    });

    // Show selected
    const selectedPanel = panels[type];
    if (selectedPanel) {
      selectedPanel.classList.remove('hidden');
      selectedPanel.classList.add('fade-in-up');
    }
  }

  initChart();


  // ==========================================
  // 6. INTERACTIVE 15-STEP STEPPER
  // ==========================================
  const stepBtns = document.querySelectorAll('.step-btn');
  const stepTitle = document.getElementById('step-title');
  const stepDescription = document.getElementById('step-description');

  const stepsData = {
    1: {
      title: "1. Kickoff y Alineación",
      desc: "Reunión inicial de alineación estratégica entre el Dr. Juan Carlos Roa y el equipo de marketing digital de Mediexpertos para definir prioridades, aprobar la guía clínica inicial y validar los accesos a canales."
    },
    2: {
      title: "2. Mapeo y Diagnóstico",
      desc: "Mapeo completo de clínicas, hospitales de referencia y médicos competidores de la zona. Se auditan los perfiles de Doctoralia y presencia digital del Dr. Roa."
    },
    3: {
      title: "3. Identidad Visual",
      desc: "Diseño del ecosistema visual de la marca del Dr. Roa. Se definen las paletas de color clínicas (Azul Rey y acentos neurológicos), tipografías institucionales y plantillas de diseño."
    },
    4: {
      title: "4. Estrategia de Contenido",
      desc: "Estructuración de las 110 piezas en los 4 pilares: Ciudadana, Gremial, Institucional y Reputación. Definición de la matriz temática para los primeros 90 días."
    },
    5: {
      title: "5. Redacción de Guiones",
      desc: "Redacción y validación de los guiones médicos para videos cortos (Reels/TikToks). Se adapta la terminología médica a mensajes directos y comprensibles para el paciente común."
    },
    6: {
      title: "6. Grabación y Producción",
      desc: "Sesión presencial concentrada de 3 horas para la captura de videos y fotografías profesionales del Dr. Roa en consultorio u hospital."
    },
    7: {
      title: "7. Edición y Post-producción",
      desc: "Montaje, corrección de color, adición de subtítulos dinámicos e iconografía médica en las piezas de video para garantizar un look premium."
    },
    8: {
      title: "8. Diseño de Activos Web",
      desc: "Diseño de la estructura visual e interfaces (UI/UX) para la web corporativa, blogs y las 3 landing pages de conversión de columna."
    },
    9: {
      title: "9. Desarrollo y Setup Técnico",
      desc: "Maquetación web y setup técnico de las herramientas de medición (Google Analytics, píxeles de pauta y CRM básico de agendamiento)."
    },
    10: {
      title: "10. Visita y Relación Institucional",
      desc: "El consultor realiza las visitas presenciales y contacto formal con las clínicas y hospitales prioritarios del mapeo inicial."
    },
    11: {
      title: "11. Alianzas y Convenios",
      desc: "Firma y entrega de fichas de derivación e invitaciones formales a webinars médicos para consolidar alianzas gremiales recíprocas."
    },
    12: {
      title: "12. Lanzamiento del Piloto",
      desc: "Publicación oficial de la web y activación controlada de los canales de contenido orgánico en redes sociales y Doctoralia."
    },
    13: {
      title: "13. Captación de Leads",
      desc: "Lanzamiento del piloto de Meta Ads en el mes 3. Se captan los primeros leads de dolor lumbar y segundas opiniones médicas."
    },
    14: {
      title: "14. Conversión y Consulta",
      desc: "Pre-filtro por WhatsApp / llamada del asistente para calificar los leads y programar la agenda del consultorio del Dr. Roa."
    },
    15: {
      title: "15. Operación y Cirugía",
      desc: "El paciente calificado asiste a consulta de valoración. Programación definitiva de cirugías de columna candidatas y evaluación del ROI."
    }
  };

  stepBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Remove active states from all buttons
      stepBtns.forEach(b => {
        b.classList.remove('bg-primary', 'text-white', 'border-primary');
        b.classList.add('border-slate-200', 'dark:border-slate-800', 'text-slate-600', 'dark:text-slate-300');
        const badge = b.querySelector('span:first-child');
        if (badge) badge.classList.replace('text-white', 'text-slate-400');
      });

      // Add active state to clicked button
      btn.classList.remove('border-slate-200', 'dark:border-slate-800', 'text-slate-600', 'dark:text-slate-300');
      btn.classList.add('bg-primary', 'text-white', 'border-primary');
      const badge = btn.querySelector('span:first-child');
      if (badge) badge.classList.replace('text-slate-400', 'text-white');

      // Update content
      const stepId = btn.getAttribute('data-step');
      const data = stepsData[stepId];
      if (data) {
        stepTitle.textContent = data.title;
        stepDescription.textContent = data.desc;
        stepDescription.classList.add('fade-in-up');
        setTimeout(() => stepDescription.classList.remove('fade-in-up'), 500);
      }
    });
  });


  // ==========================================
  // 7. ACCORDION - RISKS AND MITIGATIONS
  // ==========================================
  const accordions = document.querySelectorAll('.accordion-toggle');
  accordions.forEach(toggle => {
    toggle.addEventListener('click', () => {
      const targetId = toggle.getAttribute('data-target');
      const content = document.getElementById(targetId);
      const icon = toggle.querySelector('i');

      if (content) {
        const isHidden = content.classList.contains('hidden');
        
        // Hide all contents first for accordion behavior
        accordions.forEach(otherToggle => {
          const otherId = otherToggle.getAttribute('data-target');
          const otherContent = document.getElementById(otherId);
          const otherIcon = otherToggle.querySelector('i');
          if (otherContent) otherContent.classList.add('hidden');
          if (otherIcon) otherIcon.classList.remove('rotate-180');
        });

        if (isHidden) {
          content.classList.remove('hidden');
          content.classList.add('fade-in-up');
          if (icon) icon.classList.add('rotate-180');
        }
      }
    });
  });


  // ==========================================
  // 8. TABS - BASES DE DATOS & MAPEO
  // ==========================================
  const dbTabBtns = document.querySelectorAll('.db-tab-btn');
  const dbTabContents = document.querySelectorAll('.db-tab-content');

  dbTabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Toggle button active classes
      dbTabBtns.forEach(b => {
        b.classList.remove('border-primary', 'text-primary', 'font-bold');
        b.classList.add('border-transparent', 'text-slate-500', 'dark:text-slate-400');
      });
      btn.classList.add('border-primary', 'text-primary', 'font-bold');
      btn.classList.remove('border-transparent', 'text-slate-500', 'dark:text-slate-400');

      // Show hide contents
      const targetTab = btn.getAttribute('data-tab');
      dbTabContents.forEach(content => {
        if (content.id === targetTab) {
          content.classList.remove('hidden');
          content.classList.add('fade-in-up');
        } else {
          content.classList.add('hidden');
        }
      });
    });
  });


  // ==========================================
  // 9. SEARCH FILTER FOR ROLES TABLE
  // ==========================================
  const roleSearchInput = document.getElementById('role-search');
  const roleRows = document.querySelectorAll('.role-row');

  if (roleSearchInput) {
    roleSearchInput.addEventListener('input', (e) => {
      const query = e.target.value.toLowerCase();
      roleRows.forEach(row => {
        const text = row.textContent.toLowerCase();
        if (text.includes(query)) {
          row.style.display = '';
        } else {
          row.style.display = 'none';
        }
      });
    });
  }


  // ==========================================
  // 10. BOOKING SIMULATOR & CALENDAR ACTIONS
  // ==========================================
  const calendarDays = document.querySelectorAll('.calendar-day');
  const selectedDateInput = document.getElementById('selected-date');
  const kickoffForm = document.getElementById('kickoff-form');
  const notifBanner = document.getElementById('notif-banner');
  const closeNotifBtn = document.getElementById('close-notif');

  calendarDays.forEach(day => {
    day.addEventListener('click', () => {
      calendarDays.forEach(d => d.classList.remove('calendar-day-active'));
      day.classList.add('calendar-day-active');
      selectedDateInput.value = day.getAttribute('data-date');
    });
  });

  if (kickoffForm) {
    kickoffForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      // Animate banner show
      notifBanner.classList.remove('translate-y-20', 'opacity-0');
      notifBanner.classList.add('translate-y-0', 'opacity-100');

      // Auto-hide banner after 8 seconds
      setTimeout(() => {
        notifBanner.classList.remove('translate-y-0', 'opacity-100');
        notifBanner.classList.add('translate-y-20', 'opacity-0');
      }, 8000);
    });
  }

  if (closeNotifBtn) {
    closeNotifBtn.addEventListener('click', () => {
      notifBanner.classList.remove('translate-y-0', 'opacity-100');
      notifBanner.classList.add('translate-y-20', 'opacity-0');
    });
  }

});