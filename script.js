// ============================================
// UTILITIES
// ============================================

// XSS Protection - HTML Sanitization
function escapeHtml(unsafe) {
    if (typeof unsafe !== 'string') return unsafe;
    return unsafe
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

// URL Validation to prevent javascript: protocol injection
function isValidUrl(string) {
    if (typeof string !== 'string') return false;
    // Allow base64 data URLs for images
    if (string.startsWith('data:image/')) return true;
    try {
        const url = new URL(string);
        return url.protocol === 'http:' || url.protocol === 'https:' || url.protocol === 'mailto:' || url.protocol === 'tel:';
    } catch (_) {
        return false;
    }
}

// Convert video URL to embed URL
function getEmbedUrl(url, platform) {
    if (!url) return '';

    try {
        const urlObj = new URL(url);

        // YouTube
        if (platform === 'youtube' || urlObj.hostname.includes('youtube.com') || urlObj.hostname.includes('youtu.be')) {
            let videoId = '';

            if (urlObj.hostname.includes('youtu.be')) {
                videoId = urlObj.pathname.slice(1);
            } else if (urlObj.searchParams.has('v')) {
                videoId = urlObj.searchParams.get('v');
            } else if (urlObj.pathname.includes('/embed/')) {
                return url; // Already an embed URL
            }

            if (videoId) {
                return `https://www.youtube-nocookie.com/embed/${videoId}`;
            }
        }

        // TikTok
        if (platform === 'tiktok' || urlObj.hostname.includes('tiktok.com')) {
            if (urlObj.pathname.includes('/embed/')) {
                return url; // Already an embed URL
            }

            // Extract video ID from TikTok URL
            const match = urlObj.pathname.match(/\/video\/(\d+)/);
            if (match && match[1]) {
                return `https://www.tiktok.com/embed/v2/${match[1]}`;
            }
        }

        return url;
    } catch (e) {
        console.error('Error parsing video URL:', e);
        return url;
    }
}

// ============================================
// INTERSECTION OBSERVER SETUP
// ============================================

const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Function to observe elements with animation
function observeElements(selector) {
    const elements = document.querySelectorAll(selector);
    elements.forEach((element, index) => {
        element.style.opacity = '0';
        element.style.transform = 'translateY(30px)';
        element.style.transition = `all 0.6s ease ${index * 0.1}s`;
        observer.observe(element);
    });
}

// Function to observe contact links (with different animation)
function observeContactLinks() {
    const links = document.querySelectorAll('.contact-link');
    links.forEach((link, index) => {
        link.style.opacity = '0';
        link.style.transform = 'translateY(20px)';
        link.style.transition = `all 0.6s ease ${index * 0.1}s`;
        observer.observe(link);
    });
}

// ============================================
// DATA MANAGEMENT
// ============================================

// Default data initialization
const defaultData = {
    about: {
        photo: '',
        bio1: 'Sou estudante de Gestão de TI, focado em unir eficiência analítica, liderança e desenvolvimento técnico para resolver problemas reais de negócios. Atuo diretamente no desenvolvimento de software (foco em tecnologias web e arquitetura limpa) e possuo sólida base em infraestrutura de redes e segurança de sistemas.',
        bio2: 'Meu objetivo é aplicar metodologias ágeis e código de alta qualidade para otimizar processos, entregando soluções que sejam tecnicamente robustas e estrategicamente valiosas.'
    },
    resume: {
        url: '',
        filename: ''
    },
    competencies: [
        {
            id: 1,
            icon: '💻',
            title: 'Desenvolvimento',
            skills: ['JavaScript', 'TypeScript', 'HTML5', 'CSS3 (Flexbox/Grid)', 'Lógica de Programação']
        },
        {
            id: 2,
            icon: '🔒',
            title: 'Infraestrutura & Segurança',
            skills: ['Linux (Distribuições avançadas/CLI)', 'Administração de Redes', 'Cisco IT Essentials']
        },
        {
            id: 3,
            icon: '🗄️',
            title: 'Bancos de Dados',
            skills: ['SQL Estruturado', 'Modelagem de Dados', 'Persistência de Dados']
        },
        {
            id: 4,
            icon: '📊',
            title: 'Metodologias & Ferramentas',
            skills: ['Git/GitHub', 'Metodologias Ágeis (Kanban/Scrum)', 'Governança e Gestão de TI']
        }
    ],
    projects: [
        {
            id: 1,
            title: 'Sistema de Gerenciamento Ágil',
            tag: 'Kanban Board',
            description: 'Desenvolvimento de uma aplicação web completa para gerenciamento de tarefas baseada na metodologia Kanban. O foco principal do projeto foi criar uma interface extremamente fluida, responsiva e com alta fidelidade visual, garantindo uma excelente experiência de usuário (UX).',
            solution: 'Implementação de manipulação dinâmica de estado no ecossistema JavaScript/TypeScript, estilização avançada com CSS3 Flexbox para garantir total responsividade, e estrutura de persistência de dados local simulando interações de um banco de dados SQL.',
            technologies: ['TypeScript', 'HTML5', 'CSS3 (Flexbox)', 'SQL/Local Storage'],
            links: [
                { label: 'Repositório no GitHub', url: '#', icon: '🔗' },
                { label: 'Ver Aplicação no Ar', url: '#', icon: '🌐' }
            ]
        },
        {
            id: 2,
            title: 'Laboratório de Infraestrutura, Redes e Automação',
            tag: 'Infraestrutura',
            description: 'Ambiente prático focado na simulação, gerenciamento e automação de sistemas operacionais e ativos de rede, demonstrando a capacidade de arquitetar o ambiente onde os softwares rodam.',
            solution: 'Criação de scripts em Bash/Shell para automação de tarefas rotineiras em ambiente Linux, configuração e mapeamento de topologias de rede seguras seguindo os padrões Cisco, com foco em segurança de dados e eficiência de tráfego.',
            technologies: ['Linux (Bash CLI)', 'Cisco Packet Tracer', 'Documentação Técnica'],
            links: [
                { label: 'Repositório/Relatório no GitHub', url: '#', icon: '🔗' }
            ]
        }
    ],
    contacts: [
        {
            id: 1,
            icon: '🔗',
            label: 'LinkedIn',
            value: 'Seu Link do LinkedIn Aqui',
            url: 'https://www.linkedin.com'
        },
        {
            id: 2,
            icon: '💻',
            label: 'GitHub',
            value: 'Seu Link do GitHub Aqui',
            url: 'https://github.com'
        },
        {
            id: 3,
            icon: '🎵',
            label: 'TikTok',
            value: 'Seu Link do TikTok Aqui',
            url: 'https://www.tiktok.com'
        },
        {
            id: 4,
            icon: '📧',
            label: 'E-mail',
            value: 'Seu E-mail Profissional Aqui',
            url: 'mailto:seu-email@exemplo.com'
        }
    ],
    videos: [],
    certificates: []
};

// Initialize data in localStorage if not exists
function initializeData() {
    const storedData = localStorage.getItem('portfolioData');
    
    if (!storedData) {
        localStorage.setItem('portfolioData', JSON.stringify(defaultData));
    } else {
        try {
            const data = JSON.parse(storedData);
            
            // Ensure all required sections exist
            if (!data.about) data.about = defaultData.about;
            if (!data.competencies) data.competencies = defaultData.competencies;
            if (!data.projects) data.projects = defaultData.projects;
            if (!data.contacts) data.contacts = defaultData.contacts;
            if (!data.resume) data.resume = defaultData.resume;
            if (!data.videos) data.videos = defaultData.videos;
            if (!data.certificates) data.certificates = defaultData.certificates;
            
            localStorage.setItem('portfolioData', JSON.stringify(data));
        } catch (e) {
            console.error('Dados corrompidos, resetando para padrão:', e);
            localStorage.setItem('portfolioData', JSON.stringify(defaultData));
        }
    }
}

// Get data from localStorage
function getData() {
    return JSON.parse(localStorage.getItem('portfolioData')) || defaultData;
}

// ============================================
// PORTFOLIO RENDERING
// ============================================

function loadPortfolioData() {
    const data = getData();
    
    // Render about section
    const aboutContent = document.getElementById('about-content');
    if (aboutContent) {
        const safePhoto = data.about.photo && isValidUrl(data.about.photo) ? data.about.photo : '';
        const safeBio1 = escapeHtml(data.about.bio1 || '');
        const safeBio2 = escapeHtml(data.about.bio2 || '');
        
        aboutContent.innerHTML = `
            ${safePhoto ? `
                <div class="about-photo">
                    <img src="${safePhoto}" alt="Foto de perfil de Alecsander Campos" onerror="this.parentElement.style.display='none'">
                </div>
            ` : ''}
            <div class="about-text-container">
                <p class="about-text">${safeBio1}</p>
                <p class="about-text">${safeBio2}</p>
            </div>
        `;
    }
    
    // Render competencies
    const skillsGrid = document.getElementById('skills-grid');
    if (skillsGrid) {
        skillsGrid.innerHTML = data.competencies.map(comp => `
            <div class="skill-card" role="listitem">
                <div class="skill-icon" aria-hidden="true">${escapeHtml(comp.icon)}</div>
                <h3 class="skill-title">${escapeHtml(comp.title)}</h3>
                <ul class="skill-list">
                    ${comp.skills.map(skill => `<li>${escapeHtml(skill)}</li>`).join('')}
                </ul>
            </div>
        `).join('');
        
        observeElements('.skill-card');
    }
    
    // Render projects
    const projectsGrid = document.getElementById('projects-grid');
    if (projectsGrid) {
        projectsGrid.innerHTML = data.projects.map(proj => `
            <article class="project-card" role="listitem">
                <div class="project-header">
                    <h3 class="project-title">${escapeHtml(proj.title)}</h3>
                    <span class="project-tag">${escapeHtml(proj.tag)}</span>
                </div>
                <p class="project-description">
                    ${escapeHtml(proj.description)}
                </p>
                <div class="project-solution">
                    <h4 class="solution-title">Solução Técnica:</h4>
                    <p class="solution-text">
                        ${escapeHtml(proj.solution)}
                    </p>
                </div>
                <div class="project-tech">
                    ${proj.technologies.map(tech => `<span class="tech-badge">${escapeHtml(tech)}</span>`).join('')}
                </div>
                <div class="project-links">
                    ${proj.links.map(link => {
                        const safeUrl = isValidUrl(link.url) ? link.url : '#';
                        return `
                            <a href="${safeUrl}" class="project-link" target="_blank" rel="noopener noreferrer">
                                <span class="project-link-icon">${escapeHtml(link.icon)}</span>
                                <span>${escapeHtml(link.label)}</span>
                            </a>
                        `;
                    }).join('')}
                </div>
            </article>
        `).join('');
        
        observeElements('.project-card');
    }
    
    // Render contacts
    const contactContent = document.getElementById('contact-content');
    if (contactContent) {
        contactContent.innerHTML = `
            <p class="contact-text">
                Interessado em colaborar? Entre em contato através dos canais abaixo!
            </p>
            <div class="contact-links">
                ${data.contacts.map(contact => {
                    const safeUrl = isValidUrl(contact.url) ? contact.url : '#';
                    const isEmail = contact.url.startsWith('mailto:');
                    
                    return `
                        <a href="${safeUrl}" class="contact-link ${isEmail ? 'contact-link-email' : ''}" ${!isEmail ? 'target="_blank" rel="noopener noreferrer"' : ''}>
                            <div class="contact-icon">${escapeHtml(contact.icon)}</div>
                            <div class="contact-info">
                                <span class="contact-label">${escapeHtml(contact.label)}</span>
                                <span class="contact-value">${escapeHtml(contact.value)}</span>
                            </div>
                        </a>
                    `;
                }).join('')}
            </div>
        `;
        
        observeContactLinks();
    }
    
    // Render videos
    const videosGrid = document.getElementById('videos-grid');
    if (videosGrid) {
        if (data.videos && data.videos.length > 0) {
            videosGrid.innerHTML = data.videos.map(video => {
                const embedUrl = getEmbedUrl(video.url, video.platform);
                const originalUrl = video.url;
                const platformIcon = '▶️';

                return `
                    <article class="video-card" role="listitem">
                        <div class="video-wrapper">
                            <iframe src="${embedUrl}" title="${escapeHtml(video.title)}" allowfullscreen loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"></iframe>
                        </div>
                        <div class="video-info">
                            <h3 class="video-title">${escapeHtml(video.title)}</h3>
                            <p class="video-description">${escapeHtml(video.description || '')}</p>
                            <span class="video-platform">${platformIcon} YouTube</span>
                            <a href="${originalUrl}" class="video-link" target="_blank" rel="noopener noreferrer">
                                <span>🔗</span>
                                <span>Ver no YouTube</span>
                            </a>
                        </div>
                    </article>
                `;
            }).join('');

            observeElements('.video-card');
        } else {
            videosGrid.innerHTML = '<p style="text-align: center; color: var(--text-light);">Nenhum vídeo adicionado ainda.</p>';
        }
    }

    // Render certificates
    const certificatesGrid = document.getElementById('certificates-grid');
    if (certificatesGrid) {
        if (data.certificates && data.certificates.length > 0) {
            certificatesGrid.innerHTML = data.certificates.map(certificate => {
                return `
                    <article class="certificate-card" role="listitem">
                        <img src="${escapeHtml(certificate.image)}" alt="${escapeHtml(certificate.title)}" class="certificate-image" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22200%22 height=%22200%22%3E%3Crect fill=%22%231a1a1a%22 width=%22200%22 height=%22200%22/%3E%3Ctext fill=%22%23D4AF37%22 x=%2250%25%22 y=%2250%25%22 text-anchor=%22middle%22 dy=%22.3em%22%3E📜%3C/text%3E%3C/svg%3E'">
                        <div class="certificate-info">
                            <h3 class="certificate-title">${escapeHtml(certificate.title)}</h3>
                            <p class="certificate-description">${escapeHtml(certificate.description || '')}</p>
                        </div>
                    </article>
                `;
            }).join('');

            observeElements('.certificate-card');
        } else {
            certificatesGrid.innerHTML = '<p style="text-align: center; color: var(--text-light);">Nenhum certificado adicionado ainda.</p>';
        }
    }
}

// ============================================
// NAVIGATION
// ============================================

const navToggle = document.querySelector('.nav-toggle');
const navMenu = document.querySelector('.nav-menu');

if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
        navToggle.classList.toggle('active');
        navMenu.classList.toggle('active');
    });
}

