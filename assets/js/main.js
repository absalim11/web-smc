// Floating Particles System
class ParticleSystem {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) return;

        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.animationId = null;

        this.init();
    }

    init() {
        this.resize();
        this.createParticles();
        this.animate();

        window.addEventListener('resize', () => this.resize());
    }

    resize() {
        const rect = this.canvas.parentElement.getBoundingClientRect();
        this.canvas.width = rect.width;
        this.canvas.height = rect.height;
    }

    createParticles() {
        // Adaptive particle count based on device performance
        const baseCount = Math.floor((this.canvas.width * this.canvas.height) / 15000);
        const maxParticles = window.innerWidth > 1920 ? 150 : 100; // Limit for high-res displays
        const particleCount = Math.min(baseCount, maxParticles);

        this.particles = []; // Clear existing particles

        for (let i = 0; i < particleCount; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                vx: (Math.random() - 0.5) * 0.5,
                vy: (Math.random() - 0.5) * 0.5,
                size: Math.random() * 3 + 1,
                opacity: Math.random() * 0.5 + 0.1,
                color: `rgba(105, 56, 185, ${Math.random() * 0.3 + 0.1})`,
                pulse: Math.random() * Math.PI * 2,
                pulseSpeed: Math.random() * 0.02 + 0.01
            });
        }
    }

    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        this.particles.forEach(particle => {
            // Update position
            particle.x += particle.vx;
            particle.y += particle.vy;

            // Wrap around edges
            if (particle.x < 0) particle.x = this.canvas.width;
            if (particle.x > this.canvas.width) particle.x = 0;
            if (particle.y < 0) particle.y = this.canvas.height;
            if (particle.y > this.canvas.height) particle.y = 0;

            // Update pulse
            particle.pulse += particle.pulseSpeed;
            const pulseFactor = Math.sin(particle.pulse) * 0.5 + 0.5;

            // Draw particle
            this.ctx.save();
            this.ctx.globalAlpha = particle.opacity * pulseFactor;
            this.ctx.fillStyle = particle.color;
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, particle.size * (0.5 + pulseFactor * 0.5), 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.restore();
        });

        // Draw connections between nearby particles
        this.drawConnections();

        this.animationId = requestAnimationFrame(() => this.animate());
    }

    drawConnections() {
        const maxDistance = 150;

        for (let i = 0; i < this.particles.length; i++) {
            for (let j = i + 1; j < this.particles.length; j++) {
                const dx = this.particles[i].x - this.particles[j].x;
                const dy = this.particles[i].y - this.particles[j].y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < maxDistance) {
                    const opacity = (1 - distance / maxDistance) * 0.1;

                    this.ctx.save();
                    this.ctx.globalAlpha = opacity;
                    this.ctx.strokeStyle = 'rgba(105, 56, 185, 0.2)';
                    this.ctx.lineWidth = 1;
                    this.ctx.beginPath();
                    this.ctx.moveTo(this.particles[i].x, this.particles[i].y);
                    this.ctx.lineTo(this.particles[j].x, this.particles[j].y);
                    this.ctx.stroke();
                    this.ctx.restore();
                }
            }
        }
    }

    destroy() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
    }
}

// Skeleton Loading System
class SkeletonLoader {
    static showSkeleton(container, type = 'card') {
        const skeletonHTML = this.getSkeletonHTML(type);
        container.innerHTML = skeletonHTML;
        container.classList.add('content-loading');
    }

    static hideSkeleton(container, originalContent) {
        container.innerHTML = originalContent;
        container.classList.remove('content-loading');
        container.classList.add('content-loaded');
    }

