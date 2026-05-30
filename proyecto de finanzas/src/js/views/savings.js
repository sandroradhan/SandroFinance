import store from '../store.js';

export const SavingsView = {
    render() {
        const pref = store.getPreferences();
        const symbol = pref.currency;
        const savingsList = store.getSavings();
        const availableBalance = store.calculateBalance();

        let cardsHtml = '';

        savingsList.forEach(s => {
            const percent = Math.min(Math.round((s.balance / s.goal) * 100), 100);
            
            cardsHtml += `
                <div class="card savings-card">
                    <div class="card-header" style="margin-bottom: 12px;">
                        <h3 style="font-family: var(--font-title); font-size: 1.15rem; font-weight: 600;">${s.name}</h3>
                        <button class="btn-icon delete-saving-btn" data-id="${s.id}" title="Eliminar y liquidar fondos">
                            <i data-lucide="trash-2" style="width: 16px; height: 16px;"></i>
                        </button>
                    </div>

                    <!-- Progreso Visual -->
                    <div class="savings-progress-container">
                        <div class="progress-header">
                            <span>Progreso</span>
                            <strong>${percent}%</strong>
                        </div>
                        <div class="progress-bar-bg">
                            <div class="progress-bar-fill" style="width: ${percent}%;"></div>
                        </div>
                    </div>

                    <!-- Valores de Ahorro -->
                    <div class="savings-values" style="margin-bottom: 16px;">
                        <span class="savings-current">${symbol}${s.balance.toLocaleString('es-ES', { minimumFractionDigits: 2 })}</span>
                        <span class="savings-goal">de ${symbol}${s.goal.toLocaleString('es-ES', { minimumFractionDigits: 0 })}</span>
                    </div>

                    <!-- Acciones de Aporte/Retiro -->
                    <div class="savings-actions">
                        <button class="btn btn-primary btn-small btn-full deposit-btn" data-id="${s.id}">
                            <i data-lucide="arrow-down-to-line" style="width: 14px; height: 14px;"></i>
                            Aportar
                        </button>
                        <button class="btn btn-secondary btn-small btn-full withdraw-btn" data-id="${s.id}">
                            <i data-lucide="arrow-up-from-line" style="width: 14px; height: 14px;"></i>
                            Retirar
                        </button>
                    </div>
                </div>
            `;
        });

        // Añadir tarjeta para agregar una nueva caja
        cardsHtml += `
            <div class="card new-saving-card" id="open-new-saving-modal">
                <div class="new-saving-icon">
                    <i data-lucide="plus" style="width: 24px; height: 24px;"></i>
                </div>
                <h3 style="font-family: var(--font-title); font-size: 1.1rem; font-weight: 600;">Crear Caja de Ahorro</h3>
                <p style="font-size: 0.75rem; color: var(--text-secondary); margin-top: 4px;">Define un nuevo objetivo financiero</p>
            </div>
        `;

        return `
            <!-- Info Resumen de Ahorros -->
            <div class="ai-notification-banner" style="background: linear-gradient(135deg, rgba(245, 158, 11, 0.1), rgba(99, 102, 241, 0.05)); border-color: rgba(245, 158, 11, 0.2)">
                <i data-lucide="piggy-bank" style="color: var(--warning);"></i>
                <div class="ai-notification-content">
                    <div class="ai-notification-title">Fondo Disponible para Ahorro</div>
                    <div class="ai-notification-desc">
                        Tienes <strong>${symbol}${availableBalance.toLocaleString('es-ES', { minimumFractionDigits: 2 })}</strong> libres en tu balance general. Puedes trasladar fondos a tus cajas para cumplir tus metas.
                    </div>
                </div>
            </div>

            <!-- Grid de Cajas de Ahorro -->
            <div class="savings-grid">
                ${cardsHtml}
            </div>
        `;
    },

    mount() {
        if (window.lucide) {
            window.lucide.createIcons();
        }

        const modalOverlay = document.getElementById('modal-container');
        const modalContentTarget = document.getElementById('modal-content-target');

        const showModal = (html) => {
            modalContentTarget.innerHTML = html;
            modalOverlay.classList.remove('hide');
            if (window.lucide) window.lucide.createIcons();
            bindModalEvents();
        };

        const closeModal = () => {
            modalOverlay.classList.add('hide');
            modalContentTarget.innerHTML = '';
        };

        // Eventos en los botones de las Cajas de Ahorro
        // 1. Crear Nueva Caja
        const openNewBtn = document.getElementById('open-new-saving-modal');
        if (openNewBtn) {
            openNewBtn.addEventListener('click', () => {
                const html = `
                    <div class="modal-header">
                        <h3>Nueva Caja de Ahorro</h3>
                        <button class="modal-close-btn" id="close-modal-btn">&times;</button>
                    </div>
                    <form id="create-saving-form">
                        <div class="form-group">
                            <label for="saving-name">Nombre de la Meta *</label>
                            <input type="text" id="saving-name" placeholder="Ej. Fondo de Emergencias, Vacaciones 🏖️" required>
                        </div>
                        <div class="form-group">
                            <label for="saving-goal">Monto Objetivo (${store.getPreferences().currency}) *</label>
                            <input type="number" id="saving-goal" min="1" step="1" placeholder="Ej. 1000" required>
                        </div>
                        <div class="modal-actions">
                            <button type="button" class="btn btn-secondary" id="cancel-modal-btn">Cancelar</button>
                            <button type="submit" class="btn btn-primary">Crear Caja</button>
                        </div>
                    </form>
                `;
                showModal(html);
            });
        }

        // 2. Aportar Fondos
        document.querySelectorAll('.deposit-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.getAttribute('data-id');
                const saving = store.getSavings().find(s => s.id === id);
                if (!saving) return;

                const symbol = store.getPreferences().currency;
                const balance = store.calculateBalance();

                const html = `
                    <div class="modal-header">
                        <h3>Aportar a: ${saving.name}</h3>
                        <button class="modal-close-btn" id="close-modal-btn">&times;</button>
                    </div>
                    <form id="deposit-saving-form" data-id="${id}">
                        <p style="font-size: 0.85rem; color: var(--text-secondary); margin-bottom: 16px;">
                            Saldo disponible en balance: <strong>${symbol}${balance.toLocaleString('es-ES', { minimumFractionDigits: 2 })}</strong>
                        </p>
                        <div class="form-group">
                            <label for="deposit-amount">Monto a depositar *</label>
                            <input type="number" id="deposit-amount" min="0.01" max="${balance}" step="0.01" placeholder="0.00" required>
                        </div>
                        <div class="modal-actions">
                            <button type="button" class="btn btn-secondary" id="cancel-modal-btn">Cancelar</button>
                            <button type="submit" class="btn btn-primary">Confirmar Aporte</button>
                        </div>
                    </form>
                `;
                showModal(html);
            });
        });

        // 3. Retirar Fondos
        document.querySelectorAll('.withdraw-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.getAttribute('data-id');
                const saving = store.getSavings().find(s => s.id === id);
                if (!saving) return;

                const symbol = store.getPreferences().currency;

                const html = `
                    <div class="modal-header">
                        <h3>Retirar de: ${saving.name}</h3>
                        <button class="modal-close-btn" id="close-modal-btn">&times;</button>
                    </div>
                    <form id="withdraw-saving-form" data-id="${id}">
                        <p style="font-size: 0.85rem; color: var(--text-secondary); margin-bottom: 16px;">
                            Fondos acumulados en esta caja: <strong>${symbol}${saving.balance.toLocaleString('es-ES', { minimumFractionDigits: 2 })}</strong>
                        </p>
                        <div class="form-group">
                            <label for="withdraw-amount">Monto a retirar *</label>
                            <input type="number" id="withdraw-amount" min="0.01" max="${saving.balance}" step="0.01" placeholder="0.00" required>
                        </div>
                        <div class="modal-actions">
                            <button type="button" class="btn btn-secondary" id="cancel-modal-btn">Cancelar</button>
                            <button type="submit" class="btn btn-primary">Confirmar Retiro</button>
                        </div>
                    </form>
                `;
                showModal(html);
            });
        });

        // 4. Eliminar Caja
        document.querySelectorAll('.delete-saving-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.getAttribute('data-id');
                const saving = store.getSavings().find(s => s.id === id);
                if (!saving) return;

                const symbol = store.getPreferences().currency;
                const refundMsg = saving.balance > 0 ? 
                    `<br><span style="color: var(--success); font-weight: 600;">Se reintegrarán ${symbol}${saving.balance.toLocaleString('es-ES', { minimumFractionDigits: 2 })} al balance general.</span>` : '';

                const html = `
                    <div class="modal-header">
                        <h3>Liquidación de Caja</h3>
                        <button class="modal-close-btn" id="close-modal-btn">&times;</button>
                    </div>
                    <form id="delete-saving-form" data-id="${id}">
                        <p style="font-size: 0.9rem; color: var(--text-primary); margin-bottom: 12px;">
                            ¿Estás seguro de que deseas eliminar la caja de ahorro <strong>"${saving.name}"</strong>?
                            ${refundMsg}
                        </p>
                        <div class="modal-actions">
                            <button type="button" class="btn btn-secondary" id="cancel-modal-btn">Cancelar</button>
                            <button type="submit" class="btn btn-danger">Eliminar Caja</button>
                        </div>
                    </form>
                `;
                showModal(html);
            });
        });

        // MANEJAR LOS EVENTOS DE DENTRO DE LOS MODALES
        function bindModalEvents() {
            // Cerrar Modales
            const closeBtn = document.getElementById('close-modal-btn');
            const cancelBtn = document.getElementById('cancel-modal-btn');
            if (closeBtn) closeBtn.addEventListener('click', closeModal);
            if (cancelBtn) cancelBtn.addEventListener('click', closeModal);

            // Crear Meta
            const createForm = document.getElementById('create-saving-form');
            if (createForm) {
                createForm.addEventListener('submit', (e) => {
                    e.preventDefault();
                    const name = document.getElementById('saving-name').value.trim();
                    const goal = parseFloat(document.getElementById('saving-goal').value);
                    
                    store.addSaving(name, goal);
                    closeModal();
                    window.dispatchEvent(new CustomEvent('finance-state-changed'));
                });
            }

            // Depositar Aporte
            const depositForm = document.getElementById('deposit-saving-form');
            if (depositForm) {
                depositForm.addEventListener('submit', (e) => {
                    e.preventDefault();
                    const id = depositForm.getAttribute('data-id');
                    const amount = parseFloat(document.getElementById('deposit-amount').value);

                    const res = store.depositToSaving(id, amount);
                    if (res.success) {
                        closeModal();
                        window.dispatchEvent(new CustomEvent('finance-state-changed'));
                    } else {
                        alert(res.message);
                    }
                });
            }

            // Retirar Ahorro
            const withdrawForm = document.getElementById('withdraw-saving-form');
            if (withdrawForm) {
                withdrawForm.addEventListener('submit', (e) => {
                    e.preventDefault();
                    const id = withdrawForm.getAttribute('data-id');
                    const amount = parseFloat(document.getElementById('withdraw-amount').value);

                    const res = store.withdrawFromSaving(id, amount);
                    if (res.success) {
                        closeModal();
                        window.dispatchEvent(new CustomEvent('finance-state-changed'));
                    } else {
                        alert(res.message);
                    }
                });
            }

            // Eliminar y Reintegrar
            const deleteForm = document.getElementById('delete-saving-form');
            if (deleteForm) {
                deleteForm.addEventListener('submit', (e) => {
                    e.preventDefault();
                    const id = deleteForm.getAttribute('data-id');
                    
                    store.deleteSaving(id);
                    closeModal();
                    window.dispatchEvent(new CustomEvent('finance-state-changed'));
                });
            }
        }
    }
};
export default SavingsView;
