

document.addEventListener('DOMContentLoaded', () => {
    // 1. Initializations
    initLoader();
    initTheme();
    initMobileNav();
    initCustomCursor();
    initParticles();
    initTypingEffect();
    initScrollInteractions();
    initStatsCounter();
    initProjectFilter();
    initContactForm();
});


function initLoader() {
    const loader = document.querySelector('.loader-wrapper');
    if (loader) {
        // Guarantee hide after 1.5s even if assets take longer
        const timeout = setTimeout(() => {
            hideLoader();
        }, 1500);

        window.addEventListener('load', () => {
            clearTimeout(timeout);
            hideLoader();
        });
    }

    function hideLoader() {
        loader.style.opacity = '0';
        loader.style.visibility = 'hidden';
        // Add scroll animation reveal trigger on load
        setTimeout(() => {
            revealOnScroll();
        }, 200);
    }
}

/* ==========================================================================
   DARK/LIGHT THEME TOGGLE
   ========================================================================== */
function initTheme() {
    const themeBtn = document.querySelector('.theme-toggle-btn');
    const body = document.body;

    // Check saved preference or system default
    const savedTheme = localStorage.getItem('theme');
    const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;

    if (savedTheme === 'light' || (!savedTheme && prefersLight)) {
        body.classList.add('light-mode');
    } else {
        body.classList.remove('light-mode');
    }

    if (themeBtn) {
        themeBtn.addEventListener('click', () => {
            body.classList.toggle('light-mode');
            const currentTheme = body.classList.contains('light-mode') ? 'light' : 'dark';
            localStorage.setItem('theme', currentTheme);
        });
    }
}

/* ==========================================================================
   MOBILE NAVIGATION
   ========================================================================== */
function initMobileNav() {
    const menuBtn = document.querySelector('.menu-btn');
    const navLinks = document.querySelector('.nav-links');
    const links = document.querySelectorAll('.nav-links a');

    if (menuBtn && navLinks) {
        menuBtn.addEventListener('click', () => {
            menuBtn.classList.toggle('open');
            navLinks.classList.toggle('open');
        });

        // Close menu on link click
        links.forEach(link => {
            link.addEventListener('click', () => {
                menuBtn.classList.remove('open');
                navLinks.classList.remove('open');
            });
        });
    }
}

/* ==========================================================================
   CUSTOM CURSOR
   ========================================================================== */
function initCustomCursor() {
    const dot = document.querySelector('.custom-cursor-dot');
    const outline = document.querySelector('.custom-cursor-outline');

    if (!dot || !outline) return;

    let mouseX = 0;
    let mouseY = 0;
    let outlineX = 0;
    let outlineY = 0;

    // Smooth lag factor for trailing effect
    const speed = 0.15;

    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;

        // Instant position for the dot
        dot.style.left = `${mouseX}px`;
        dot.style.top = `${mouseY}px`;
    });

    // Animate trailing outline
    function animateOutline() {
        // Linear interpolation formula: X_new = X_current + (Target - X_current) * Speed
        outlineX += (mouseX - outlineX) * speed;
        outlineY += (mouseY - outlineY) * speed;

        outline.style.left = `${outlineX}px`;
        outline.style.top = `${outlineY}px`;

        requestAnimationFrame(animateOutline);
    }
    animateOutline();

    // Hover states for interactive items
    const hoverElements = document.querySelectorAll('a, button, .filter-btn, .form-control, .theme-toggle-btn, .menu-btn');

    hoverElements.forEach(elem => {
        elem.addEventListener('mouseenter', () => {
            document.body.classList.add('cursor-hover');
        });
        elem.addEventListener('mouseleave', () => {
            document.body.classList.remove('cursor-hover');
        });
    });
}

/* ==========================================================================
   CANVAS PARTICLES BACKGROUND
   ========================================================================== */