    static getSkeletonHTML(type) {
        switch(type) {
            case 'solution-card':
                return `
                    <div class="skeleton-card">
                        <div class="skeleton skeleton-circle"></div>
                        <div class="skeleton skeleton-title"></div>
                        <div class="skeleton skeleton-text"></div>
                        <div class="skeleton skeleton-text"></div>
                        <div class="skeleton skeleton-text"></div>
                    </div>
                `;
            case 'feature-card':
                return `
                    <div class="skeleton-card">
                        <div class="skeleton skeleton-circle"></div>
                        <div class="skeleton skeleton-title"></div>
                        <div class="skeleton skeleton-text"></div>
                        <div class="skeleton skeleton-text"></div>
                        <div class="skeleton skeleton-image"></div>
                    </div>
                `;
            case 'client-card':
                return `
                    <div class="skeleton-card">
                        <div class="skeleton skeleton-image"></div>
                        <div class="skeleton skeleton-title"></div>
                        <div class="skeleton skeleton-subtitle"></div>
                    </div>
                `;
            default:
                return `
                    <div class="skeleton-card">
                        <div class="skeleton skeleton-title"></div>
                        <div class="skeleton skeleton-text"></div>
                        <div class="skeleton skeleton-text"></div>
                        <div class="skeleton skeleton-text"></div>
                    </div>
                `;
        }
    }
}

