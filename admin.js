// Admin Panel JavaScript
// Authentication and CRUD operations for portfolio management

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
            url: '#'
        },
        {
            id: 2,
            icon: '💻',
            label: 'GitHub',
            value: 'Seu Link do GitHub Aqui',
            url: '#'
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

// Admin credentials (in production, this should be server-side)
const ADMIN_CREDENTIALS = {
    username: 'admin',
    password: 'admin123'
};

// Initialize data in localStorage if not exists
function initializeData() {
    const storedData = localStorage.getItem('portfolioData');
    
    if (!storedData) {
        localStorage.setItem('portfolioData', JSON.stringify(defaultData));
    } else {
        // Try to parse and migrate old data
        try {
            const data = JSON.parse(storedData);
            
            // Check if about section exists, if not add it
            if (!data.about) {
                data.about = defaultData.about;
                localStorage.setItem('portfolioData', JSON.stringify(data));
            }
            
            // Ensure all required sections exist
            if (!data.competencies) data.competencies = defaultData.competencies;
            if (!data.projects) data.projects = defaultData.projects;
            if (!data.contacts) data.contacts = defaultData.contacts;
            if (!data.videos) data.videos = defaultData.videos;
            if (!data.certificates) data.certificates = defaultData.certificates;
            
            // Check if contacts need protocol update
            let needsUpdate = false;
            data.contacts.forEach(contact => {
                if (contact.url && !contact.url.startsWith('http://') && !contact.url.startsWith('https://') && !contact.url.startsWith('mailto:') && contact.url !== '#') {
                    contact.url = 'https://' + contact.url;
                    needsUpdate = true;
                }
            });
            
            if (needsUpdate) {
                localStorage.setItem('portfolioData', JSON.stringify(data));
            }
        } catch (e) {
            // If data is corrupted, reset to default
            console.error('Dados corrompidos, resetando para padrão:', e);
            localStorage.setItem('portfolioData', JSON.stringify(defaultData));
        }
    }
}

// Get data from localStorage
function getData() {
    return JSON.parse(localStorage.getItem('portfolioData')) || defaultData;
}

// Save data to localStorage
function saveData(data) {
    localStorage.setItem('portfolioData', JSON.stringify(data));
}

// Authentication
let isAuthenticated = false;

function checkAuth() {
    // Always show login section first, regardless of previous session
    isAuthenticated = false;
    localStorage.removeItem('adminAuth');
    showLoginSection();
}

function login(username, password) {
    if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
        isAuthenticated = true;
        localStorage.setItem('adminAuth', 'true');
        showAdminPanel();
        return true;
    }
    return false;
}

function logout() {
    isAuthenticated = false;
    localStorage.removeItem('adminAuth');
    showLoginSection();
}

// UI Functions
function showLoginSection() {
    document.getElementById('login-section').classList.remove('hidden');
    document.getElementById('admin-panel').classList.add('hidden');
}

function showAdminPanel() {
    document.getElementById('login-section').classList.add('hidden');
    document.getElementById('admin-panel').classList.remove('hidden');
    loadAllData();
}

// Tab Navigation
function setupTabs() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const tabName = button.dataset.tab;

            // Remove active class from all buttons and contents
            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabContents.forEach(content => content.classList.remove('active'));

            // Add active class to clicked button and corresponding content
            button.classList.add('active');
            document.getElementById(`${tabName}-tab`).classList.add('active');
        });
    });
}

// Load and render data
function loadAllData() {
    const data = getData();
    renderAbout(data.about);
    renderCompetencies(data.competencies);
    renderCertificates(data.certificates);
    renderProjects(data.projects);
    renderVideos(data.videos);
    renderContacts(data.contacts);
    renderResume(data.resume);
}

