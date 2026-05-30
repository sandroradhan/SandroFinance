import store from '../store.js';

export const AiAdvisorView = {
    // Mantener historial de chat en memoria durante la sesión
    chatHistory: [
        { 
            sender: 'assistant', 
            text: '¡Hola! Soy tu asesor inteligente de **SandroFinance**. Analizo tus transacciones y metas de ahorro para darte la mejor guía financiera. ¿En qué puedo ayudarte hoy?' 
        }
    ],

    render() {
        const insights = this.generateFinancialInsights();
        let insightsHtml = '';

        // Dibujar las tarjetas de insights en el lateral
        insights.forEach(ins => {
            insightsHtml += `
                <div class="card insight-card ${ins.type}">
                    <div class="insight-header">
                        <i data-lucide="${ins.icon}" style="width: 16px; height: 16px;"></i>
                        <span>${ins.title}</span>
                    </div>
                    <p class="insight-desc">${ins.desc}</p>
                </div>
            `;
        });

        if (insights.length === 0) {
            insightsHtml = `
                <div class="card" style="text-align: center; color: var(--text-secondary); padding: 24px;">
                    Registra más transacciones para que pueda generar insights automáticos sobre tus finanzas.
                </div>
            `;
        }

        // Generar burbujas de chat
        let messagesHtml = '';
        const activeProfile = store.getCurrentProfile();
        const profileInitials = activeProfile.name.slice(0, 2).toUpperCase();

        this.chatHistory.forEach(msg => {
            const isAss = msg.sender === 'assistant';
            const avatarText = isAss ? '<i data-lucide="sparkles" style="width: 18px; height: 18px;"></i>' : profileInitials;
            
            messagesHtml += `
                <div class="chat-message ${msg.sender}">
                    <div class="chat-message-avatar">
                        ${avatarText}
                    </div>
                    <div class="chat-message-bubble">
                        ${this.formatMarkdown(msg.text)}
                    </div>
                </div>
            `;
        });

        return `
            <div class="ai-layout">
                <!-- Zona del Chat Interactivo -->
                <div class="card chat-container">
                    <div class="card-header" style="padding-bottom: 12px; border-bottom: 1px solid rgba(255,255,255,0.05); margin-bottom: 16px;">
                        <h2 class="card-title">
                            <i data-lucide="bot" style="color: var(--primary);"></i>
                            Conversación Financiera
                        </h2>
                        <span style="font-size: 0.75rem; color: var(--success); display: flex; align-items: center; gap: 4px;">
                            <span class="dot-indicator" style="width: 6px; height: 6px; background-color: var(--success);"></span>
                            Asesor en línea (Local IA)
                        </span>
                    </div>

                    <!-- Mensajes del Chat -->
                    <div class="chat-messages" id="chat-messages-target">
                        ${messagesHtml}
                    </div>

                    <!-- Sugerencias Rápidas -->
                    <div class="chat-suggestions">
                        <button class="suggestion-btn" data-query="¿Cómo va mi balance general este mes?">¿Cómo va mi balance?</button>
                        <button class="suggestion-btn" data-query="¿Cuánto he gastado en Comida este mes?">¿Cuánto gasté en comida?</button>
                        <button class="suggestion-btn" data-query="Dame 3 consejos de ahorro">Dame 3 consejos de ahorro</button>
                        <button class="suggestion-btn" data-query="¿Puedo comprar un gusto de $100?">¿Puedo comprar un gusto de $100?</button>
                    </div>

                    <!-- Input de Texto -->
                    <form id="chat-input-form" class="chat-input-container">
                        <input type="text" id="chat-user-input" placeholder="Pregúntame sobre tus gastos, ahorros o presupuestos..." required autocomplete="off">
                        <button type="submit" class="btn btn-primary" title="Enviar pregunta">
                            <i data-lucide="send" style="width: 18px; height: 18px;"></i>
                        </button>
                    </form>
                </div>

                <!-- Panel Lateral de Insights Rápidos -->
                <div class="insights-container">
                    <h3 style="font-family: var(--font-title); font-size: 1.1rem; font-weight: 600; margin-bottom: 4px;">Insights del Perfil</h3>
                    <p style="font-size: 0.75rem; color: var(--text-secondary); margin-bottom: 8px;">Análisis en tiempo real de tus hábitos</p>
                    ${insightsHtml}
                </div>
            </div>
        `;
    },

    mount() {
        if (window.lucide) {
            window.lucide.createIcons();
        }

        // Auto Scroll del Chat al fondo
        this.scrollToBottom();

        // Enlazar los botones de sugerencias rápidas
        document.querySelectorAll('.suggestion-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const query = btn.getAttribute('data-query');
                if (query) {
                    this.handleUserMessage(query);
                }
            });
        });

        // Manejador del Input Form
        const form = document.getElementById('chat-input-form');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                const inputEl = document.getElementById('chat-user-input');
                const query = inputEl.value.trim();
                if (query) {
                    inputEl.value = '';
                    this.handleUserMessage(query);
                }
            });
        }
    },

    scrollToBottom() {
        const chatMessages = document.getElementById('chat-messages-target');
        if (chatMessages) {
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }
    },

    // PROCESAMIENTO DE PREGUNTAS DEL USUARIO
    handleUserMessage(text) {
        // 1. Agregar mensaje del usuario al historial
        this.chatHistory.push({ sender: 'user', text });
        this.reRenderChatOnly();

        // 2. Mostrar indicador de escritura (simulado)
        const messagesTarget = document.getElementById('chat-messages-target');
        const typingIndicator = document.createElement('div');
        typingIndicator.className = 'chat-message assistant temp-typing';
        typingIndicator.innerHTML = `
            <div class="chat-message-avatar">
                <i data-lucide="sparkles" style="width: 18px; height: 18px;"></i>
            </div>
            <div class="chat-message-bubble" style="display: flex; align-items: center; gap: 4px;">
                <span class="dot" style="width: 6px; height: 6px; background-color: var(--text-secondary); border-radius: 50%; animation: pulse 1s infinite 0.1s;"></span>
                <span class="dot" style="width: 6px; height: 6px; background-color: var(--text-secondary); border-radius: 50%; animation: pulse 1s infinite 0.2s;"></span>
                <span class="dot" style="width: 6px; height: 6px; background-color: var(--text-secondary); border-radius: 50%; animation: pulse 1s infinite 0.3s;"></span>
            </div>
        `;
        if (messagesTarget) {
            messagesTarget.appendChild(typingIndicator);
            this.scrollToBottom();
            if (window.lucide) window.lucide.createIcons();
        }

        // 3. Generar la respuesta inteligente tras 1 segundo
        setTimeout(() => {
            // Remover indicador
            const temp = document.querySelector('.temp-typing');
            if (temp) temp.remove();

            const answer = this.generateSmartAnswer(text);
            this.chatHistory.push({ sender: 'assistant', text: answer });
            this.reRenderChatOnly();
        }, 1000);
    },

    reRenderChatOnly() {
        // En lugar de re-renderizar toda la página (que perdería el foco del chat),
        // re-renderizamos únicamente las burbujas de diálogo
        const target = document.getElementById('chat-messages-target');
        if (!target) return;

        const activeProfile = store.getCurrentProfile();
        const profileInitials = activeProfile.name.slice(0, 2).toUpperCase();
        
        let messagesHtml = '';
        this.chatHistory.forEach(msg => {
            const isAss = msg.sender === 'assistant';
            const avatarText = isAss ? '<i data-lucide="sparkles" style="width: 18px; height: 18px;"></i>' : profileInitials;
            
            messagesHtml += `
                <div class="chat-message ${msg.sender}">
                    <div class="chat-message-avatar">
                        ${avatarText}
                    </div>
                    <div class="chat-message-bubble">
                        ${this.formatMarkdown(msg.text)}
                    </div>
                </div>
            `;
        });

        target.innerHTML = messagesHtml;
        if (window.lucide) window.lucide.createIcons();
        this.scrollToBottom();
    },

    // MOTOR DE RESPUESTAS FINANCIERAS (IA LOCAL)
    generateSmartAnswer(query) {
        const lower = query.toLowerCase();
        const pref = store.getPreferences();
        const symbol = pref.currency;
        const balance = store.calculateBalance();
        const income = store.calculateTotalIncome();
        const expense = store.calculateTotalExpenses();
        const txs = store.getTransactions();
        const savings = store.getSavings();

        // 1. Preguntas sobre Balance/Saldo
        if (lower.includes('balance') || lower.includes('saldo') || lower.includes('dinero tengo') || lower.includes('cuanto tengo')) {
            if (balance >= 0) {
                return `Tu balance general actual en tu perfil es de **${symbol}${balance.toLocaleString('es-ES', { minimumFractionDigits: 2 })}**.\n\nEste mes has ingresado un total de **${symbol}${income.toLocaleString('es-ES', { minimumFractionDigits: 2 })}** y gastado **${symbol}${expense.toLocaleString('es-ES', { minimumFractionDigits: 2 })}**. Tu saldo disponible libre de deudas es positivo.`;
            } else {
                return `🚨 Actualmente tienes un balance negativo de **${symbol}${balance.toLocaleString('es-ES', { minimumFractionDigits: 2 })}**.\n\nTe recomiendo registrar ingresos adicionales o recortar inmediatamente gastos no esenciales en tu bitácora para volver a terreno positivo.`;
            }
        }

        // 2. Preguntas sobre gastos específicos o totales
        if (lower.includes('gastado') || lower.includes('gasto') || lower.includes('comida') || lower.includes('renta') || lower.includes('vivienda') || lower.includes('transporte') || lower.includes('entretenimiento')) {
            // Detectar si pregunta por una categoría
            let category = null;
            if (lower.includes('comida')) category = 'comida';
            else if (lower.includes('vivienda') || lower.includes('renta') || lower.includes('alquiler')) category = 'vivienda';
            else if (lower.includes('transporte') || lower.includes('gasolina') || lower.includes('uber')) category = 'transporte';
            else if (lower.includes('entretenimiento') || lower.includes('cine') || lower.includes('netflix') || lower.includes('ocio')) category = 'entretenimiento';
            else if (lower.includes('servicios') || lower.includes('luz') || lower.includes('internet') || lower.includes('agua')) category = 'servicios';

            if (category) {
                const totalCat = txs
                    .filter(t => t.type === 'expense' && t.category === category)
                    .reduce((sum, t) => sum + t.amount, 0);

                if (totalCat > 0) {
                    const percent = income > 0 ? Math.round((totalCat / income) * 100) : 0;
                    return `En la categoría **${category.toUpperCase()}** has gastado un total de **${symbol}${totalCat.toLocaleString('es-ES', { minimumFractionDigits: 2 })}** en el perfil actual.\n\nEsto representa aproximadamente el **${percent}%** de tus ingresos mensuales del mes corriente. ¿Te gustaría algún consejo para optimizar este rubro?`;
                } else {
                    return `No tengo registros de gastos en la categoría **${category.toUpperCase()}** para el perfil activo durante este período.`;
                }
            } else {
                return `Tus gastos totales del mes suman **${symbol}${expense.toLocaleString('es-ES', { minimumFractionDigits: 2 })}**.\n\nTus tres mayores gastos registrados son:\n` + 
                    txs.filter(t => t.type === 'expense')
                       .slice(0, 3)
                       .map(t => `- **${t.concept}**: ${symbol}${t.amount} (${t.category})`)
                       .join('\n');
            }
        }

        // 3. Consejos de Ahorro
        if (lower.includes('consejo') || lower.includes('consejos') || lower.includes('ahorrar') || lower.includes('tip')) {
            // Analizar hábitos para dar consejos dinámicos
            const foodExpense = txs.filter(t => t.type === 'expense' && t.category === 'comida').reduce((sum, t) => sum + t.amount, 0);
            const entExpense = txs.filter(t => t.type === 'expense' && t.category === 'entretenimiento').reduce((sum, t) => sum + t.amount, 0);

            let advice = `Aquí tienes 3 consejos financieros adaptados a tus datos actuales:\n\n`;
            
            if (foodExpense > 200) {
                advice += `1. **Optimiza salidas a restaurantes:** Has gastado ${symbol}${foodExpense} en comida. Cocinar en casa solo 2 días más a la semana puede ahorrarte un 15% en este rubro.\n`;
            } else {
                advice += `1. **Planifica tus compras semanales:** Comprar con lista en supermercados evita las compras impulsivas que elevan tu presupuesto.\n`;
            }

            if (entExpense > 50) {
                advice += `2. **Revisa suscripciones digitales:** Veo que tienes gastos en entretenimiento. Audita qué plataformas de streaming no has usado en los últimos 30 días y cancélalas.\n`;
            } else {
                advice += `2. **Establece la regla del 50/30/20:** Destina 50% de ingresos a necesidades básicas, 30% a deseos, y guarda un 20% automáticamente al cobrar tu nómina.\n`;
            }

            if (savings.length > 0) {
                advice += `3. **Automatiza tus Cajas de Ahorro:** Tienes metas creadas. Traspasar $10 o $20 inmediatamente al recibir tu nómina crea constancia sin esfuerzo.`;
            } else {
                advice += `3. **Crea un Fondo de Emergencia:** No tienes cajas de ahorro activas. Te aconsejo crear una meta en la sección **Cajas de Ahorro** y acumular el equivalente a 3 meses de gastos esenciales.`;
            }

            return advice;
        }

        // 4. Preguntas sobre compras ("¿Puedo comprar un gusto de $100?")
        if (lower.includes('comprar') || lower.includes('gastar') || lower.includes('gasto de') || lower.includes('gusto de')) {
            // Intentar extraer el número/monto de la pregunta
            const numbers = lower.match(/\d+/g);
            if (numbers && numbers.length > 0) {
                const amountToSpend = parseFloat(numbers[0]);
                
                if (amountToSpend > balance) {
                    return `❌ **No te recomiendo realizar esa compra.** El costo es de **${symbol}${amountToSpend}** y tu balance general total es de **${symbol}${balance}**. Realizar este gasto te dejaría sobregirado.`;
                }

                const safetyReserve = balance - amountToSpend;
                if (safetyReserve < 300) {
                    return `⚠️ **Procedería con extrema precaución.** Si compras esto por **${symbol}${amountToSpend}**, tu balance se reducirá a **${symbol}${safetyReserve.toFixed(2)}**. Estarías muy expuesto a cualquier imprevisto financiero inmediato.`;
                }

                return `✅ **Tienes luz verde para realizar la compra.** Un gasto de **${symbol}${amountToSpend}** es viable con tu balance de **${symbol}${balance}** (te quedarían **${symbol}${safetyReserve.toFixed(2)}** libres). ¡Disfruta tu compra de forma responsable!`;
            }
        }

        // 5. Preguntas sobre ahorros acumulados
        if (lower.includes('ahorro') || lower.includes('cajas') || lower.includes('ahorrado') || lower.includes('meta')) {
            if (savings.length > 0) {
                const totalSaved = savings.reduce((sum, s) => sum + s.balance, 0);
                let msg = `Tienes un total ahorrado de **${symbol}${totalSaved.toLocaleString('es-ES', { minimumFractionDigits: 2 })}** repartido en **${savings.length}** cajas de ahorro:\n\n`;
                savings.forEach(s => {
                    const pct = Math.min(Math.round((s.balance/s.goal)*100), 100);
                    msg += `- **${s.name}**: ${symbol}${s.balance} ahorrado de una meta de ${symbol}${s.goal} (${pct}% completado).\n`;
                });
                return msg;
            } else {
                return `Actualmente no has creado ninguna caja de ahorro en este perfil. Te sugiero ir a la pestaña **Cajas de Ahorro** para definir tu primer objetivo financiero.`;
            }
        }

        // 6. Respuesta por defecto
        return `Interesante pregunta. Como tu asesor de **SandroFinance**, evalúo tus ingresos de **${symbol}${income}** y gastos de **${symbol}${expense}** de este mes.\n\nPara darte una respuesta detallada, prueba preguntándome:\n` +
               `- *"¿Cuánto dinero tengo en mi balance?"*\n` +
               `- *"¿Cuánto gasté en comida este mes?"*\n` +
               `- *"¿Puedo hacer un gasto de $150?"*\n` +
               `- *"Dame consejos para ahorrar dinero"*`;
    },

    // FORMATO MARKDOWN SIMPLE A HTML
    formatMarkdown(text) {
        // Reemplazar negritas **texto**
        let formatted = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        // Reemplazar guiones de lista
        formatted = formatted.replace(/^\- (.*?)$/gm, '<li>$1</li>');
        // Agrupar <li> en <ul>
        if (formatted.includes('<li>')) {
            formatted = formatted.replace(/(<li>.*?<\/li>)+/s, '<ul>$&</ul>');
        }
        // Reemplazar saltos de línea por <p> o <br>
        formatted = formatted.split('\n\n').map(p => `<p>${p.replace(/\n/g, '<br>')}</p>`).join('');
        return formatted;
    },

    // GENERAR INSIGHTS FINANCIEROS (IA ANALIZADOR)
    generateFinancialInsights() {
        const txs = store.getTransactions();
        const savings = store.getSavings();
        const income = store.calculateTotalIncome();
        const expense = store.calculateTotalExpenses();
        const balance = store.calculateBalance();

        const insights = [];

        if (txs.length === 0) return [];

        // 1. Insight sobre el balance general
        if (balance < 0) {
            insights.push({
                type: 'alert',
                icon: 'alert-triangle',
                title: 'Balance Negativo',
                desc: 'Tus registros acumulados están en negativo. Reduce tus salidas de dinero temporalmente.'
            });
        }

        // 2. Insight sobre Tasa de Ahorro
        const savingsRate = income > 0 ? Math.round(((income - expense) / income) * 100) : 0;
        if (income > 0) {
            if (savingsRate >= 20) {
                insights.push({
                    type: 'success',
                    icon: 'check-circle-2',
                    title: 'Ahorro Saludable',
                    desc: `Estás ahorrando el ${savingsRate}% de tus ingresos mensuales, superando la meta estándar del 20%.`
                });
            } else if (savingsRate > 0) {
                insights.push({
                    type: 'tip',
                    icon: 'trending-up',
                    title: 'Margen de Mejora',
                    desc: `Tu tasa de ahorro es del ${savingsRate}%. Intenta recortar $50 en gastos superfluos para llegar al 20%.`
                });
            } else {
                insights.push({
                    type: 'alert',
                    icon: 'alert-circle',
                    title: 'Sin Ahorro Mensual',
                    desc: 'Tus gastos mensuales están superando tus ingresos. Es crucial auditar tus egresos fijos.'
                });
            }
        }

        // 3. Insight de categoría con mayor gasto
        const categoriesData = {};
        txs.filter(t => t.type === 'expense').forEach(t => {
            categoriesData[t.category] = (categoriesData[t.category] || 0) + t.amount;
        });

        let highestCat = '';
        let highestAmount = 0;
        Object.keys(categoriesData).forEach(cat => {
            if (categoriesData[cat] > highestAmount) {
                highestAmount = categoriesData[cat];
                highestCat = cat;
            }
        });

        if (highestAmount > 0) {
            insights.push({
                type: 'tip',
                icon: 'bar-chart-3',
                title: `Mayor Gasto: ${highestCat.charAt(0).toUpperCase() + highestCat.slice(1)}`,
                desc: `Has destinado ${store.getPreferences().currency}${highestAmount.toFixed(0)} a este rubro, siendo tu mayor canal de egreso.`
            });
        }

        // 4. Insight sobre Metas de Ahorro
        const activeSavings = savings.filter(s => s.balance > 0);
        if (activeSavings.length > 0) {
            const completed = savings.find(s => s.balance >= s.goal);
            if (completed) {
                insights.push({
                    type: 'success',
                    icon: 'award',
                    title: '¡Meta Cumplida!',
                    desc: `Has alcanzado el 100% en tu caja "${completed.name}". ¡Buen trabajo!`
                });
            } else {
                const closest = [...savings].sort((a,b) => (b.balance/b.goal) - (a.balance/a.goal))[0];
                const pct = Math.round((closest.balance/closest.goal)*100);
                insights.push({
                    type: 'tip',
                    icon: 'target',
                    title: 'Cerca del Objetivo',
                    desc: `Tu caja "${closest.name}" está al ${pct}% de completarse. ¡Ya falta poco!`
                });
            }
        }

        return insights;
    }
};
export default AiAdvisorView;