// Close mobile menu when clicking on a link
const navLinks = document.querySelectorAll('.nav-link');
navLinks.forEach(link => {
    link.addEventListener('click', () => {
        navToggle?.classList.remove('active');
        navMenu?.classList.remove('active');
    });
});

// Smooth scroll for navigation links
document.querySelectorAll('.nav-link[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// ============================================
// HEADER EFFECTS
// ============================================

const header = document.querySelector('.header');

window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;
    
    if (header) {
        if (currentScroll > 50) {
            header.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.4), 0 2px 4px -1px rgba(0, 0, 0, 0.3)';
        } else {
            header.style.boxShadow = '0 1px 2px 0 rgba(0, 0, 0, 0.5)';
        }
    }
});

// Active navigation link highlighting
const sections = document.querySelectorAll('section[id]');

window.addEventListener('scroll', () => {
    const scrollY = window.pageYOffset;
    
    sections.forEach(section => {
        const sectionHeight = section.offsetHeight;
        const sectionTop = section.offsetTop - 100;
        const sectionId = section.getAttribute('id');
        const navLink = document.querySelector(`.nav-link[href="#${sectionId}"]`);
        
        if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
            navLinks.forEach(link => link.style.color = '');
            if (navLink) {
                navLink.style.color = 'var(--secondary-color)';
            }
        }
    });
});