function renderAbout(about) {
    const container = document.getElementById('about-content');
    
    container.innerHTML = `
        <div class="item-card">
            <div class="item-header">
                <div>
                    <h3 class="item-title">Informações da Seção Sobre</h3>
                    <p class="item-subtitle">Foto de perfil e biografia</p>
                </div>
                <div class="item-actions">
                    <button class="btn btn-secondary btn-sm" onclick="openModal('about')">Editar</button>
                </div>
            </div>
            <div class="item-details">
                ${about.photo ? `<div class="about-photo-preview">
                    <img src="${about.photo}" alt="Foto de perfil" onerror="this.style.display='none'">
                </div>` : '<p class="item-description">Nenhuma foto cadastrada</p>'}
                <p class="item-description"><strong>Primeiro parágrafo:</strong> ${about.bio1}</p>
                <p class="item-description"><strong>Segundo parágrafo:</strong> ${about.bio2}</p>
            </div>
        </div>
    `;
}

function renderCompetencies(competencies) {
    const container = document.getElementById('competencies-list');
    
    if (competencies.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">🛠️</div>
                <p class="empty-state-text">Nenhuma competência cadastrada</p>
            </div>
        `;
        return;
    }

    container.innerHTML = competencies.map(comp => `
        <div class="item-card">
            <div class="item-header">
                <div>
                    <h3 class="item-title">${comp.icon} ${comp.title}</h3>
                    <div class="skills-list">
                        ${comp.skills.map(skill => `<span class="skill-tag">${skill}</span>`).join('')}
                    </div>
                </div>
                <div class="item-actions">
                    <button class="btn btn-secondary btn-sm" onclick="editCompetency(${comp.id})">Editar</button>
                    <button class="btn btn-danger btn-sm" onclick="deleteCompetency(${comp.id})">Excluir</button>
                </div>
            </div>
        </div>
    `).join('');
}

function renderCertificates(certificates) {
    const container = document.getElementById('certificates-list');

    if (certificates.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📜</div>
                <p class="empty-state-text">Nenhum certificado cadastrado</p>
            </div>
        `;
        return;
    }

    container.innerHTML = certificates.map(certificate => `
        <div class="item-card">
            <div class="item-header">
                <div>
                    <h3 class="item-title">${certificate.title}</h3>
                </div>
                <div class="item-actions">
                    <button class="btn btn-secondary btn-sm" onclick="editCertificate(${certificate.id})">Editar</button>
                    <button class="btn btn-danger btn-sm" onclick="deleteCertificate(${certificate.id})">Excluir</button>
                </div>
            </div>
            <p class="item-description">${certificate.description || ''}</p>
            <div class="item-details">
                <img src="${certificate.image}" alt="${certificate.title}" style="max-width: 100px; max-height: 100px; object-fit: cover; border-radius: 0.5rem;">
            </div>
        </div>
    `).join('');
}

function renderProjects(projects) {
    const container = document.getElementById('projects-list');
    
    if (projects.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📂</div>
                <p class="empty-state-text">Nenhum projeto cadastrado</p>
            </div>
        `;
        return;
    }

    container.innerHTML = projects.map(proj => `
        <div class="item-card">
            <div class="item-header">
                <div>
                    <h3 class="item-title">${proj.title}</h3>
                    <span class="item-badge">${proj.tag}</span>
                </div>
                <div class="item-actions">
                    <button class="btn btn-secondary btn-sm" onclick="editProject(${proj.id})">Editar</button>
                    <button class="btn btn-danger btn-sm" onclick="deleteProject(${proj.id})">Excluir</button>
                </div>
            </div>
            <p class="item-description">${proj.description}</p>
            <div class="item-details">
                ${proj.technologies.map(tech => `<span class="item-badge">${tech}</span>`).join('')}
            </div>
            <div class="project-links-display">
                ${proj.links.map(link => `<a href="${link.url}" class="project-link-display">${link.icon} ${link.label}</a>`).join('')}
            </div>
        </div>
    `).join('');
}

function renderVideos(videos) {
    const container = document.getElementById('videos-list');
    
    if (videos.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">🎥</div>
                <p class="empty-state-text">Nenhum vídeo cadastrado</p>
            </div>
        `;
        return;
    }

    container.innerHTML = videos.map(video => `
        <div class="item-card">
            <div class="item-header">
                <div>
                    <h3 class="item-title">${video.title}</h3>
                    <span class="item-badge">${video.platform || 'Vídeo'}</span>
                </div>
                <div class="item-actions">
                    <button class="btn btn-secondary btn-sm" onclick="editVideo(${video.id})">Editar</button>
                    <button class="btn btn-danger btn-sm" onclick="deleteVideo(${video.id})">Excluir</button>
                </div>
            </div>
            <p class="item-description">${video.description || ''}</p>
            <div class="item-details">
                <a href="${video.url}" target="_blank" class="project-link-display">🔗 Ver vídeo original</a>
            </div>
        </div>
    `).join('');
}

