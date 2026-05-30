import store from '../store.js';

export const TransactionsView = {
    // Mantener estado local de filtros en memoria durante la sesión de la vista
    filters: {
        search: '',
        type: 'all',
        category: 'all'
    },

    render() {
        const pref = store.getPreferences();
        const symbol = pref.currency;
        const allTxs = store.getTransactions();

        // Filtrar transacciones en base al estado de filtros
        const filteredTxs = allTxs.filter(t => {
            const matchesSearch = t.concept.toLowerCase().includes(this.filters.search.toLowerCase()) || 
                                  t.note.toLowerCase().includes(this.filters.search.toLowerCase());
            
            const matchesType = this.filters.type === 'all' || t.type === this.filters.type;
            
            const matchesCategory = this.filters.category === 'all' || t.category === this.filters.category;
            
            return matchesSearch && matchesType && matchesCategory;
        });

        // Generar filas de la tabla
        let rowsHtml = '';
        if (filteredTxs.length === 0) {
            rowsHtml = `
                <tr>
                    <td colspan="6" style="text-align: center; color: var(--text-secondary); padding: 40px;">
                        No se encontraron movimientos con los filtros aplicados.
                    </td>
                </tr>
            `;
        } else {
            filteredTxs.forEach(t => {
                const isIncome = t.type === 'income';
                const sign = isIncome ? '+' : '-';
                const amountClass = isIncome ? 'amount-income' : 'amount-expense';
                
                // Formatear fecha
                const dateObj = new Date(t.date + 'T00:00:00'); // Evitar desajustes de zona horaria local
                const dateFormatted = dateObj.toLocaleDateString('es-ES', { 
                    day: '2-digit', 
                    month: 'long', 
                    year: 'numeric' 
                });

                rowsHtml += `
                    <tr class="tx-row" id="row-${t.id}">
                        <td style="font-weight: 600; padding-right: 0;">
                            <div>${t.concept}</div>
                            ${t.note ? `<div style="font-size: 0.75rem; color: var(--text-secondary); font-weight: 400; margin-top: 2px;">${t.note}</div>` : ''}
                        </td>
                        <td><span class="category-badge category-${t.category}">${t.category}</span></td>
                        <td>${dateFormatted}</td>
                        <td class="${amountClass}" style="font-family: var(--font-title); font-size: 1rem;">
                            ${sign}${symbol}${t.amount.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                        </td>
                        <td style="text-align: right;">
                            <button class="btn-icon delete-tx-page-btn" data-id="${t.id}" title="Eliminar de la bitácora">
                                <i data-lucide="trash-2" style="width: 18px; height: 18px;"></i>
                            </button>
                        </td>
                    </tr>
                `;
            });
        }

        return `
            <div class="card">
                <!-- Toolbar superior de Filtros y Búsqueda -->
                <div class="toolbar">
                    <div class="search-container">
                        <i data-lucide="search"></i>
                        <input type="text" id="tx-search-input" placeholder="Buscar por concepto o notas..." value="${this.filters.search}">
                    </div>
                    
                    <div class="filters-container">
                        <div class="form-group" style="margin-bottom: 0;">
                            <select id="tx-filter-type" style="padding: 8px 14px; border-radius: var(--radius-full);">
                                <option value="all" ${this.filters.type === 'all' ? 'selected' : ''}>Todos los Tipos</option>
                                <option value="income" ${this.filters.type === 'income' ? 'selected' : ''}>Ingresos</option>
                                <option value="expense" ${this.filters.type === 'expense' ? 'selected' : ''}>Gastos</option>
                            </select>
                        </div>
                        
                        <div class="form-group" style="margin-bottom: 0;">
                            <select id="tx-filter-category" style="padding: 8px 14px; border-radius: var(--radius-full);">
                                <option value="all" ${this.filters.category === 'all' ? 'selected' : ''}>Todas las Categorías</option>
                                <option value="comida" ${this.filters.category === 'comida' ? 'selected' : ''}>Comida & Cafés</option>
                                <option value="vivienda" ${this.filters.category === 'vivienda' ? 'selected' : ''}>Vivienda / Renta</option>
                                <option value="transporte" ${this.filters.category === 'transporte' ? 'selected' : ''}>Transporte</option>
                                <option value="entretenimiento" ${this.filters.category === 'entretenimiento' ? 'selected' : ''}>Entretenimiento</option>
                                <option value="servicios" ${this.filters.category === 'servicios' ? 'selected' : ''}>Servicios básicos</option>
                                <option value="salario" ${this.filters.category === 'salario' ? 'selected' : ''}>Salario / Nómina</option>
                                <option value="otros" ${this.filters.category === 'otros' ? 'selected' : ''}>Otros</option>
                                <option value="ahorro" ${this.filters.category === 'ahorro' ? 'selected' : ''}>Ahorros (Traslados)</option>
                            </select>
                        </div>
                    </div>
                </div>

                <!-- Info de Filtrado -->
                <div style="font-size: 0.8rem; color: var(--text-secondary); margin-bottom: 16px; display: flex; justify-content: space-between;">
                    <span>Mostrando <strong>${filteredTxs.length}</strong> de <strong>${allTxs.length}</strong> movimientos registrados</span>
                    ${this.filters.search || this.filters.type !== 'all' || this.filters.category !== 'all' ? 
                        `<span style="color: var(--primary); cursor: pointer; text-decoration: underline;" id="clear-filters-btn">Limpiar filtros</span>` : ''
                    }
                </div>

                <!-- Tabla de Transacciones -->
                <div class="table-responsive">
                    <table class="transactions-table">
                        <thead>
                            <tr>
                                <th>Concepto</th>
                                <th>Categoría</th>
                                <th>Fecha de Operación</th>
                                <th>Monto</th>
                                <th></th>
                            </tr>
                        </thead>
                        <tbody id="transactions-table-body">
                            ${rowsHtml}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    },

    mount() {
        if (window.lucide) {
            window.lucide.createIcons();
        }

        // Binds e Interacciones
        const searchInput = document.getElementById('tx-search-input');
        const typeSelect = document.getElementById('tx-filter-type');
        const categorySelect = document.getElementById('tx-filter-category');
        const clearBtn = document.getElementById('clear-filters-btn');

        const reRender = () => {
            // Disparar evento para re-renderizar
            window.dispatchEvent(new CustomEvent('finance-state-changed'));
        };

        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.filters.search = e.target.value;
                reRender();
                // Devolver el foco al final del input para escribir fluidamente
                const inp = document.getElementById('tx-search-input');
                if (inp) {
                    inp.focus();
                    inp.setSelectionRange(inp.value.length, inp.value.length);
                }
            });
        }

        if (typeSelect) {
            typeSelect.addEventListener('change', (e) => {
                this.filters.type = e.target.value;
                reRender();
            });
        }

        if (categorySelect) {
            categorySelect.addEventListener('change', (e) => {
                this.filters.category = e.target.value;
                reRender();
            });
        }

        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                this.filters.search = '';
                this.filters.type = 'all';
                this.filters.category = 'all';
                reRender();
            });
        }

        // Eliminar Transacción
        document.querySelectorAll('.delete-tx-page-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = btn.getAttribute('data-id');
                if (id) {
                    // Animación suave de salida antes de borrar del store
                    const row = document.getElementById(`row-${id}`);
                    if (row) {
                        row.style.transition = 'opacity 0.2s, transform 0.2s';
                        row.style.opacity = '0';
                        row.style.transform = 'translateX(-20px)';
                        
                        setTimeout(() => {
                            store.deleteTransaction(id);
                            reRender();
                        }, 200);
                    } else {
                        store.deleteTransaction(id);
                        reRender();
                    }
                }
            });
        });
    }
};
export default TransactionsView;
