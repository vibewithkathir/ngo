/* ==========================================================================
   Aghaz NGO Main JavaScript Interactions
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // Initialize Navigation
    initNavbar();
    
    // Initialize Particle Canvas
    initParticles();
    
    // Initialize Scroll Animations & Counters
    initScrollAnimations();
    
    // Initialize Donation Form Widgets
    initDonationForm();
    
    // Initialize Timeline Progress
    initTimeline();
    
    // Initialize Contact Form
    initContactForm();
});

/* ==========================================================================
   1. Navbar Scrolling and Mobile Toggle
   ========================================================================== */
function initNavbar() {
    const navbar = document.getElementById('navbar');
    const navToggle = document.getElementById('nav-toggle');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    // Scroll listener to shrink navbar
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
        
        // Dynamic Active Link Update
        updateActiveLink();
    });

    // Mobile Toggle
    if (navToggle && navMenu) {
        navToggle.addEventListener('click', () => {
            navMenu.classList.toggle('open');
            const icon = navToggle.querySelector('i');
            if (navMenu.classList.contains('open')) {
                icon.className = 'fa-solid fa-xmark';
            } else {
                icon.className = 'fa-solid fa-bars-staggered';
            }
        });
    }

    // Close Menu on Link Click
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('open');
            const icon = navToggle.querySelector('i');
            if (icon) icon.className = 'fa-solid fa-bars-staggered';
        });
    });

    // Update active state based on section scroll
    function updateActiveLink() {
        const sections = document.querySelectorAll('header, section');
        const scrollPos = window.scrollY + 120; // Offset for navbar

        sections.forEach(section => {
            if (section.id) {
                const top = section.offsetTop;
                const height = section.offsetHeight;
                
                if (scrollPos >= top && scrollPos < top + height) {
                    navLinks.forEach(link => {
                        link.classList.remove('active');
                        if (link.getAttribute('href') === `#${section.id}`) {
                            link.classList.add('active');
                        }
                    });
                }
            }
        });
    }
}

/* ==========================================================================
   2. Canvas Particle Background (Organic leaf/dust particles)
   ========================================================================== */
function initParticles() {
    const canvas = document.getElementById('particle-canvas');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    let particles = [];
    let mouse = { x: null, y: null, radius: 100 };
    
    // Set Canvas Dimensions
    function resizeCanvas() {
        const rect = canvas.getBoundingClientRect();
        canvas.width = rect.width;
        canvas.height = rect.height;
    }
    
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    // Mouse Event Listeners for repulsion
    window.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
    });
    
    window.addEventListener('mouseleave', () => {
        mouse.x = null;
        mouse.y = null;
    });

    // Particle Object
    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.radius = Math.random() * 3 + 1; // Small size
            
            // Random colors (dark forest green, emerald, teal, soft amber)
            const colors = [
                'rgba(26, 107, 82, 0.45)', // Forest
                'rgba(0, 184, 148, 0.4)',  // Teal
                'rgba(245, 166, 35, 0.25)', // Amber
                'rgba(163, 184, 176, 0.2)'  // Mint-gray
            ];
            this.color = colors[Math.floor(Math.random() * colors.length)];
            
            // Speeds
            this.vx = Math.random() * 0.4 - 0.2; // Slow drift
            this.vy = -(Math.random() * 0.8 + 0.2); // Upward float
            
            // Sinusoidal movement parameters (swaying like a falling leaf)
            this.wobble = Math.random() * Math.PI * 2;
            this.wobbleSpeed = Math.random() * 0.02 + 0.005;
            this.wobbleRadius = Math.random() * 0.8 + 0.2;
            
            // Leaf rendering flag
            this.isLeaf = Math.random() > 0.4;
            this.rotation = Math.random() * Math.PI * 2;
            this.rotationSpeed = (Math.random() * 0.01 - 0.005);
        }

        update() {
            // Drift upward and sway
            this.wobble += this.wobbleSpeed;
            this.y += this.vy;
            this.x += this.vx + Math.sin(this.wobble) * this.wobbleRadius;
            this.rotation += this.rotationSpeed;
            
            // Wrap around edges
            if (this.y < -10) {
                this.y = canvas.height + 10;
                this.x = Math.random() * canvas.width;
            }
            if (this.x < -10) this.x = canvas.width + 10;
            if (this.x > canvas.width + 10) this.x = -10;
            
            // Mouse Repulsion
            if (mouse.x !== null && mouse.y !== null) {
                let dx = this.x - mouse.x;
                let dy = this.y - mouse.y;
                let distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < mouse.radius) {
                    let force = (mouse.radius - distance) / mouse.radius;
                    let angle = Math.atan2(dy, dx);
                    
                    this.x += Math.cos(angle) * force * 4;
                    this.y += Math.sin(angle) * force * 4;
                }
            }
        }

        draw() {
            ctx.save();
            ctx.translate(this.x, this.y);
            ctx.rotate(this.rotation);
            ctx.fillStyle = this.color;
            
            if (this.isLeaf) {
                // Draw a simple leaf shape
                ctx.beginPath();
                ctx.moveTo(0, -this.radius * 2);
                ctx.quadraticCurveTo(this.radius, -this.radius, 0, this.radius * 2);
                ctx.quadraticCurveTo(-this.radius, -this.radius, 0, -this.radius * 2);
                ctx.fill();
            } else {
                // Draw standard dust dot
                ctx.beginPath();
                ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();
        }
    }
    
    // Create initial particle pool
    const particleCount = Math.min(60, Math.floor(canvas.width / 20));
    for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
    }
    
    // Animation Loop
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        particles.forEach(p => {
            p.update();
            p.draw();
        });
        
        requestAnimationFrame(animate);
    }
    
    animate();
}