function renderContacts(contacts) {
    const container = document.getElementById('contacts-list');
    
    if (contacts.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">✉️</div>
                <p class="empty-state-text">Nenhum contato cadastrado</p>
            </div>
        `;
        return;
    }

    container.innerHTML = contacts.map(contact => `
        <div class="item-card">
            <div class="item-header">
                <div>
                    <h3 class="item-title">${contact.icon} ${contact.label}</h3>
                    <p class="item-subtitle">${contact.value}</p>
                </div>
                <div class="item-actions">
                    <button class="btn btn-secondary btn-sm" onclick="editContact(${contact.id})">Editar</button>
                    <button class="btn btn-danger btn-sm" onclick="deleteContact(${contact.id})">Excluir</button>
                </div>
            </div>
        </div>
    `).join('');
}

function renderResume(resume) {
    const container = document.getElementById('resume-content');
    
    if (!resume.url) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📄</div>
                <p class="empty-state-text">Nenhum currículo cadastrado</p>
            </div>
        `;
        return;
    }

    container.innerHTML = `
        <div class="item-card">
            <div class="item-header">
                <div>
                    <h3 class="item-title">📄 Currículo</h3>
                    <p class="item-subtitle">${resume.filename || 'currículo.pdf'}</p>
                </div>
                <div class="item-actions">
                    <button class="btn btn-secondary btn-sm" onclick="openModal('resume')">Editar</button>
                </div>
            </div>
            <div class="item-details">
                <a href="${resume.url}" target="_blank" class="btn btn-primary">Visualizar Currículo</a>
            </div>
        </div>
    `;
}

// Modal Functions
let currentEditType = null;
let currentEditId = null;

