const SUPABASE_URL = 'https://ntaweawytrznoyjypkuq.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im50YXdlYXd5dHJ6bm95anlwa3VxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjkzMDQ0OTUsImV4cCI6MjA4NDg4MDQ5NX0.LkMC12KqCCVrca_Q8yfiWYpnhgyBA6F9oE11H52aSBo';
const _supabase = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

document.addEventListener('DOMContentLoaded', () => {
    loadContent();
    setupMobileMenu();
    setupHeaderScroll();
    setupScrollReveal();
});

async function loadSupabaseGallery() {
    try {
        const { data, error } = await _supabase.storage
            .from('gallery')
            .list('', {
                limit: 100,
                offset: 0,
                sortBy: { column: 'created_at', order: 'desc' }
            });

        if (error) throw error;
        if (!data) return [];

        return data.map(file => {
            const { data: { publicUrl } } = _supabase.storage
                .from('gallery')
                .getPublicUrl(file.name);
            return publicUrl;
        });
    } catch (error) {
        console.warn('Could not load images from Supabase:', error.message);
        return [];
    }
}

async function loadContent() {
    try {
        const response = await fetch('content.json');
        const data = await response.json();

        // Load Supabase images
        const supabaseImages = await loadSupabaseGallery();
        const allGalleryImages = [...supabaseImages, ...data.gallery];

        // Update Title & Hero
        document.title = `${data.business.name} | ${data.business.slogan}`;
        const businessNameEl = document.getElementById('business-name');
        if (businessNameEl) businessNameEl.textContent = data.business.name;
        document.getElementById('business-slogan').textContent = data.business.slogan;

        // Hero Wisdom Slider
        const heroWisdomGrid = document.getElementById('hero-wisdom-grid');
        if (heroWisdomGrid) {
            heroWisdomGrid.innerHTML = '';
            heroWisdomGrid.className = 'gallery-slider';
            
            data.campView.forEach((imgSrc, index) => {
                const item = document.createElement('div');
                item.className = `slider-item hero-wisdom-item ${index === 0 ? 'active' : ''}`;
                item.innerHTML = `<img src="${imgSrc}" alt="Hero wisdom image ${index + 1}">`;
                heroWisdomGrid.appendChild(item);
            });
            setupSlider('hero-wisdom-grid', 'hero-wisdom-prev', 'hero-wisdom-next', 'hero-wisdom-item', null, null, null);
        }

        // About
        document.getElementById('about-title').textContent = data.about.title;
        document.getElementById('about-text').textContent = data.about.description;

        // Services
        const servicesGrid = document.getElementById('services-grid');
        data.services.forEach((service, index) => {
            const card = document.createElement('div');
            card.className = 'card service-card';
            card.setAttribute('data-reveal', '');
            card.style.transitionDelay = `${index * 0.1}s`;
            card.style.backgroundImage = `linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.7)), url('${service.image}')`;
            card.style.backgroundSize = 'cover';
            card.style.backgroundPosition = 'center';
            card.style.color = 'var(--white)';
            card.style.border = 'none';
            
            card.innerHTML = `
                <h3 style="color: var(--white); margin-bottom: 1rem;">${service.title}</h3>
                <p style="color: rgba(255,255,255,0.9);">${service.desc}</p>
            `;
            servicesGrid.appendChild(card);
        });

        // Testimonials
        const testimonialGrid = document.getElementById('testimonial-grid');
        data.testimonials.forEach((t, index) => {
            const card = document.createElement('div');
            card.className = 'testimonial-card';
            card.setAttribute('data-reveal', '');
            card.style.transitionDelay = `${index * 0.1}s`;
            card.innerHTML = `
                <p class="testimonial-text">"${t.text}"</p>
                <div class="testimonial-author">
                    <div class="author-info">
                        <h4>${t.author}</h4>
                        <span>${t.role}</span>
                    </div>
                </div>
            `;
            testimonialGrid.appendChild(card);
        });

        // Why Choose Us
        const whyGrid = document.getElementById('why-grid');
        data.whyChooseUs.forEach((item, index) => {
            const card = document.createElement('div');
            card.className = 'card why-card';
            card.setAttribute('data-reveal', '');
            card.style.transitionDelay = `${index * 0.1}s`;
            card.style.backgroundImage = `linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.7)), url('${item.image}')`;
            card.style.backgroundSize = 'cover';
            card.style.backgroundPosition = 'center';
            card.style.color = 'var(--white)';
            card.style.border = 'none';
            card.style.minHeight = '300px';
            card.style.display = 'flex';
            card.style.flexDirection = 'column';
            card.style.justifyContent = 'center';

            card.innerHTML = `
                <h3 style="color: var(--white);">${item.title}</h3>
                <p style="color: rgba(255,255,255,0.9);">${item.desc}</p>
            `;
            whyGrid.appendChild(card);
        });

        // Gallery Slider
        const galleryGrid = document.getElementById('gallery-grid');
        if (galleryGrid) {
            galleryGrid.innerHTML = ''; 
            galleryGrid.className = 'gallery-slider';
            
            allGalleryImages.forEach((imgSrc, index) => {
                const item = document.createElement('div');
                item.className = `slider-item gallery-item ${index === 0 ? 'active' : ''}`;
                item.innerHTML = `<img src="${imgSrc}" alt="Gallery image ${index + 1}">`;
                galleryGrid.appendChild(item);
            });
        }

        // Culinaria Slider
        const culinariaSlider = document.getElementById('culinaria-slider');
        const culinariaTitle = document.getElementById('culinaria-title');
        const culinariaDesc = document.getElementById('culinaria-desc');
        
        if (culinariaSlider) {
            culinariaSlider.innerHTML = '';
            data.culinaria.forEach((item, index) => {
                const div = document.createElement('div');
                div.className = `slider-item culinaria-item ${index === 0 ? 'active' : ''}`;
                div.innerHTML = `<img src="${item.image}" alt="${item.title}">`;
                culinariaSlider.appendChild(div);
            });

            if (data.culinaria.length > 0 && culinariaTitle && culinariaDesc) {
                culinariaTitle.textContent = data.culinaria[0].title;
                culinariaDesc.textContent = data.culinaria[0].desc;
            }
        }

        // Generic Slider Function
        function setupSlider(containerId, prevBtnClass, nextBtnClass, itemsClass, dataArray, titleEl, descEl) {
            let currentIndex = 0;
            const container = document.getElementById(containerId);
            const items = container.querySelectorAll(`.${itemsClass}`);
            const prevBtn = document.querySelector(`.${prevBtnClass}`);
            const nextBtn = document.querySelector(`.${nextBtnClass}`);
            let interval;

            function showItem(index) {
                if (items.length === 0) return;
                items[currentIndex].classList.remove('active');
                currentIndex = (index + items.length) % items.length;
                items[currentIndex].classList.add('active');
                
                if (dataArray && titleEl && descEl) {
                    titleEl.textContent = dataArray[currentIndex].title;
                    descEl.textContent = dataArray[currentIndex].desc;
                }
            }

            function startAuto() {
                stopAuto();
                interval = setInterval(() => showItem(currentIndex + 1), 5000);
            }

            function stopAuto() {
                if (interval) clearInterval(interval);
            }

            if (nextBtn) {
                nextBtn.addEventListener('click', () => {
                    showItem(currentIndex + 1);
                    startAuto();
                });
            }

            if (prevBtn) {
                prevBtn.addEventListener('click', () => {
                    showItem(currentIndex - 1);
                    startAuto();
                });
            }

            startAuto();
        }

        // Initialize Sliders
        setupSlider('gallery-grid', 'prev-btn', 'next-btn', 'gallery-item', null, null, null);
        setupSlider('culinaria-slider', 'culinaria-prev', 'culinaria-next', 'culinaria-item', data.culinaria, culinariaTitle, culinariaDesc);

        // Amenities
        const amenitiesGrid = document.getElementById('amenities-grid');
        data.amenities.forEach((amenity, index) => {
            const item = document.createElement('div');
            item.className = 'card amenity-card';
            item.setAttribute('data-reveal', '');
            item.style.transitionDelay = `${index * 0.1}s`;
            item.style.backgroundImage = `linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.7)), url('${amenity.image}')`;
            item.style.backgroundSize = 'cover';
            item.style.backgroundPosition = 'center';
            item.style.minHeight = '300px';
            item.style.display = 'flex';
            item.style.flexDirection = 'column';
            item.style.justifyContent = 'center';
            item.style.color = 'var(--white)';
            item.style.border = 'none';
            
            item.innerHTML = `
                <div style="font-weight: 700; color: var(--accent); letter-spacing: 2px; text-transform: uppercase; font-size: 1.2rem; text-align: center;">${amenity.label}</div>
            `;
            amenitiesGrid.appendChild(item);
        });

        // Contact Info
        document.getElementById('contact-address').textContent = data.business.location;
        document.getElementById('contact-phone').textContent = data.business.contact.phone;
        document.getElementById('contact-email').textContent = data.business.contact.email;
        if (data.business.contact.mapLink) {
            document.getElementById('contact-map').href = data.business.contact.mapLink;
        }
        
        // Update Footer Info
        document.getElementById('footer-address').textContent = data.business.location;
        document.getElementById('footer-phone').textContent = data.business.contact.phone;

        // Form handling
        const whatsappForm = document.getElementById('whatsapp-form');
        if (whatsappForm) {
            whatsappForm.addEventListener('submit', (e) => {
                e.preventDefault();
                
                const name = document.getElementById('form-name').value;
                const service = document.getElementById('form-service').value;
                const email = document.getElementById('form-email').value;
                const phone = document.getElementById('form-phone').value;
                const message = document.getElementById('form-message').value;
                
                const whatsappNumber = data.business.contact.phone.split('/')[0].replace(/[^0-9]/g, '');
                const text = `Hello Camp Wisdom!%0A%0A*New Inquiry*%0A*Name:* ${name}%0A*Service:* ${service}%0A*Email:* ${email}%0A*Phone:* ${phone}%0A*Message:* ${message}`;
                
                window.open(`https://wa.me/${whatsappNumber}?text=${text}`, '_blank');
            });
        }

        // Initial check for reveal
        setupScrollReveal();

    } catch (error) {
        console.error('Error loading content:', error);
    }
}

function setupMobileMenu() {
    const menuToggle = document.querySelector('.menu-toggle');
    const navLinks = document.querySelector('.nav-links');
    
    if (!menuToggle || !navLinks) return;

    menuToggle.addEventListener('click', () => {
        navLinks.classList.toggle('active');
        document.body.classList.toggle('no-scroll');
        menuToggle.innerHTML = navLinks.classList.contains('active') ? '<i class="fas fa-times"></i>' : '<i class="fas fa-bars"></i>';
    });

    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');
            document.body.classList.remove('no-scroll');
            menuToggle.innerHTML = '<i class="fas fa-bars"></i>';
        });
    });
}

function setupHeaderScroll() {
    const header = document.querySelector('header');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });
}

function setupScrollReveal() {
    const reveals = document.querySelectorAll('[data-reveal]');
    
    const revealOnScroll = () => {
        const triggerBottom = window.innerHeight * 0.85;
        
        reveals.forEach(reveal => {
            const revealTop = reveal.getBoundingClientRect().top;
            if (revealTop < triggerBottom) {
                reveal.classList.add('revealed');
            }
        });
    };

    window.addEventListener('scroll', revealOnScroll);
    revealOnScroll(); // Run once on load
}
