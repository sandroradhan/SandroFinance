import store from '../store.js';

export const SettingsView = {
    render() {
        const pref = store.getPreferences();
        const profiles = store.getProfiles();
        const activeProfile = store.getCurrentProfile();
        
        let profileRowsHtml = '';

        profiles.forEach(p => {
            const isActive = p.id === activeProfile.id;
            const deleteBtn = profiles.length > 1 ? `
                <button class="btn-icon delete-profile-btn" data-id="${p.id}" title="Eliminar perfil y todos sus datos">
                    <i data-lucide="user-x" style="width: 16px; height: 16px;"></i>
                </button>
            ` : '<span style="font-size:0.75rem; color:var(--text-muted);">Por defecto</span>';

            profileRowsHtml += `
                <div class="profile-manage-item">
                    <div class="profile-manage-info">
                        <span class="profile-color-badge" style="background-color: ${p.color}; box-shadow: 0 0 8px ${p.color};"></span>
                        <div style="display: flex; flex-direction: column;">
                            <span style="font-weight: 600; font-size: 0.9rem; color: ${isActive ? 'var(--white)' : 'var(--text-primary)'}">
                                ${p.name} ${isActive ? '<span style="color: var(--primary); font-size: 0.75rem; font-weight: normal; margin-left: 6px;">(Activo)</span>' : ''}
                            </span>
                        </div>
                    </div>
                    <div class="profile-manage-actions">
                        ${!isActive ? `
                            <button class="btn btn-secondary btn-small select-profile-btn" data-id="${p.id}">
                                Activar
                            </button>
                        ` : ''}
                        ${deleteBtn}
                    </div>
                </div>
            `;
        });

        return `
            <div class="settings-grid">
                <!-- Columna Izquierda: Perfiles -->
                <div class="card">
                    <div class="card-header">
                        <h2 class="card-title">
                            <i data-lucide="users" style="color: var(--primary);"></i>
                            Gestión de Perfiles
                        </h2>
                    </div>

                    <div class="profile-manage-list">
                        ${profileRowsHtml}
                    </div>

                    <!-- Crear Nuevo Perfil -->
                    <div style="border-top: 1px solid rgba(255,255,255,0.05); padding-top: 20px; margin-top: 10px;">
                        <h3 class="settings-section-title" style="border: none; margin-bottom: 12px; padding: 0;">Crear Nuevo Perfil</h3>
                        <form id="create-profile-form">
                            <div class="form-group">
                                <label for="new-profile-name">Nombre del Perfil *</label>
                                <input type="text" id="new-profile-name" placeholder="Ej. Negocio, Ahorros Familiares 🏖️" required>
                            </div>
                            
                            <div class="form-group">
                                <label>Color distintivo</label>
                                <div style="display: flex; gap: 10px; margin-top: 6px;" id="profile-color-picker">
                                    <button type="button" class="color-dot-option active" data-color="#6366f1" style="background: #6366f1; width: 28px; height: 28px; border: 2px solid white; border-radius: 50%; cursor: pointer;"></button>
                                    <button type="button" class="color-dot-option" data-color="#10b981" style="background: #10b981; width: 28px; height: 28px; border: 2px solid transparent; border-radius: 50%; cursor: pointer;"></button>
                                    <button type="button" class="color-dot-option" data-color="#3b82f6" style="background: #3b82f6; width: 28px; height: 28px; border: 2px solid transparent; border-radius: 50%; cursor: pointer;"></button>
                                    <button type="button" class="color-dot-option" data-color="#f59e0b" style="background: #f59e0b; width: 28px; height: 28px; border: 2px solid transparent; border-radius: 50%; cursor: pointer;"></button>
                                    <button type="button" class="color-dot-option" data-color="#f43f5e" style="background: #f43f5e; width: 28px; height: 28px; border: 2px solid transparent; border-radius: 50%; cursor: pointer;"></button>
                                    <button type="button" class="color-dot-option" data-color="#8b5cf6" style="background: #8b5cf6; width: 28px; height: 28px; border: 2px solid transparent; border-radius: 50%; cursor: pointer;"></button>
                                </div>
                            </div>

                            <button type="submit" class="btn btn-primary btn-small" style="margin-top: 10px;">
                                <i data-lucide="user-plus"></i>
                                Crear y Cambiar Perfil
                            </button>
                        </form>
                    </div>
                </div>

                <!-- Columna Derecha: Preferencias Financieras y Datos -->
                <div style="display: flex; flex-direction: column; gap: 30px;">
                    <!-- Preferencias Financieras -->
                    <div class="card">
                        <div class="card-header">
                            <h2 class="card-title">
                                <i data-lucide="sliders" style="color: var(--warning);"></i>
                                Preferencias del Perfil
                            </h2>
                        </div>
                        <form id="preferences-form">
                            <div class="form-group">
                                <label for="pref-currency">Símbolo de Moneda</label>
                                <select id="pref-currency">
                                    <option value="$" ${pref.currency === '$' ? 'selected' : ''}>Dólar / Peso ($)</option>
                                    <option value="€" ${pref.currency === '€' ? 'selected' : ''}>Euro (€)</option>
                                    <option value="£" ${pref.currency === '£' ? 'selected' : ''}>Libra (£)</option>
                                    <option value="L" ${pref.currency === 'L' ? 'selected' : ''}>Lempira / Local (L)</option>
                                    <option value="Mex$" ${pref.currency === 'Mex$' ? 'selected' : ''}>Pesos Mexicanos (Mex$)</option>
                                </select>
                            </div>

                            <div class="form-group">
                                <label for="pref-budget">Presupuesto Límite Mensual (${pref.currency})</label>
                                <input type="number" id="pref-budget" value="${pref.budgetLimit}" min="100">
                                <p style="font-size: 0.7rem; color: var(--text-secondary); margin-top: 4px;">
                                    El Asesor IA utilizará este límite para alertarte si tus gastos mensuales lo superan.
                                </p>
                            </div>

                            <button type="submit" class="btn btn-primary btn-small" style="margin-top: 10px;">
                                <i data-lucide="check"></i>
                                Guardar Preferencias
                            </button>
                        </form>
                    </div>

                    <!-- Gestión de la Base de Datos -->
                    <div class="card" style="border-left: 4px solid var(--danger);">
                        <div class="card-header">
                            <h2 class="card-title" style="color: var(--danger);">
                                <i data-lucide="shield-alert"></i>
                                Control de Datos
                            </h2>
                        </div>

                        <div style="display: flex; flex-direction: column; gap: 14px;">
                            <div>
                                <h4 style="font-size: 0.9rem; font-weight: 600; color: var(--text-primary)">Cargar Datos de Demostración</h4>
                                <p style="font-size: 0.75rem; color: var(--text-secondary); margin-top: 2px; margin-bottom: 8px;">
                                    Rellena el perfil activo con transacciones y cajas de ahorro de prueba realistas para ver cómo funciona el dashboard de inmediato.
                                </p>
                                <button class="btn btn-secondary btn-small" id="load-demo-btn">
                                    <i data-lucide="refresh-cw" style="width: 14px; height: 14px;"></i>
                                    Cargar datos demo en perfil activo
                                </button>
                            </div>

                            <div style="border-top: 1px solid rgba(255,255,255,0.05); padding-top: 14px;">
                                <h4 style="font-size: 0.9rem; font-weight: 600; color: var(--text-primary)">Resetear Perfil</h4>
                                <p style="font-size: 0.75rem; color: var(--text-secondary); margin-top: 2px; margin-bottom: 8px;">
                                    Borra todas las transacciones e historial de ahorro únicamente de tu perfil activo: <strong>${activeProfile.name}</strong>.
                                </p>
                                <button class="btn btn-danger btn-small" id="reset-profile-btn">
                                    <i data-lucide="trash-2" style="width: 14px; height: 14px;"></i>
                                    Resetear datos de "${activeProfile.name}"
                                </button>
                            </div>

                            <div style="border-top: 1px solid rgba(255,255,255,0.05); padding-top: 14px;">
                                <h4 style="font-size: 0.9rem; font-weight: 600; color: var(--text-primary)">Restaurar de Fábrica</h4>
                                <p style="font-size: 0.75rem; color: var(--text-secondary); margin-top: 2px; margin-bottom: 8px;">
                                    Restablece la aplicación a su estado original de fábrica. Se borrarán todos los perfiles, transacciones y cajas. Esta acción no se puede deshacer.
                                </p>
                                <button class="btn btn-danger btn-small" id="factory-reset-btn">
                                    <i data-lucide="skull" style="width: 14px; height: 14px;"></i>
                                    Borrar base de datos global
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    mount() {
        if (window.lucide) {
            window.lucide.createIcons();
        }

        let selectedColor = '#6366f1';

        // Manejador del Color Picker
        const colorPicker = document.getElementById('profile-color-picker');
        if (colorPicker) {
            const dots = colorPicker.querySelectorAll('.color-dot-option');
            dots.forEach(dot => {
                dot.addEventListener('click', () => {
                    dots.forEach(d => {
                        d.style.borderColor = 'transparent';
                        d.classList.remove('active');
                    });
                    dot.style.borderColor = 'white';
                    dot.classList.add('active');
                    selectedColor = dot.getAttribute('data-color');
                });
            });
        }

        // Crear Perfil
        const createProfileForm = document.getElementById('create-profile-form');
        if (createProfileForm) {
            createProfileForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const name = document.getElementById('new-profile-name').value.trim();
                
                store.addProfile(name, selectedColor);
                
                // Reiniciar formulario
                document.getElementById('new-profile-name').value = '';
                
                // Forzar refresco general del app (se propagará el cambio de perfil activo)
                window.dispatchEvent(new CustomEvent('finance-profile-switched'));
            });
        }

        // Cambiar Perfil Activo
        document.querySelectorAll('.select-profile-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.getAttribute('data-id');
                if (id) {
                    store.setCurrentProfile(id);
                    window.dispatchEvent(new CustomEvent('finance-profile-switched'));
                }
            });
        });

        // Eliminar Perfil
        document.querySelectorAll('.delete-profile-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.getAttribute('data-id');
                const targetProfile = store.getProfiles().find(p => p.id === id);
                if (!targetProfile) return;

                if (confirm(`¿Estás seguro de que deseas eliminar el perfil "${targetProfile.name}" y todos sus movimientos financieros? Esta operación es definitiva.`)) {
                    const success = store.deleteProfile(id);
                    if (success) {
                        window.dispatchEvent(new CustomEvent('finance-profile-switched'));
                    }
                }
            });
        });

        // Guardar Preferencias
        const preferencesForm = document.getElementById('preferences-form');
        if (preferencesForm) {
            preferencesForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const currency = document.getElementById('pref-currency').value;
                const budgetLimit = parseFloat(document.getElementById('pref-budget').value);

                store.updatePreferences({ currency, budgetLimit });
                
                alert("Preferencias guardadas correctamente.");
                window.dispatchEvent(new CustomEvent('finance-state-changed'));
            });
        }

        // Cargar datos demo en perfil activo
        const demoBtn = document.getElementById('load-demo-btn');
        if (demoBtn) {
            demoBtn.addEventListener('click', () => {
                const activeProfile = store.getCurrentProfile();
                if (confirm(`¿Cargar datos demo en el perfil "${activeProfile.name}"? Se sobrescribirá cualquier transacción existente en este perfil.`)) {
                    store.loadDemoDataForProfile(activeProfile.id);
                    store.saveToStorage();
                    window.dispatchEvent(new CustomEvent('finance-state-changed'));
                }
            });
        }

        // Resetear perfil activo
        const resetProfileBtn = document.getElementById('reset-profile-btn');
        if (resetProfileBtn) {
            resetProfileBtn.addEventListener('click', () => {
                const activeProfile = store.getCurrentProfile();
                if (confirm(`¿Quieres borrar todo el historial financiero y cajas de ahorro del perfil "${activeProfile.name}"? Los otros perfiles se conservarán.`)) {
                    store.resetProfileData(activeProfile.id);
                    window.dispatchEvent(new CustomEvent('finance-state-changed'));
                }
            });
        }

        // Restaurar base de datos general
        const factoryResetBtn = document.getElementById('factory-reset-btn');
        if (factoryResetBtn) {
            factoryResetBtn.addEventListener('click', () => {
                if (confirm("🚨 ¡ADVERTENCIA CRÍTICA! 🚨\n\n¿Estás seguro de que deseas restablecer SandroFinance de fábrica? Esto eliminará todos tus perfiles, transacciones y ahorros de manera irrevocable. La aplicación se recargará a su estado inicial.")) {
                    store.resetAllData();
                    window.dispatchEvent(new CustomEvent('finance-profile-switched'));
                }
            });
        }
    }
};
export default SettingsView;