function openModal(type, id = null) {
    currentEditType = type;
    currentEditId = id;
    
    const modal = document.getElementById('modal');
    const modalTitle = document.getElementById('modal-title');
    const modalBody = document.getElementById('modal-body');
    
    let formHTML = '';
    
    if (type === 'about') {
        const data = getData();
        const about = data.about;
        
        modalTitle.textContent = 'Editar Seção Sobre';
        
        formHTML = `
            <form id="about-form" class="modal-form">
                <div class="form-group">
                    <label for="about-photo-file">Upload de Foto de Perfil</label>
                    <input type="file" id="about-photo-file" name="photo-file" accept="image/*" onchange="handlePhotoUpload(this)">
                    <small style="color: var(--text-light); margin-top: 0.25rem;">Ou cole a URL abaixo</small>
                </div>
                <div class="form-group">
                    <label for="about-photo">URL da Foto de Perfil</label>
                    <input type="text" id="about-photo" name="photo" value="${about.photo || ''}" placeholder="Cole a URL da sua foto (ex: https://exemplo.com/foto.jpg)">
                    <small style="color: var(--text-light); margin-top: 0.25rem;">Deixe em branco se não quiser foto</small>
                </div>
                <div class="form-group">
                    <label for="about-bio1">Primeiro Parágrafo</label>
                    <textarea id="about-bio1" name="bio1" required placeholder="Sobre sua formação e experiência">${about.bio1 || ''}</textarea>
                </div>
                <div class="form-group">
                    <label for="about-bio2">Segundo Parágrafo</label>
                    <textarea id="about-bio2" name="bio2" required placeholder="Sobre seus objetivos">${about.bio2 || ''}</textarea>
                </div>
                <div class="modal-actions">
                    <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancelar</button>
                    <button type="submit" class="btn btn-primary">Salvar</button>
                </div>
            </form>
        `;
    } else if (type === 'competency') {
        const data = getData();
        const comp = id ? data.competencies.find(c => c.id === id) : null;

        modalTitle.textContent = id ? 'Editar Competência' : 'Adicionar Competência';

        formHTML = `
            <form id="competency-form" class="modal-form">
                <div class="form-group">
                    <label for="comp-icon">Ícone (Emoji)</label>
                    <input type="text" id="comp-icon" name="icon" value="${comp ? comp.icon : ''}" required placeholder="Ex: 💻">
                </div>
                <div class="form-group">
                    <label for="comp-title">Título</label>
                    <input type="text" id="comp-title" name="title" value="${comp ? comp.title : ''}" required placeholder="Ex: Desenvolvimento">
                </div>
                <div class="form-group">
                    <label for="comp-skills">Habilidades (separadas por vírgula)</label>
                    <textarea id="comp-skills" name="skills" required placeholder="Ex: JavaScript, TypeScript, HTML5">${comp ? comp.skills.join(', ') : ''}</textarea>
                </div>
                <div class="modal-actions">
                    <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancelar</button>
                    <button type="submit" class="btn btn-primary">Salvar</button>
                </div>
            </form>
        `;
    } else if (type === 'certificate') {
        const data = getData();
        const certificate = id ? data.certificates.find(c => c.id === id) : null;

        modalTitle.textContent = id ? 'Editar Certificado' : 'Adicionar Certificado';

        formHTML = `
            <form id="certificate-form" class="modal-form">
                <div class="form-group">
                    <label for="certificate-title">Título</label>
                    <input type="text" id="certificate-title" name="title" value="${certificate ? certificate.title : ''}" required placeholder="Ex: Certificado de JavaScript">
                </div>
                <div class="form-group">
                    <label for="certificate-image">Upload de Imagem</label>
                    <input type="file" id="certificate-image-file" name="image-file" accept="image/*" onchange="handleCertificateImageUpload(this)">
                    <small style="color: var(--text-light); margin-top: 0.25rem;">Ou cole a URL abaixo</small>
                </div>
                <div class="form-group">
                    <label for="certificate-image">URL da Imagem</label>
                    <input type="text" id="certificate-image" name="image" value="${certificate ? certificate.image : ''}" placeholder="Cole a URL da imagem do certificado">
                </div>
                <div class="form-group">
                    <label for="certificate-description">Descrição</label>
                    <textarea id="certificate-description" name="description" placeholder="Breve descrição do certificado">${certificate ? certificate.description || '' : ''}</textarea>
                </div>
                <div class="modal-actions">
                    <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancelar</button>
                    <button type="submit" class="btn btn-primary">Salvar</button>
                </div>
            </form>
        `;
    } else if (type === 'project') {
        const data = getData();
        const proj = id ? data.projects.find(p => p.id === id) : null;
        
        modalTitle.textContent = id ? 'Editar Projeto' : 'Adicionar Projeto';
        
        formHTML = `
            <form id="project-form" class="modal-form">
                <div class="form-group">
                    <label for="proj-title">Título</label>
                    <input type="text" id="proj-title" name="title" value="${proj ? proj.title : ''}" required>
                </div>
                <div class="form-group">
                    <label for="proj-tag">Tag</label>
                    <input type="text" id="proj-tag" name="tag" value="${proj ? proj.tag : ''}" required placeholder="Ex: Kanban Board">
                </div>
                <div class="form-group">
                    <label for="proj-description">Descrição</label>
                    <textarea id="proj-description" name="description" required>${proj ? proj.description : ''}</textarea>
                </div>
                <div class="form-group">
                    <label for="proj-solution">Solução Técnica</label>
                    <textarea id="proj-solution" name="solution" required>${proj ? proj.solution : ''}</textarea>
                </div>
                <div class="form-group">
                    <label for="proj-technologies">Tecnologias (separadas por vírgula)</label>
                    <textarea id="proj-technologies" name="technologies" required placeholder="Ex: TypeScript, HTML5, CSS3">${proj ? proj.technologies.join(', ') : ''}</textarea>
                </div>
                <div class="form-group">
                    <label for="proj-links">Links (um por linha, formato: label|url|icon)</label>
                    <textarea id="proj-links" name="links" placeholder="Ex: Repositório GitHub|https://github.com|🔗">${proj ? proj.links.map(l => `${l.label}|${l.url}|${l.icon}`).join('\n') : ''}</textarea>
                </div>
                <div class="modal-actions">
                    <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancelar</button>
                    <button type="submit" class="btn btn-primary">Salvar</button>
                </div>
            </form>
        `;
    } else if (type === 'contact') {
        const data = getData();
        const contact = id ? data.contacts.find(c => c.id === id) : null;
        
        modalTitle.textContent = id ? 'Editar Contato' : 'Adicionar Contato';
        
        formHTML = `
            <form id="contact-form" class="modal-form">
                <div class="form-group">
                    <label for="contact-icon">Ícone (Emoji)</label>
                    <input type="text" id="contact-icon" name="icon" value="${contact ? contact.icon : ''}" required placeholder="Ex: 🔗">
                </div>
                <div class="form-group">
                    <label for="contact-label">Label</label>
                    <input type="text" id="contact-label" name="label" value="${contact ? contact.label : ''}" required placeholder="Ex: LinkedIn">
                </div>
                <div class="form-group">
                    <label for="contact-value">Valor (texto exibido)</label>
                    <input type="text" id="contact-value" name="value" value="${contact ? contact.value : ''}" required placeholder="Ex: Seu Link do LinkedIn Aqui">
                </div>
                <div class="form-group">
                    <label for="contact-url">URL</label>
                    <input type="text" id="contact-url" name="url" value="${contact ? contact.url : ''}" required placeholder="Ex: https://linkedin.com/in/seu-perfil">
                </div>
                <div class="modal-actions">
                    <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancelar</button>
                    <button type="submit" class="btn btn-primary">Salvar</button>
                </div>
            </form>
        `;
    } else if (type === 'video') {
        const data = getData();
        const video = id ? data.videos.find(v => v.id === id) : null;

        modalTitle.textContent = id ? 'Editar Vídeo' : 'Adicionar Vídeo';

        formHTML = `
            <form id="video-form" class="modal-form">
                <div class="form-group">
                    <label for="video-title">Título</label>
                    <input type="text" id="video-title" name="title" value="${video ? video.title : ''}" required placeholder="Ex: Tutorial de JavaScript">
                </div>
                <div class="form-group">
                    <label for="video-url">URL do Vídeo (YouTube)</label>
                    <input type="text" id="video-url" name="url" value="${video ? video.url : ''}" required placeholder="Ex: https://www.youtube.com/watch?v=VIDEO_ID">
                    <small style="color: var(--text-light); margin-top: 0.25rem;">URL do YouTube (será convertida automaticamente para embed)</small>
                </div>
                <div class="form-group">
                    <label for="video-description">Descrição</label>
                    <textarea id="video-description" name="description" placeholder="Breve descrição do vídeo">${video ? video.description || '' : ''}</textarea>
                </div>
                <div class="modal-actions">
                    <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancelar</button>
                    <button type="submit" class="btn btn-primary">Salvar</button>
                </div>
            </form>
        `;
    } else if (type === 'resume') {
        const data = getData();
        const resume = data.resume;

        modalTitle.textContent = 'Editar Currículo';

        formHTML = `
            <form id="resume-form" class="modal-form">
                <div class="form-group">
                    <label for="resume-file">Upload de Currículo (PDF)</label>
                    <input type="file" id="resume-file" name="resume-file" accept=".pdf" onchange="handleResumeUpload(this)">
                    <small style="color: var(--text-light); margin-top: 0.25rem;">Ou cole a URL abaixo</small>
                </div>
                <div class="form-group">
                    <label for="resume-url">URL do Currículo (PDF)</label>
                    <input type="text" id="resume-url" name="url" value="${resume.url || ''}" placeholder="Cole a URL do seu currículo (ex: https://exemplo.com/curriculo.pdf)">
                </div>
                <div class="form-group">
                    <label for="resume-filename">Nome do Arquivo</label>
                    <input type="text" id="resume-filename" name="filename" value="${resume.filename || ''}" placeholder="Ex: curriculo-alecsander-campos.pdf">
                </div>
                <div class="modal-actions">
                    <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancelar</button>
                    <button type="submit" class="btn btn-primary">Salvar</button>
                </div>
            </form>
        `;
    }
    
    modalBody.innerHTML = formHTML;
    modal.classList.remove('hidden');
    
    // Setup form submission
    setupFormSubmission(type);
}