// ============================================
// UTILITIES & HELPERS
// ============================================

function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        const notification = document.createElement('div');
        notification.textContent = 'E-mail copiado!';
        notification.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            background: linear-gradient(135deg, var(--secondary-color), var(--secondary-dark));
            color: white;
            padding: 12px 24px;
            border-radius: 8px;
            box-shadow: 0 4px 15px rgba(212, 175, 55, 0.3);
            z-index: 10000;
            animation: slideIn 0.3s ease;
        `;
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 2000);
    }).catch(err => {
        console.error('Erro ao copiar:', err);
    });
}

// Add CSS animations for notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateY(100px);
            opacity: 0;
        }
        to {
            transform: translateY(0);
            opacity: 1;
        }
    }
    @keyframes slideOut {
        from {
            transform: translateY(0);
            opacity: 1;
        }
        to {
            transform: translateY(100px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// ============================================
// INITIALIZATION
// ============================================

document.body.style.opacity = '0';
document.body.style.transition = 'opacity 0.5s ease';

window.addEventListener('load', () => {
    initializeData();
    loadPortfolioData();
    
    // Update current year in footer
    const currentYear = document.getElementById('current-year');
    if (currentYear) {
        currentYear.textContent = new Date().getFullYear();
    }
    
    // Restore body visibility
    document.body.style.opacity = '1';
});
