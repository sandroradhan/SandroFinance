import store from '../store.js';

export const DashboardView = {
    render() {
        const pref = store.getPreferences();
        const symbol = pref.currency;
        
        // Calcular datos financieros
        const balance = store.calculateBalance();
        const income = store.calculateTotalIncome();
        const expense = store.calculateTotalExpenses();
        
        const recentTxs = store.getTransactions().slice(0, 5); // Últimas 5
        const activeProfile = store.getCurrentProfile();

        // Determinar un consejo rápido de la IA para el banner
        let aiTipTitle = "Asesor SandroFinance";
        let aiTipDesc = "Comienza a registrar tus gastos e ingresos para recibir recomendaciones de ahorro personalizadas.";
        
        if (recentTxs.length > 0) {
            const savingsRate = income > 0 ? Math.round(((income - expense) / income) * 100) : 0;
            if (savingsRate > 20) {
                aiTipTitle = "¡Excelente ritmo de ahorro!";
                aiTipDesc = `Este mes estás guardando el ${savingsRate}% de tus ingresos. Es un gran momento para transferir fondos a tus Cajas de Ahorro.`;
            } else if (savingsRate > 0) {
                aiTipTitle = "Consejo de Optimización";
                aiTipDesc = `Tu tasa de ahorro es del ${savingsRate}%. Intenta reducir pequeños gastos hormiga para acercarte a la meta del 20%.`;
            } else if (expense > income && income > 0) {
                aiTipTitle = "🚨 Alerta de Presupuesto";
                aiTipDesc = "Tus gastos superan tus ingresos este mes. Abre el chat con tu Asesor IA para diseñar un plan de contingencia.";
            } else {
                aiTipTitle = "Asesor SandroFinance";
                aiTipDesc = "Usa el chat de IA para preguntarme cosas como: \"¿Cuánto he gastado este mes?\" o \"¿Puedo gastar $100?\"";
            }
        }

        // Renderizar tabla de transacciones recientes
        let txRowsHtml = '';
        if (recentTxs.length === 0) {
            txRowsHtml = `
                <tr>
                    <td colspan="5" style="text-align: center; color: var(--text-secondary); padding: 30px;">
                        No hay transacciones registradas. ¡Agrega tu primer movimiento!
                    </td>
                </tr>
            `;
        } else {
            recentTxs.forEach(t => {
                const isIncome = t.type === 'income';
                const sign = isIncome ? '+' : '-';
                const amountClass = isIncome ? 'amount-income' : 'amount-expense';
                const dateFormatted = new Date(t.date).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' });
                
                txRowsHtml += `
                    <tr>
                        <td style="font-weight: 500;">${t.concept}</td>
                        <td><span class="category-badge category-${t.category}">${t.category}</span></td>
                        <td>${dateFormatted}</td>
                        <td class="${amountClass}">${sign}${symbol}${t.amount.toLocaleString('es-ES', { minimumFractionDigits: 2 })}</td>
                        <td style="text-align: right;">
                            <button class="btn-icon delete-tx-btn" data-id="${t.id}" title="Eliminar movimiento">
                                <i data-lucide="trash-2" style="width: 16px; height: 16px;"></i>
                            </button>
                        </td>
                    </tr>
                `;
            });
        }

        return `
            <!-- Banner de Alerta IA -->
            <div class="ai-notification-banner">
                <i data-lucide="sparkles"></i>
                <div class="ai-notification-content">
                    <div class="ai-notification-title">${aiTipTitle}</div>
                    <div class="ai-notification-desc">${aiTipDesc}</div>
                </div>
                <button class="ai-notification-action" id="go-to-ai-btn">Consultar IA</button>
            </div>

            <!-- Tarjetas de Resumen Financiero -->
            <section class="summary-cards-container">
                <div class="card balance-card">
                    <span class="card-stat-label">Balance Disponible</span>
                    <div class="card-stat-value" id="dashboard-balance" style="color: ${balance >= 0 ? 'var(--text-primary)' : 'var(--danger)'}">
                        ${symbol}${balance.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                    </div>
                    <div class="card-stat-trend">
                        <i data-lucide="wallet" style="width: 14px; height: 14px; color: var(--primary);"></i>
                        <span style="color: var(--text-secondary)">Total acumulado en el perfil</span>
                    </div>
                </div>

                <div class="card income-card">
                    <span class="card-stat-label">Ingresos Mensuales</span>
                    <div class="card-stat-value" id="dashboard-income">
                        ${symbol}${income.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                    </div>
                    <div class="card-stat-trend trend-up">
                        <i data-lucide="arrow-up-right" style="width: 14px; height: 14px;"></i>
                        <span>Mes en curso</span>
                    </div>
                </div>

                <div class="card expense-card">
                    <span class="card-stat-label">Gastos Mensuales</span>
                    <div class="card-stat-value" id="dashboard-expense">
                        ${symbol}${expense.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                    </div>
                    <div class="card-stat-trend trend-down">
                        <i data-lucide="arrow-down-left" style="width: 14px; height: 14px;"></i>
                        <span>Mes en curso</span>
                    </div>
                </div>
            </section>

            <!-- Grid de Contenido Principal -->
            <div class="dashboard-grid">
                <!-- Registro de Movimientos -->
                <div class="card">
                    <div class="card-header">
                        <h2 class="card-title">
                            <i data-lucide="plus-circle" style="color: var(--primary);"></i>
                            Registrar Movimiento
                        </h2>
                    </div>
                    <form id="add-transaction-form">
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
                            <div class="form-group">
                                <label for="tx-concept">Concepto *</label>
                                <input type="text" id="tx-concept" placeholder="Ej. Supermercado, Nómina" required>
                            </div>
                            <div class="form-group">
                                <label for="tx-amount">Monto (${symbol}) *</label>
                                <input type="number" id="tx-amount" step="0.01" min="0.01" placeholder="0.00" required>
                            </div>
                        </div>

                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
                            <div class="form-group">
                                <label for="tx-type">Tipo de Operación *</label>
                                <select id="tx-type" required>
                                    <option value="expense">Gasto (-)</option>
                                    <option value="income">Ingreso (+)</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label for="tx-category">Categoría *</label>
                                <select id="tx-category" required>
                                    <option value="comida">Comida & Cafés</option>
                                    <option value="vivienda">Vivienda / Renta</option>
                                    <option value="transporte">Transporte / Gasolina</option>
                                    <option value="entretenimiento">Entretenimiento & Ocio</option>
                                    <option value="servicios">Servicios básicos</option>
                                    <option value="salario">Salario / Nómina</option>
                                    <option value="otros">Otros</option>
                                </select>
                            </div>
                        </div>

                        <div style="display: grid; grid-template-columns: 1fr; gap: 16px;">
                            <div class="form-group">
                                <label for="tx-date">Fecha</label>
                                <input type="date" id="tx-date">
                            </div>
                            <div class="form-group">
                                <label for="tx-note">Nota Opcional</label>
                                <input type="text" id="tx-note" placeholder="Detalles adicionales...">
                            </div>
                        </div>

                        <button type="submit" class="btn btn-primary btn-full" style="margin-top: 10px;">
                            <i data-lucide="save"></i>
                            Guardar Registro
                        </button>
                    </form>
                </div>

                <!-- Últimos Movimientos -->
                <div class="card">
                    <div class="card-header">
                        <h2 class="card-title">
                            <i data-lucide="history" style="color: var(--info);"></i>
                            Últimos Movimientos
                        </h2>
                        <a href="#transactions" class="btn btn-secondary btn-small" id="view-all-txs-btn">Ver todos</a>
                    </div>
                    <div class="table-responsive">
                        <table class="transactions-table">
                            <thead>
                                <tr>
                                    <th>Concepto</th>
                                    <th>Categoría</th>
                                    <th>Fecha</th>
                                    <th>Monto</th>
                                    <th></th>
                                </tr>
                            </thead>
                            <tbody>
                                ${txRowsHtml}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        `;
    },

    mount() {
        // Inicializar iconos de Lucide cargados
        if (window.lucide) {
            window.lucide.createIcons();
        }

        // Configurar fecha por defecto (hoy)
        const dateInput = document.getElementById('tx-date');
        if (dateInput) {
            dateInput.value = new Date().toISOString().split('T')[0];
        }

        // Manejador del Formulario de Registro
        const form = document.getElementById('add-transaction-form');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                const concept = document.getElementById('tx-concept').value.trim();
                const amount = parseFloat(document.getElementById('tx-amount').value);
                const type = document.getElementById('tx-type').value;
                const category = document.getElementById('tx-category').value;
                const date = document.getElementById('tx-date').value;
                const note = document.getElementById('tx-note').value.trim();

                store.addTransaction(concept, amount, type, category, date, note);
                
                // Recargar la vista actual (se maneja mediante la suscripción del router, pero podemos dispararla)
                window.dispatchEvent(new CustomEvent('finance-state-changed'));
            });
        }

        // Cambiar categoría automáticamente según el tipo de operación
        const typeSelect = document.getElementById('tx-type');
        const categorySelect = document.getElementById('tx-category');
        if (typeSelect && categorySelect) {
            typeSelect.addEventListener('change', () => {
                if (typeSelect.value === 'income') {
                    categorySelect.value = 'salario';
                } else {
                    categorySelect.value = 'comida';
                }
            });
        }

        // Manejadores para eliminar transacciones individuales
        document.querySelectorAll('.delete-tx-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = btn.getAttribute('data-id');
                if (id) {
                    store.deleteTransaction(id);
                    window.dispatchEvent(new CustomEvent('finance-state-changed'));
                }
            });
        });

        // Enlace rápido al Asesor IA
        const aiBannerBtn = document.getElementById('go-to-ai-btn');
        if (aiBannerBtn) {
            aiBannerBtn.addEventListener('click', () => {
                window.location.hash = '#ai-advisor';
            });
        }
        
        // Enlace rápido a todos los movimientos
        const viewAllBtn = document.getElementById('view-all-txs-btn');
        if (viewAllBtn) {
            viewAllBtn.addEventListener('click', (e) => {
                e.preventDefault();
                window.location.hash = '#transactions';
            });
        }
    }
};

export default DashboardView;