function closeModal() {
    document.getElementById('modal').classList.add('hidden');
    currentEditType = null;
    currentEditId = null;
}

function setupFormSubmission(type) {
    if (type === 'about') {
        document.getElementById('about-form').addEventListener('submit', (e) => {
            e.preventDefault();
            saveAbout();
        });
    } else if (type === 'competency') {
        document.getElementById('competency-form').addEventListener('submit', (e) => {
            e.preventDefault();
            saveCompetency();
        });
    } else if (type === 'certificate') {
        document.getElementById('certificate-form').addEventListener('submit', (e) => {
            e.preventDefault();
            saveCertificate();
        });
    } else if (type === 'project') {
        document.getElementById('project-form').addEventListener('submit', (e) => {
            e.preventDefault();
            saveProject();
        });
    } else if (type === 'video') {
        document.getElementById('video-form').addEventListener('submit', (e) => {
            e.preventDefault();
            saveVideo();
        });
    } else if (type === 'contact') {
        document.getElementById('contact-form').addEventListener('submit', (e) => {
            e.preventDefault();
            saveContact();
        });
    } else if (type === 'resume') {
        document.getElementById('resume-form').addEventListener('submit', (e) => {
            e.preventDefault();
            saveResume();
        });
    }
}

// Handle photo upload and convert to base64
function handlePhotoUpload(input) {
    if (input.files && input.files[0]) {
        const file = input.files[0];
        const reader = new FileReader();
        
        reader.onload = function(e) {
            // Set the base64 string to the photo URL field
            document.getElementById('about-photo').value = e.target.result;
        };
        
        reader.readAsDataURL(file);
    }
}