/* ==========================================================================
   3. Scroll-triggered Reveal Animations & Stat Counters
   ========================================================================== */
function initScrollAnimations() {
    // Fade up animations
    const revealElements = document.querySelectorAll('.reveal-fade-up, .reveal-stagger');
    
    const observerOptions = {
        threshold: 0.1,
        rootMargin: "0px 0px -50px 0px"
    };
    
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                
                // If it's the stats counter row, fire the counter
                if (entry.target.id === 'stats-counter-row') {
                    startCounters();
                }
                
                // If it's a problem list grid, trigger progress bars
                if (entry.target.classList.contains('reveal-stagger')) {
                    const cards = entry.target.querySelectorAll('.problem-card');
                    cards.forEach(card => card.classList.add('active'));
                }
                
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);
    
    revealElements.forEach(el => revealObserver.observe(el));
    
    // Count-up handler
    function startCounters() {
        const counters = document.querySelectorAll('.stat-number');
        const duration = 2000; // ms
        
        counters.forEach(counter => {
            const target = parseInt(counter.getAttribute('data-target'));
            const startTime = performance.now();
            
            function updateCounter(currentTime) {
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / duration, 1);
                
                // Ease out function
                const easeOut = 1 - Math.pow(1 - progress, 3);
                const currentVal = Math.floor(easeOut * target);
                
                // Format with '+' if applicable
                counter.innerText = currentVal.toLocaleString() + (target > 500 ? '+' : '');
                
                if (progress < 1) {
                    requestAnimationFrame(updateCounter);
                } else {
                    counter.innerText = target.toLocaleString() + (target > 500 ? '+' : '');
                }
            }
            
            requestAnimationFrame(updateCounter);
        });
    }
}

/* ==========================================================================
   4. Donation Form Preset Configuration
   ========================================================================== */
function initDonationForm() {
    const donationForm = document.getElementById('donation-form');
    if (!donationForm) return;
    
    const presetBtns = donationForm.querySelectorAll('.preset-btn');
    const customAmountContainer = document.getElementById('custom-amount-container');
    const customInput = document.getElementById('donate-amount-custom');
    const submitBtnAmountText = document.getElementById('donate-btn-amount');
    
    let selectedAmount = 250; // Default preset amount
    
    presetBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active states
            presetBtns.forEach(b => b.classList.remove('active'));
            
            const value = btn.getAttribute('data-value');
            
            if (value === 'custom') {
                btn.classList.add('active');
                customAmountContainer.style.display = 'block';
                customInput.setAttribute('required', 'true');
                customInput.focus();
                
                // Listen to custom input updates
                selectedAmount = parseInt(customInput.value) || 0;
                submitBtnAmountText.innerText = `₹${selectedAmount}`;
            } else {
                btn.classList.add('active');
                customAmountContainer.style.display = 'none';
                customInput.removeAttribute('required');
                customInput.value = '';
                
                selectedAmount = parseInt(value);
                submitBtnAmountText.innerText = `₹${selectedAmount}`;
            }
        });
    });
    
    customInput.addEventListener('input', () => {
        selectedAmount = parseInt(customInput.value) || 0;
        submitBtnAmountText.innerText = `₹${selectedAmount}`;
    });
    
    // Submit Handler
    donationForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Recalculate amount just in case
        const finalAmount = customAmountContainer.style.display === 'block' 
            ? parseInt(customInput.value) 
            : selectedAmount;
            
        const name = document.getElementById('donate-name').value.trim();
        const email = document.getElementById('donate-email').value.trim();
        const phone = document.getElementById('donate-phone').value.trim();
        const message = document.getElementById('donate-message').value.trim();
        
        // Basic Validation
        if (!finalAmount || finalAmount < 10) {
            triggerShake(donationForm.closest('.donation-card'));
            alert('Please enter a donation amount of at least ₹10.');
            return;
        }
        
        if (!name || !email || !phone) {
            triggerShake(donationForm.closest('.donation-card'));
            alert('Please fill out all required fields.');
            return;
        }
        
        // Dispatch to EaseBuzz integration logic
        if (typeof window.initiateEasebuzzPayment === 'function') {
            window.initiateEasebuzzPayment({
                amount: finalAmount,
                name: name,
                email: email,
                phone: phone,
                message: message
            });
        } else {
            console.error("EaseBuzz payment gateway handler missing.");
            alert("Payment systems are under maintenance. Please try again later.");
        }
    });
}

