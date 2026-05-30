import store from './store.js';
import DashboardView from './views/dashboard.js';
import TransactionsView from './views/transactions.js';
import CalendarView from './views/calendar.js';
import AnalyticsView from './views/analytics.js';
import SavingsView from './views/savings.js';
import AiAdvisorView from './views/ai-advisor.js';
import SettingsView from './views/settings.js';

// Mapeo de Vistas
const routes = {
    'dashboard': {
        view: DashboardView,
        title: 'Tablero',
        subtitle: 'Monitorea tu estado financiero actual'
    },
    'transactions': {
        view: TransactionsView,
        title: 'Bitácora de Movimientos',
        subtitle: 'Historial completo de tus ingresos y gastos'
    },
    'calendar': {
        view: CalendarView,
        title: 'Calendario Financiero',
        subtitle: 'Visualiza tus gastos e ingresos por día'
    },
    'analytics': {
        view: AnalyticsView,
        title: 'Análisis y Estadísticas',
        subtitle: 'Visualiza la distribución de tu dinero'
    },
    'savings': {
        view: SavingsView,
        title: 'Cajas de Ahorro',
        subtitle: 'Gestiona tus metas y fondos apartados'
    },
    'ai-advisor': {
        view: AiAdvisorView,
        title: 'Asesor Financiero IA',
        subtitle: 'Tu guía financiera inteligente y análisis en tiempo real'
    },
    'settings': {
        view: SettingsView,
        title: 'Configuración',
        subtitle: 'Administra tus perfiles y preferencias generales'
    }
};

class SandroFinanceApp {
    constructor() {
        this.container = document.getElementById('view-container');
        this.pageTitle = document.getElementById('page-title');
        this.pageSubtitle = document.getElementById('page-subtitle');
        this.profileDropdownBtn = document.getElementById('profile-dropdown-btn');
        this.profileDropdownList = document.getElementById('profile-dropdown-list');
        
        this.currentRouteKey = 'dashboard';
    }

    init() {
        // Registrar eventos de navegación e interactividad
        window.addEventListener('hashchange', () => this.handleRouting());
        
        // Registrar eventos personalizados para sincronizar vistas y perfiles
        window.addEventListener('finance-state-changed', () => this.refreshCurrentView());
        window.addEventListener('finance-profile-switched', () => {
            this.updateProfileElements();
            this.refreshCurrentView();
        });

        // Configurar dropdown de perfiles en barra superior
        this.setupProfileDropdown();

        // Cargar vista inicial
        this.handleRouting();
        this.updateProfileElements();
    }

    // MANEJADOR DE RUTEO (ROUTER SPA HASH-BASED)
    handleRouting() {
        const hash = window.location.hash.replace('#', '') || 'dashboard';
        const route = routes[hash];

        if (route) {
            this.currentRouteKey = hash;
            
            // Actualizar clases activas en sidebar
            document.querySelectorAll('.sidebar-nav .nav-link').forEach(link => {
                const targetView = link.getAttribute('data-view');
                if (targetView === hash) {
                    link.classList.add('active');
                } else {
                    link.classList.remove('active');
                }
            });

            // Actualizar textos en top bar
            if (this.pageTitle) this.pageTitle.textContent = route.title;
            if (this.pageSubtitle) this.pageSubtitle.textContent = route.subtitle;

            // Renderizar la vista
            this.refreshCurrentView();
        } else {
            // Redirigir a dashboard por defecto si la ruta no existe
            window.location.hash = '#dashboard';
        }
    }

    refreshCurrentView() {
        const route = routes[this.currentRouteKey];
        if (route && this.container) {
            // Renderizar HTML en contenedor
            this.container.innerHTML = route.view.render();
            
            // Invocar mount para enlazar listeners y librerías
            route.view.mount();
        }
    }

    // GESTIÓN DE ELEMENTOS DE PERFIL
    updateProfileElements() {
        const activeProfile = store.getCurrentProfile();
        
        // 1. Selector de perfil en top bar
        const currentProfileName = document.getElementById('current-profile-name');
        const colorIndicator = document.getElementById('profile-color-indicator');
        
        if (currentProfileName) currentProfileName.textContent = activeProfile.name;
        if (colorIndicator) {
            colorIndicator.style.color = activeProfile.color;
            colorIndicator.style.backgroundColor = activeProfile.color;
        }

        // 2. Tarjeta del perfil activo en sidebar
        const sidebarName = document.getElementById('sidebar-profile-name');
        const sidebarInitials = document.getElementById('profile-initials');
        const sidebarAvatar = document.getElementById('sidebar-profile-avatar');

        if (sidebarName) sidebarName.textContent = activeProfile.name;
        if (sidebarInitials) {
            // Extraer las dos primeras letras como iniciales
            const rawName = activeProfile.name.replace(/[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDD10-\uDDFF]/g, "").trim(); // Quitar emojis
            sidebarInitials.textContent = (rawName.slice(0, 2) || "SP").toUpperCase();
        }
        if (sidebarAvatar) {
            sidebarAvatar.style.backgroundColor = activeProfile.color;
            sidebarAvatar.style.boxShadow = `0 0 10px ${activeProfile.color}80`;
        }

        // 3. Re-poblar el dropdown del top bar
        this.populateProfileDropdownList();
    }

    setupProfileDropdown() {
        if (!this.profileDropdownBtn || !this.profileDropdownList) return;

        // Toggle del dropdown al hacer clic
        this.profileDropdownBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.profileDropdownList.classList.toggle('hide');
        });

        // Cerrar dropdown al hacer clic fuera
        document.addEventListener('click', () => {
            this.profileDropdownList.classList.add('hide');
        });
    }

    populateProfileDropdownList() {
        if (!this.profileDropdownList) return;

        const profiles = store.getProfiles();
        const activeProfile = store.getCurrentProfile();
        
        let dropdownHtml = '';
        profiles.forEach(p => {
            const isActive = p.id === activeProfile.id;
            dropdownHtml += `
                <button class="profile-dropdown-item ${isActive ? 'active' : ''}" data-id="${p.id}">
                    <span class="profile-dropdown-item-left">
                        <span class="dot-indicator" style="background-color: ${p.color}; color: ${p.color}; width: 8px; height: 8px;"></span>
                        <span>${p.name}</span>
                    </span>
                    ${isActive ? '<i data-lucide="check" style="width: 14px; height: 14px; color: var(--primary);"></i>' : ''}
                </button>
            `;
        });

        this.profileDropdownList.innerHTML = dropdownHtml;
        
        // Re-inicializar iconos dentro del dropdown
        if (window.lucide) {
            window.lucide.createIcons();
        }

        // Eventos a cada item del dropdown
        this.profileDropdownList.querySelectorAll('.profile-dropdown-item').forEach(item => {
            item.addEventListener('click', () => {
                const id = item.getAttribute('data-id');
                if (id) {
                    store.setCurrentProfile(id);
                    window.dispatchEvent(new CustomEvent('finance-profile-switched'));
                }
            });
        });
    }
}

// Inicializar la aplicación al cargar el DOM
document.addEventListener('DOMContentLoaded', () => {
    const app = new SandroFinanceApp();
    app.init();
    
    // Ejecución inicial de Lucide Icons
    if (window.lucide) {
        window.lucide.createIcons();
    }
});