// Handle resume upload and convert to base64
function handleResumeUpload(input) {
    if (input.files && input.files[0]) {
        const file = input.files[0];
        const reader = new FileReader();

        reader.onload = function(e) {
            // Set the base64 string to the resume URL field
            document.getElementById('resume-url').value = e.target.result;
            // Set the filename
            document.getElementById('resume-filename').value = file.name;
        };

        reader.readAsDataURL(file);
    }
}

// Handle certificate image upload and convert to base64
function handleCertificateImageUpload(input) {
    if (input.files && input.files[0]) {
        const file = input.files[0];
        const reader = new FileReader();

        reader.onload = function(e) {
            // Set the base64 string to the certificate image field
            document.getElementById('certificate-image').value = e.target.result;
        };

        reader.readAsDataURL(file);
    }
}

// CRUD Operations
function saveAbout() {
    const data = getData();
    const photo = document.getElementById('about-photo').value;
    const bio1 = document.getElementById('about-bio1').value;
    const bio2 = document.getElementById('about-bio2').value;
    
    data.about = { photo, bio1, bio2 };
    
    saveData(data);
    renderAbout(data.about);
    closeModal();
}

function saveCompetency() {
    const data = getData();
    const icon = escapeHtml(document.getElementById('comp-icon').value);
    const title = escapeHtml(document.getElementById('comp-title').value);
    const skills = document.getElementById('comp-skills').value.split(',').map(s => escapeHtml(s.trim())).filter(s => s);
    
    if (currentEditId) {
        // Edit existing
        const index = data.competencies.findIndex(c => c.id === currentEditId);
        if (index !== -1) {
            data.competencies[index] = { ...data.competencies[index], icon, title, skills };
        }
    } else {
        // Add new
        const newId = Math.max(...data.competencies.map(c => c.id), 0) + 1;
        data.competencies.push({ id: newId, icon, title, skills });
    }
    
    saveData(data);
    renderCompetencies(data.competencies);
    closeModal();
}