function triggerShake(element) {
    if (!element) return;
    element.style.animation = 'none';
    // Trigger reflow
    void element.offsetWidth;
    element.style.animation = 'shake 0.5s cubic-bezier(.36,.07,.19,.97) both';
}

/* ==========================================================================
   5. Horizontal Timeline Dynamic Progress Line
   ========================================================================== */
function initTimeline() {
    const timelineWrapper = document.querySelector('.timeline-wrapper-inner');
    const progressLine = document.getElementById('timeline-progress-line');
    
    if (!timelineWrapper || !progressLine) return;
    
    function updateTimelineProgress() {
        const scrollLeft = timelineWrapper.scrollLeft;
        const scrollWidth = timelineWrapper.scrollWidth - timelineWrapper.clientWidth;
        const scrollPercent = scrollWidth > 0 ? (scrollLeft / scrollWidth) * 100 : 0;
        
        // Update the width of the visual timeline progress bar
        progressLine.style.background = `linear-gradient(90deg, var(--color-teal) 0%, var(--color-teal) ${scrollPercent}%, var(--color-primary-dark) ${scrollPercent}%, var(--color-primary-dark) 100%)`;
    }
    
    // Initial call
    updateTimelineProgress();
    
    // Scroll event listener
    timelineWrapper.addEventListener('scroll', updateTimelineProgress);
    
    // Enable simple mouse drag-to-scroll for desktop
    let isDown = false;
    let startX;
    let scrollLeft;
    
    timelineWrapper.addEventListener('mousedown', (e) => {
        isDown = true;
        timelineWrapper.style.cursor = 'grabbing';
        startX = e.pageX - timelineWrapper.offsetLeft;
        scrollLeft = timelineWrapper.scrollLeft;
    });
    
    timelineWrapper.addEventListener('mouseleave', () => {
        isDown = false;
        timelineWrapper.style.cursor = 'grab';
    });
    
    timelineWrapper.addEventListener('mouseup', () => {
        isDown = false;
        timelineWrapper.style.cursor = 'grab';
    });
    
    timelineWrapper.addEventListener('mousemove', (e) => {
        if (!isDown) return;
        e.preventDefault();
        const x = e.pageX - timelineWrapper.offsetLeft;
        const walk = (x - startX) * 2; // scroll-fast multiplier
        timelineWrapper.scrollLeft = scrollLeft - walk;
    });
    
    timelineWrapper.style.cursor = 'grab';
}

/* ==========================================================================
   6. Contact Form Submission
   ========================================================================== */
function initContactForm() {
    const contactForm = document.getElementById('contact-form');
    if (!contactForm) return;
    
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const name = document.getElementById('contact-name').value.trim();
        const email = document.getElementById('contact-email').value.trim();
        const message = document.getElementById('contact-message').value.trim();
        
        if (!name || !email || !message) {
            alert('Please fill out all fields.');
            return;
        }
        
        // Visual feedback
        const btn = contactForm.querySelector('button[type="submit"]');
        const originalText = btn.innerHTML;
        
        btn.disabled = true;
        btn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Sending...';
        
        // Mock API Submit
        setTimeout(() => {
            btn.innerHTML = '<i class="fa-solid fa-circle-check"></i> Message Sent!';
            btn.style.backgroundColor = 'var(--color-teal)';
            btn.style.boxShadow = '0 0 15px rgba(0, 184, 148, 0.4)';
            
            // Clear inputs
            contactForm.reset();
            
            setTimeout(() => {
                btn.disabled = false;
                btn.innerHTML = originalText;
                btn.style.backgroundColor = '';
                btn.style.boxShadow = '';
                
                alert(`Thank you, ${name}! Your message has been received. We will get back to you shortly.`);
            }, 3000);
        }, 1500);
    });
}