function initParticles() {
    const canvas = document.getElementById('particles-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let particlesArray = [];
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Limit particles on mobile devices to prevent lag
    const isMobile = window.innerWidth < 768;
    const particleCount = isMobile ? 35 : 75;

    // Track mouse position to allow slight hover deflection
    let mouse = { x: null, y: null, radius: 100 };

    window.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });

    window.addEventListener('mouseout', () => {
        mouse.x = null;
        mouse.y = null;
    });

    window.addEventListener('resize', () => {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    });

    class Particle {
        constructor() {
            this.x = Math.random() * width;
            this.y = Math.random() * height;
            this.size = Math.random() * 2 + 0.5;
            this.speedX = Math.random() * 0.4 - 0.2;
            this.speedY = Math.random() * 0.4 - 0.2;
            this.alpha = Math.random() * 0.5 + 0.25;
        }

        update() {
            this.x += this.speedX;
            this.y += this.speedY;

            // Bounds collision check
            if (this.x < 0 || this.x > width) this.speedX = -this.speedX;
            if (this.y < 0 || this.y > height) this.speedY = -this.speedY;

            // Deflect slightly from mouse pointer
            if (mouse.x != null && mouse.y != null) {
                let dx = mouse.x - this.x;
                let dy = mouse.y - this.y;
                let distance = Math.sqrt(dx * dx + dy * dy);
                if (distance < mouse.radius) {
                    const force = (mouse.radius - distance) / mouse.radius;
                    const directionX = dx / distance;
                    const directionY = dy / distance;
                    this.x -= directionX * force * 1.5;
                    this.y -= directionY * force * 1.5;
                }
            }
        }

        draw() {
            // Adapt particle color to theme
            const isLight = document.body.classList.contains('light-mode');
            const color = isLight ? `rgba(98, 0, 234, ${this.alpha})` : `rgba(0, 229, 255, ${this.alpha})`;

            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    function setup() {
        particlesArray = [];
        for (let i = 0; i < particleCount; i++) {
            particlesArray.push(new Particle());
        }
    }

    function animate() {
        ctx.clearRect(0, 0, width, height);
        particlesArray.forEach(p => {
            p.update();
            p.draw();
        });
        requestAnimationFrame(animate);
    }

    setup();
    animate();
}

/* ==========================================================================
   TYPING EFFECT (HERO)
   ========================================================================== */
function initTypingEffect() {
    const textSpan = document.querySelector('.typing-text');
    if (!textSpan) return;

    const words = JSON.parse(textSpan.getAttribute('data-words') || '[]');
    let wordIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let typingSpeed = 100;

    function type() {
        const currentWord = words[wordIndex];

        if (isDeleting) {
            charIndex--;
            typingSpeed = 50; // Deletes faster
        } else {
            charIndex++;
            typingSpeed = 100; // Typing speed
        }

        textSpan.textContent = currentWord.substring(0, charIndex);

        if (!isDeleting && charIndex === currentWord.length) {
            isDeleting = true;
            typingSpeed = 2000; // Pause at full word
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            wordIndex = (wordIndex + 1) % words.length;
            typingSpeed = 500; // Pause before writing next word
        }

        setTimeout(type, typingSpeed);
    }

    if (words.length > 0) {
        setTimeout(type, 1000);
    }
}

/* ==========================================================================
   SCROLL AND NAVIGATION HANDLERS
   ========================================================================== */
function initScrollInteractions() {
    const header = document.querySelector('header');
    const backToTop = document.querySelector('.back-to-top');
    const scrollBar = document.querySelector('.scroll-progress-bar');
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-links a');

    window.addEventListener('scroll', () => {
        const scrollPos = window.scrollY;

        // 1. Sticky Header
        if (scrollPos > 50) {
            header.style.padding = '5px 0';
        } else {
            header.style.padding = '0';
        }

        // 2. Back To Top visibility
        if (scrollPos > 500) {
            backToTop.classList.add('show');
        } else {
            backToTop.classList.remove('show');
        }

        // 3. Scroll Progress Indicator
        const winScroll = document.documentElement.scrollTop || document.body.scrollTop;
        const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolledPercentage = (winScroll / height) * 100;
        if (scrollBar) {
            scrollBar.style.width = `${scrolledPercentage}%`;
        }

        // 4. Active Section Highlighting
        let currentSectionId = '';
        sections.forEach(sec => {
            const secTop = sec.offsetTop - 120; // Offset for sticky navbar
            const secHeight = sec.clientHeight;
            if (scrollPos >= secTop && scrollPos < secTop + secHeight) {
                currentSectionId = sec.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSectionId}`) {
                link.classList.add('active');
            }
        });
    });

    // Smooth Scroll back to top
    if (backToTop) {
        backToTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }
}

// Intersection Observer for scroll reveal effect
function revealOnScroll() {
    const reveals = document.querySelectorAll('.reveal');
    const options = {
        root: null,
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px' // Triggers slightly before elements exit viewport bottom
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');

                // If it contains skill cards, trigger skill bar progress animations
                if (entry.target.classList.contains('skills-section-wrapper')) {
                    animateSkillBars();
                }

                observer.unobserve(entry.target);
            }
        });
    }, options);

    reveals.forEach(element => {
        observer.observe(element);
    });
}

function animateSkillBars() {
    const bars = document.querySelectorAll('.skill-progress-bar');
    bars.forEach(bar => {
        const targetPercent = bar.getAttribute('data-percent');
        bar.style.width = `${targetPercent}%`;
    });
}

/* ==========================================================================
   STATS COUNTER ANIMATION
   ========================================================================== */
function initStatsCounter() {
    const counters = document.querySelectorAll('.stat-num');
    if (counters.length === 0) return;

    const options = {
        threshold: 0.8,
        rootMargin: '0px'
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const target = entry.target;
                const endValue = parseInt(target.getAttribute('data-count') || '0', 10);
                const duration = 2000; // Animation duration in milliseconds
                let startValue = 0;
                let startTime = null;

                function countUp(timestamp) {
                    if (!startTime) startTime = timestamp;
                    const progress = timestamp - startTime;
                    const progressPercentage = Math.min(progress / duration, 1);

                    // Easing formula (easeOutQuad)
                    const easedValue = Math.floor(progressPercentage * (2 - progressPercentage) * endValue);

                    // Update text, adding plus symbol if necessary
                    target.textContent = easedValue + (target.getAttribute('data-suffix') || '');

                    if (progressPercentage < 1) {
                        requestAnimationFrame(countUp);
                    } else {
                        target.textContent = endValue + (target.getAttribute('data-suffix') || '');
                    }
                }

                requestAnimationFrame(countUp);
                observer.unobserve(target); // Only animate once
            }
        });
    }, options);

    counters.forEach(counter => {
        observer.observe(counter);
    });
}

/* ==========================================================================
   PROJECTS FILTER GRID
   ========================================================================== */
function initProjectFilter() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');

    if (filterButtons.length === 0 || projectCards.length === 0) return;

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active status from all buttons
            filterButtons.forEach(b => b.classList.remove('active'));
            // Add active status to current button
            btn.classList.add('active');

            const filterValue = btn.getAttribute('data-filter');

            projectCards.forEach(card => {
                const category = card.getAttribute('data-category');

                if (filterValue === 'all' || category === filterValue) {
                    card.style.opacity = '1';
                    card.style.transform = 'scale(1)';
                    setTimeout(() => {
                        card.classList.remove('hide');
                    }, 200);
                } else {
                    card.style.opacity = '0';
                    card.style.transform = 'scale(0.8)';
                    setTimeout(() => {
                        card.classList.add('hide');
                    }, 200);
                }
            });
        });
    });
}

/* ==========================================================================
   CONTACT FORM HANDLER
   ========================================================================== */
function initContactForm() {
    const form = document.querySelector('.contact-form');
    const toast = document.querySelector('.toast-msg');

    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const name = form.querySelector('#name').value.trim();
        const email = form.querySelector('#email').value.trim();
        const message = form.querySelector('#message').value.trim();

        // Simple validation check
        if (!name || !email || !message) {
            alert('Please fill out all fields before submitting.');
            return;
        }

        // Simulate form sending
        const btn = form.querySelector('button[type="submit"]');
        const originalText = btn.innerHTML;
        btn.innerHTML = 'Sending...';
        btn.style.pointerEvents = 'none';

        setTimeout(() => {
            // Show Success Toast
            if (toast) {
                toast.classList.add('show');
                setTimeout(() => {
                    toast.classList.remove('show');
                }, 4000);
            }

            // Reset Form and Button
            form.reset();
            btn.innerHTML = originalText;
            btn.style.pointerEvents = 'all';
        }, 1500);
    });
}