function editCompetency(id) {
    openModal('competency', id);
}

function deleteCompetency(id) {
    if (confirm('Tem certeza que deseja excluir esta competência?')) {
        const data = getData();
        data.competencies = data.competencies.filter(c => c.id !== id);
        saveData(data);
        renderCompetencies(data.competencies);
    }
}

function saveCertificate() {
    const data = getData();
    const title = escapeHtml(document.getElementById('certificate-title').value);
    const image = document.getElementById('certificate-image').value;
    const description = escapeHtml(document.getElementById('certificate-description').value);

    if (currentEditId) {
        // Edit existing
        const index = data.certificates.findIndex(c => c.id === currentEditId);
        if (index !== -1) {
            data.certificates[index] = { ...data.certificates[index], title, image, description };
        }
    } else {
        // Add new
        const newId = Math.max(...data.certificates.map(c => c.id), 0) + 1;
        data.certificates.push({ id: newId, title, image, description });
    }

    saveData(data);
    renderCertificates(data.certificates);
    closeModal();
}

function editCertificate(id) {
    openModal('certificate', id);
}

function deleteCertificate(id) {
    if (confirm('Tem certeza que deseja excluir este certificado?')) {
        const data = getData();
        data.certificates = data.certificates.filter(c => c.id !== id);
        saveData(data);
        renderCertificates(data.certificates);
    }
}

function saveProject() {
    const data = getData();
    const title = escapeHtml(document.getElementById('proj-title').value);
    const tag = escapeHtml(document.getElementById('proj-tag').value);
    const description = escapeHtml(document.getElementById('proj-description').value);
    const solution = escapeHtml(document.getElementById('proj-solution').value);
    const technologies = document.getElementById('proj-technologies').value.split(',').map(t => escapeHtml(t.trim())).filter(t => t);
    
    const linksText = document.getElementById('proj-links').value;
    const links = linksText.split('\n')
        .filter(line => line.trim())
        .map(line => {
            const parts = line.split('|');
            let url = parts[1] || '#';
            // Validate URL
            if (!isValidUrl(url)) {
                url = '#';
            }
            return {
                label: escapeHtml(parts[0] || ''),
                url: url,
                icon: escapeHtml(parts[2] || '🔗')
            };
        });
    
    if (currentEditId) {
        // Edit existing
        const index = data.projects.findIndex(p => p.id === currentEditId);
        if (index !== -1) {
            data.projects[index] = { ...data.projects[index], title, tag, description, solution, technologies, links };
        }
    } else {
        // Add new
        const newId = Math.max(...data.projects.map(p => p.id), 0) + 1;
        data.projects.push({ id: newId, title, tag, description, solution, technologies, links });
    }
    
    saveData(data);
    renderProjects(data.projects);
    closeModal();
}