$(document).ready(function() {
    // Enhanced smooth scrolling for navigation links with section transitions
    $('a.nav-link').on('click', function(e) {
        if (this.hash !== '') {
            e.preventDefault();
            const hash = this.hash;
            const targetSection = $(hash);

            // Add transition effect
            $('body').addClass('section-transitioning');

            // Smooth scroll with custom easing
            $('html, body').animate({
                scrollTop: targetSection.offset().top - 70
            }, {
                duration: 1200,
                easing: 'easeInOutCubic',
                complete: function() {
                    // Remove transition class and trigger section animations
                    setTimeout(() => {
                        $('body').removeClass('section-transitioning');
                        triggerSectionAnimations(targetSection);
                    }, 100);
                }
            });
        }
    });

    // Custom easing function
    $.extend($.easing, {
        easeInOutCubic: function (x, t, b, c, d) {
            if ((t/=d/2) < 1) return c/2*t*t*t + b;
            return c/2*((t-=2)*t*t + 2) + b;
        }
    });

    // Navbar background change on scroll
    $(window).scroll(function() {
        if ($(window).scrollTop() > 50) {
            $('.navbar').addClass('navbar-scrolled');
        } else {
            $('.navbar').removeClass('navbar-scrolled');
        }
    });

    // Form submission
    $('#contactForm').on('submit', function(e) {
        e.preventDefault();
        // Add your form submission logic here
        alert('Terima kasih! Pesan Anda telah terkirim. Tim kami akan segera menghubungi Anda.');
        this.reset();
    });

    // Enhanced animation on scroll with staggered animations
    let animationObserver;

    function initScrollAnimations() {
        // Use Intersection Observer for better performance
        if ('IntersectionObserver' in window) {
            animationObserver = new IntersectionObserver((entries) => {
                entries.forEach((entry, index) => {
                    if (entry.isIntersecting) {
                        // Add staggered delay for multiple elements
                        setTimeout(() => {
                            entry.target.classList.add('animate-in');
                        }, index * 100);
                        animationObserver.unobserve(entry.target);
                    }
                });
            }, {
                threshold: 0.1,
                rootMargin: '0px 0px -50px 0px'
            });

            // Observe all animatable elements (excluding home and contact content)
            $('.solution-card, .feature-item, .client-card, .pricing-card').each(function() {
                // Skip elements in home and contact sections
                if (!$(this).closest('#home, #contact').length) {
                    this.classList.add('animate-ready');
                }
                animationObserver.observe(this);
            });
        } else {
            // Fallback for older browsers
            $(window).scroll(function() {
                $('.solution-card, .feature-item, .client-card, .pricing-card').each(function() {
                    const elementTop = $(this).offset().top;
                    const elementVisible = 150;
                    const windowHeight = $(window).height();
                    const scrolled = $(window).scrollTop();

                    if (elementTop < (windowHeight + scrolled - elementVisible)) {
                        $(this).addClass('animate-in');
                    }
                });
            });
        }
    }

    // Function to trigger section-specific animations
    function triggerSectionAnimations(section) {
        const sectionId = section.attr('id');

        // Section-specific animation triggers
        switch(sectionId) {
            case 'solutions':
                section.find('.solution-card').each(function(index) {
                    setTimeout(() => {
                        $(this).addClass('animate-in');
                    }, index * 200);
                });
                break;
            case 'features':
                section.find('.feature-item').each(function(index) {
                    setTimeout(() => {
                        $(this).addClass('animate-in');
                    }, index * 150);
                });
                break;
            case 'clients':
                section.find('.client-card').each(function(index) {
                    setTimeout(() => {
                        $(this).addClass('animate-in');
                    }, index * 100);
                });
                break;
        }
    }

    // Initialize scroll animations
    initScrollAnimations();

    // Responsive menu collapse
    $('.navbar-nav>li>a').on('click', function(){
        $('.navbar-collapse').collapse('hide');
    });

    // Initialize tooltips
    const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    const tooltipList = tooltipTriggerList.map(function (tooltipTriggerEl) {
        return new bootstrap.Tooltip(tooltipTriggerEl);
    });

    // Scroll to Top functionality
    const scrollTopBtn = document.getElementById('scrollTop');
    
    // Show/hide scroll top button
    $(window).scroll(function() {
        if ($(this).scrollTop() > 300) {
            $('#scrollTop').addClass('visible');
        } else {
            $('#scrollTop').removeClass('visible');
        }
    });

    // Enhanced scroll to top with smooth animation
    $('#scrollTop').click(function() {
        $('body').addClass('section-transitioning');
        $('html, body').animate({
            scrollTop: 0
        }, {
            duration: 1000,
            easing: 'easeInOutCubic',
            complete: function() {
                setTimeout(() => {
                    $('body').removeClass('section-transitioning');
                }, 100);
            }
        });
        return false;
    });

    // Smooth parallax effect for hero section (desktop only)
    let ticking = false;
    const isMobile = window.innerWidth <= 768;

    function updateParallax() {
        // Skip parallax on mobile devices for better performance
        if (isMobile) return;

        const scrolled = window.pageYOffset;
        const parallax = document.querySelector('.hero-video-container');
        const heroSection = document.querySelector('#home');

        if (parallax && heroSection) {
            const heroHeight = heroSection.offsetHeight;
            const rate = scrolled * -0.25; // Smooth, subtle parallax speed

            // Only apply parallax within hero section bounds
            if (scrolled <= heroHeight) {
                parallax.style.transform = `translate3d(0, ${rate}px, 0)`;
            }
        }
        ticking = false;
    }

    // Only enable parallax on desktop
    if (!isMobile) {
        $(window).scroll(function() {
            if (!ticking) {
                requestAnimationFrame(updateParallax);
                ticking = true;
            }
        });
    }

    // Active nav link highlighting
    $(window).scroll(function() {
        const scrollDistance = $(window).scrollTop();

        $('section').each(function() {
            const sectionTop = $(this).offset().top - 100;
            const sectionId = $(this).attr('id');

            if (scrollDistance >= sectionTop) {
                $('.nav-link').removeClass('active');
                $(`.nav-link[href="#${sectionId}"]`).addClass('active');
            }
        });
    });

    // Initialize AOS with enhanced settings
    AOS.init({
        duration: 1200,
        once: true,
        offset: 100,
        delay: 100,
        easing: 'ease-in-out-cubic',
        mirror: false,
        anchorPlacement: 'top-bottom'
    });

    // Add entrance animations to sections
    function addEntranceAnimations() {
        // Add data-aos attributes dynamically (but preserve visibility)
        $('#home .hero-content-glass').attr('data-aos', 'fade-up').attr('data-aos-delay', '200').css('opacity', '1');
        $('#home .col-lg-6:last-child img').attr('data-aos', 'fade-left').attr('data-aos-delay', '400').css('opacity', '1');

        $('.section-title').attr('data-aos', 'fade-down').attr('data-aos-duration', '800');
        $('.section-subtitle').attr('data-aos', 'fade-up').attr('data-aos-delay', '200');

        $('.solution-card').each(function(index) {
            $(this).attr('data-aos', 'zoom-in')
                   .attr('data-aos-delay', (index * 200).toString())
                   .attr('data-aos-duration', '600');
        });

        $('.feature-item').each(function(index) {
            $(this).attr('data-aos', 'fade-up')
                   .attr('data-aos-delay', (index * 150).toString());
        });

        $('.client-card').each(function(index) {
            $(this).attr('data-aos', 'flip-left')
                   .attr('data-aos-delay', (index * 100).toString());
        });

        $('.pricing-card').each(function(index) {
            $(this).attr('data-aos', 'slide-up')
                   .attr('data-aos-delay', (index * 200).toString());
        });

        // Contact section animations
        $('#contact .contact-info').attr('data-aos', 'fade-right').attr('data-aos-delay', '200');
        $('#contact .contact-form').attr('data-aos', 'fade-left').attr('data-aos-delay', '400');

        // Refresh AOS after adding attributes
        AOS.refresh();
    }

    // Call the function to add animations
    addEntranceAnimations();

    // Initialize floating particles system (desktop only, with motion preference check)
    let particleSystem = null;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!isMobile && !prefersReducedMotion && document.getElementById('particles-canvas')) {
        particleSystem = new ParticleSystem('particles-canvas');
    }

    // Simulate content loading with skeleton screens
    function simulateContentLoading() {
        // Show skeleton loading for sections
        const sections = [
            { selector: '.solution-card', type: 'solution-card', delay: 800 },
            { selector: '.feature-item', type: 'feature-card', delay: 1200 },
            { selector: '.client-card', type: 'client-card', delay: 1600 }
        ];

        sections.forEach(section => {
            const elements = document.querySelectorAll(section.selector);

            elements.forEach((element, index) => {
                // Store original content
                const originalContent = element.innerHTML;

                // Show skeleton
                element.style.opacity = '0';
                setTimeout(() => {
                    SkeletonLoader.showSkeleton(element, section.type);
                    element.style.opacity = '1';

                    // Hide skeleton and show content
                    setTimeout(() => {
                        element.innerHTML = originalContent;
                        element.classList.remove('content-loading');
                        element.classList.add('content-loaded');
                    }, section.delay + (index * 200));
                }, 100 + (index * 100));
            });
        });
    }

    // Enhanced preloader with skeleton loading
    function initEnhancedLoading() {
        const preloader = document.getElementById('preloader');

        if (preloader) {
            // Simulate initial loading
            setTimeout(() => {
                preloader.classList.add('hidden');

                // Start content loading after preloader
                setTimeout(() => {
                    simulateContentLoading();
                }, 300);

                // Cleanup preloader
                preloader.addEventListener('transitionend', function() {
                    preloader.remove();
                });

                setTimeout(() => {
                    if (preloader.parentNode) {
                        preloader.remove();
                    }
                }, 1000);
            }, 1500);
        } else {
            // If no preloader, start content loading immediately
            simulateContentLoading();
        }
    }

    // Initialize enhanced loading
    initEnhancedLoading();

    // Cleanup on page unload
    window.addEventListener('beforeunload', () => {
        if (particleSystem) {
            particleSystem.destroy();
        }
    });
});

// Preloader logic (correct and single instance)
window.addEventListener('load', function() {
    const preloader = document.getElementById('preloader');
    if (preloader) {
        preloader.classList.add('hidden');
        // Remove preloader from DOM after transition, or after a fallback timeout
        preloader.addEventListener('transitionend', function() {
            preloader.remove();
        });
        // Fallback in case transitionend doesn't fire or is too slow
        setTimeout(function() {
            if (preloader.parentNode) { // Check if it hasn't been removed already
                preloader.remove();
            }
        }, 1000); // 1 second fallback, slightly longer than CSS transition
    }
});