function editProject(id) {
    openModal('project', id);
}

function deleteProject(id) {
    if (confirm('Tem certeza que deseja excluir este projeto?')) {
        const data = getData();
        data.projects = data.projects.filter(p => p.id !== id);
        saveData(data);
        renderProjects(data.projects);
    }
}

function saveVideo() {
    const data = getData();
    const title = escapeHtml(document.getElementById('video-title').value);
    let url = document.getElementById('video-url').value;
    const description = escapeHtml(document.getElementById('video-description').value);
    const platform = 'youtube';

    // Validate URL
    if (!isValidUrl(url)) {
        url = '#';
    }

    if (currentEditId) {
        // Edit existing
        const index = data.videos.findIndex(v => v.id === currentEditId);
        if (index !== -1) {
            data.videos[index] = { ...data.videos[index], title, platform, url, description };
        }
    } else {
        // Add new
        const newId = Math.max(...data.videos.map(v => v.id), 0) + 1;
        data.videos.push({ id: newId, title, platform, url, description });
    }

    saveData(data);
    renderVideos(data.videos);
    closeModal();
}

function editVideo(id) {
    openModal('video', id);
}

function deleteVideo(id) {
    if (confirm('Tem certeza que deseja excluir este vídeo?')) {
        const data = getData();
        data.videos = data.videos.filter(v => v.id !== id);
        saveData(data);
        renderVideos(data.videos);
    }
}

function saveContact() {
    const data = getData();
    const icon = escapeHtml(document.getElementById('contact-icon').value);
    const label = escapeHtml(document.getElementById('contact-label').value);
    const value = escapeHtml(document.getElementById('contact-value').value);
    let url = document.getElementById('contact-url').value;
    
    // Ensure URL has protocol for external links
    if (url && !url.startsWith('http://') && !url.startsWith('https://') && !url.startsWith('mailto:')) {
        url = 'https://' + url;
    }
    
    // Validate URL
    if (!isValidUrl(url)) {
        url = '#';
    }
    
    if (currentEditId) {
        // Edit existing
        const index = data.contacts.findIndex(c => c.id === currentEditId);
        if (index !== -1) {
            data.contacts[index] = { ...data.contacts[index], icon, label, value, url };
        }
    } else {
        // Add new
        const newId = Math.max(...data.contacts.map(c => c.id), 0) + 1;
        data.contacts.push({ id: newId, icon, label, value, url });
    }
    
    saveData(data);
    renderContacts(data.contacts);
    closeModal();
}

function saveResume() {
    const data = getData();
    const url = document.getElementById('resume-url').value;
    const filename = document.getElementById('resume-filename').value || 'curriculo.pdf';
    
    data.resume = { url, filename };
    
    saveData(data);
    renderResume(data.resume);
    closeModal();
}

function editContact(id) {
    openModal('contact', id);
}

function deleteContact(id) {
    if (confirm('Tem certeza que deseja excluir este contato?')) {
        const data = getData();
        data.contacts = data.contacts.filter(c => c.id !== id);
        saveData(data);
        renderContacts(data.contacts);
    }
}

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    initializeData();
    checkAuth();
    setupTabs();
    
    // Login form
    document.getElementById('login-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        const errorElement = document.getElementById('login-error');
        
        if (login(username, password)) {
            errorElement.textContent = '';
        } else {
            errorElement.textContent = 'Usuário ou senha incorretos';
        }
    });
    
    // Logout button
    document.getElementById('logout-btn').addEventListener('click', logout);
    
    // Close modal on outside click
    document.getElementById('modal').addEventListener('click', (e) => {
        if (e.target.id === 'modal') {
            closeModal();
        }
    });
});
