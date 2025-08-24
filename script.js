/**
 * Sistema de Contagem Cíclica de Estoque - VERSÃO CORRIGIDA
 * Compara planilhas e gera contagem otimizada
 * CORREÇÕES: Validação de SKU mais precisa e separação de erros aprimorada
 */

class InventorySystem {
    constructor() {
        this.previousData = null;
        this.currentData = null;
        this.savedBaseData = null; // Simula armazenamento local
        this.debugMode = false;
        
        this.initializeElements();
        this.attachEventListeners();
        this.loadSavedData();
    }

    initializeElements() {
        // File inputs
        this.previousFileInput = document.getElementById('previousFile');
        this.currentFileInput = document.getElementById('currentFile');
        this.changePreviousFileInput = document.getElementById('changePreviousFile');
        
        // Status elements
        this.previousFileStatus = document.getElementById('previousFileStatus');
        this.currentFileStatus = document.getElementById('currentFileStatus');
        
        // UI sections
        this.noPreviousFileSection = document.getElementById('noPreviousFile');
        this.hasPreviousFileSection = document.getElementById('hasPreviousFile');
        this.changePreviousSection = document.getElementById('changePreviousSection');
        
        // Buttons
        this.processBtn = document.getElementById('processBtn');
        this.changePreviousBtn = document.getElementById('changePreviousBtn');
        this.clearPreviousBtn = document.getElementById('clearPreviousBtn');
        this.cancelChangeBtn = document.getElementById('cancelChangeBtn');
        this.toggleDebugBtn = document.getElementById('toggleDebug');
        
        // Results
        this.loading = document.getElementById('loading');
        this.results = document.getElementById('results');
        this.stats = document.getElementById('stats');
        this.debugSection = document.getElementById('debugSection');
        this.debugInfo = document.getElementById('debugInfo');
        
        // Info displays
        this.savedFileName = document.getElementById('savedFileName');
        this.savedFileInfo = document.getElementById('savedFileInfo');
        this.generatedFileName = document.getElementById('generatedFileName');
    }

    attachEventListeners() {
        // File inputs
        this.previousFileInput.addEventListener('change', (e) => this.handlePreviousFile(e));
        this.currentFileInput.addEventListener('change', (e) => this.handleCurrentFile(e));
        this.changePreviousFileInput.addEventListener('change', (e) => this.handleChangePreviousFile(e));
        
        // Buttons
        this.processBtn.addEventListener('click', () => this.processFiles());
        this.changePreviousBtn.addEventListener('click', () => this.showChangePreviousSection());
        this.clearPreviousBtn.addEventListener('click', () => this.clearSavedData());
        this.cancelChangeBtn.addEventListener('click', () => this.hideChangePreviousSection());
        this.toggleDebugBtn.addEventListener('click', () => this.toggleDebug());
    }

    // Simulação de armazenamento local (LocalStorage seria usado em produção)
    saveToLocal(key, data) {
        if (key === 'inventory_base_data') {
            this.savedBaseData = JSON.parse(JSON.stringify(data));
            this.log('Dados salvos na base local', 'info');
        }
    }

    loadFromLocal(key) {
        if (key === 'inventory_base_data') {
            return this.savedBaseData;
        }
        return null;
    }

    removeFromLocal(key) {
        if (key === 'inventory_base_data') {
            this.savedBaseData = null;
            this.log('Base de dados limpa', 'info');
        }
    }

    loadSavedData() {
        const savedData = this.loadFromLocal('inventory_base_data');
        if (savedData && savedData.data) {
            this.previousData = savedData.data;
            this.updatePreviousFileUI(savedData.metadata);
        } else {
            this.showNoPreviousFileSection();
        }
    }

    updatePreviousFileUI(metadata) {
        this.noPreviousFileSection.style.display = 'none';
        this.hasPreviousFileSection.style.display = 'block';
        
        if (metadata) {
            this.savedFileName.textContent = `Base salva: ${metadata.date}`;
            this.savedFileInfo.textContent = `${metadata.totalRows} produtos | Última atualização: ${metadata.time}`;
        }
        
        this.updateProcessButton();
    }

    showNoPreviousFileSection() {
        this.noPreviousFileSection.style.display = 'block';
        this.hasPreviousFileSection.style.display = 'none';
    }

    showChangePreviousSection() {
        this.changePreviousSection.style.display = 'block';
        this.changePreviousBtn.style.display = 'none';
        this.clearPreviousBtn.style.display = 'none';
    }

    hideChangePreviousSection() {
        this.changePreviousSection.style.display = 'none';
        this.changePreviousBtn.style.display = 'inline-block';
        this.clearPreviousBtn.style.display = 'inline-block';
        this.changePreviousFileInput.value = '';
    }

    clearSavedData() {
        this.removeFromLocal('inventory_base_data');
        this.previousData = null;
        this.showNoPreviousFileSection();
        this.hideFileStatus(this.previousFileStatus);
        this.updateProcessButton();
    }

    /**
     * VALIDAÇÃO DE SKU CORRIGIDA - Mais precisa e rigorosa
     */
    validateSKU(sku) {
        // Log detalhado para debug
        this.log(`🔍 Validando SKU: "${sku}" (tipo: ${typeof sku})`, 'debug');
        
        // Verificar se SKU existe e não é vazio
        if (!sku || sku === '' || sku === null || sku === undefined) {
            this.log(`❌ SKU vazio ou nulo: "${sku}"`, 'debug');
            return { valid: false, error: 'SKU vazio ou nulo' };
        }
        
        // Converter para string e normalizar (trim + lowercase)
        const skuString = String(sku).trim();
        const normalizedSKU = skuString.toLowerCase();
        
        this.log(`🔍 SKU normalizado: "${normalizedSKU}" (original: "${skuString}")`, 'debug');
        
        // Verificar se o SKU é exatamente "unidade" (case-insensitive)
        if (normalizedSKU === 'unidade') {
            this.log(`🚨 ERRO DE CADASTRO detectado: SKU="${skuString}" é "Unidade"`, 'warning');
            return { valid: false, error: 'ERRO DE CADASTRO: SKU não pode ser "Unidade"' };
        }
        
        // Verificar outros casos problemáticos
        const problematicValues = [
            'n/a', 'na', 'n\\a',
            'sem codigo', 'sem código', 'sem sku',
            'undefined', 'null', 'vazio',
            'erro', 'error',
            's/n', 'sn', 's\\n'
        ];
        
        if (problematicValues.includes(normalizedSKU)) {
            this.log(`🚨 SKU problemático detectado: "${skuString}"`, 'warning');
            return { valid: false, error: `ERRO DE CADASTRO: SKU inválido "${skuString}"` };
        }
        
        // Verificar se é apenas espaços em branco
        if (skuString.length === 0) {
            this.log(`❌ SKU apenas espaços: "${sku}"`, 'debug');
            return { valid: false, error: 'SKU contém apenas espaços' };
        }
        
        // SKU válido
        this.log(`✅ SKU válido: "${skuString}"`, 'debug');
        return { valid: true, error: null };
    }

    async handlePreviousFile(event) {
        const file = event.target.files[0];
        if (file) {
            try {
                const data = await this.readExcelFile(file);
                
                // Validar SKUs da planilha anterior
                const skuValidation = this.validateFilesSKUs(data, 'Planilha Anterior');
                if (skuValidation.invalidCount > 0) {
                    this.log(`⚠️ Planilha anterior contém ${skuValidation.invalidCount} SKUs inválidos`, 'warning');
                }
                
                this.previousData = data;
                this.showFileStatus(this.previousFileStatus, 
                    `✅ Planilha anterior carregada: ${data.length} registros`, false);
                this.updateProcessButton();
                
                // Salvar automaticamente como base
                this.saveAsBase(data, file.name);
                this.log(`Planilha anterior carregada: ${file.name}`, 'info');
            } catch (error) {
                this.showFileStatus(this.previousFileStatus, 
                    `❌ Erro ao carregar: ${error.message}`, true);
                this.log(`Erro ao carregar planilha anterior: ${error.message}`, 'error');
            }
        }
    }

    async handleChangePreviousFile(event) {
        const file = event.target.files[0];
        if (file) {
            try {
                const data = await this.readExcelFile(file);
                
                // Validar SKUs da nova planilha anterior
                const skuValidation = this.validateFilesSKUs(data, 'Nova Planilha Anterior');
                if (skuValidation.invalidCount > 0) {
                    this.log(`⚠️ Nova planilha anterior contém ${skuValidation.invalidCount} SKUs inválidos`, 'warning');
                }
                
                this.previousData = data;
                this.showFileStatus(this.previousFileStatus, 
                    `✅ Nova planilha anterior: ${data.length} registros`, false);
                
                // Atualizar base salva
                this.saveAsBase(data, file.name);
                
                // Atualizar UI
                const metadata = {
                    date: new Date().toLocaleDateString('pt-BR'),
                    time: new Date().toLocaleTimeString('pt-BR'),
                    totalRows: data.length,
                    fileName: file.name
                };
                this.updatePreviousFileUI(metadata);
                this.hideChangePreviousSection();
                this.updateProcessButton();
                
                this.log(`Planilha anterior alterada: ${file.name}`, 'info');
            } catch (error) {
                this.showFileStatus(this.previousFileStatus, 
                    `❌ Erro ao carregar: ${error.message}`, true);
                this.log(`Erro ao alterar planilha anterior: ${error.message}`, 'error');
            }
        }
    }

    async handleCurrentFile(event) {
        const file = event.target.files[0];
        if (file) {
            try {
                const data = await this.readExcelFile(file);
                
                // Validar SKUs da planilha atual
                const skuValidation = this.validateFilesSKUs(data, 'Planilha Atual');
                if (skuValidation.invalidCount > 0) {
                    this.log(`⚠️ Planilha atual contém ${skuValidation.invalidCount} SKUs inválidos`, 'warning');
                }
                
                this.currentData = data;
                this.showFileStatus(this.currentFileStatus, 
                    `✅ Planilha atual carregada: ${data.length} registros`, false);
                this.updateProcessButton();
                this.log(`Planilha atual carregada: ${file.name}`, 'info');
            } catch (error) {
                this.showFileStatus(this.currentFileStatus, 
                    `❌ Erro ao carregar: ${error.message}`, true);
                this.log(`Erro ao carregar planilha atual: ${error.message}`, 'error');
            }
        }
    }

    /**
     * FUNÇÃO CORRIGIDA: Validar SKUs de um arquivo inteiro
     */
    validateFilesSKUs(data, fonte) {
        let invalidCount = 0;
        const invalidItems = [];
        
        this.log(`🔍 Iniciando validação de SKUs para: ${fonte}`, 'info');
        
        data.forEach((item, index) => {
            const sku = this.extractSKU(item);
            const validation = this.validateSKU(sku);
            
            if (!validation.valid) {
                invalidCount++;
                const invalidItem = {
                    index: index + 1,
                    sku: sku,
                    error: validation.error,
                    produto: this.extractProduto(item),
                    local: this.extractLocal(item),
                    fonte: fonte
                };
                
                invalidItems.push(invalidItem);
                
                this.log(`🚨 ${fonte} - Linha ${index + 1}: ${validation.error} | SKU: "${sku}" | Produto: "${this.extractProduto(item)}" | Local: "${this.extractLocal(item)}"`, 'warning');
            }
        });
        
        this.log(`✅ Validação concluída para ${fonte}: ${invalidCount} erros encontrados de ${data.length} itens`, 'info');
        
        return {
            invalidCount,
            invalidItems
        };
    }

    saveAsBase(data, fileName) {
        const metadata = {
            date: new Date().toLocaleDateString('pt-BR'),
            time: new Date().toLocaleTimeString('pt-BR'),
            totalRows: data.length,
            fileName: fileName
        };
        
        this.saveToLocal('inventory_base_data', {
            data: data,
            metadata: metadata
        });
    }

    updateProcessButton() {
        this.processBtn.disabled = !this.currentData;
    }

    showFileStatus(element, message, isError = false) {
        element.style.display = 'block';
        element.textContent = message;
        element.className = `file-status ${isError ? 'error' : 'success'}`;
    }

    hideFileStatus(element) {
        element.style.display = 'none';
    }

    async readExcelFile(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            
            reader.onload = (e) => {
                try {
                    const data = new Uint8Array(e.target.result);
                    const workbook = XLSX.read(data, { type: 'array' });
                    const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
                    const jsonData = XLSX.utils.sheet_to_json(firstSheet, { header: 1 });
                    
                    if (jsonData.length < 2) {
                        throw new Error('Arquivo deve conter pelo menos cabeçalho e uma linha de dados');
                    }
                    
                    // Converter para objetos
                    const headers = jsonData[0];
                    const rows = jsonData.slice(1)
                        .filter(row => row.some(cell => cell !== undefined && cell !== ''))
                        .map(row => {
                            const obj = {};
                            headers.forEach((header, index) => {
                                obj[header] = row[index] || '';
                            });
                            return obj;
                        });
                    
                    resolve(rows);
                } catch (error) {
                    reject(error);
                }
            };
            
            reader.onerror = () => reject(new Error('Erro ao ler o arquivo'));
            reader.readAsArrayBuffer(file);
        });
    }

    processFiles() {
        this.loading.style.display = 'block';
        this.results.style.display = 'none';
        
        // Simular processamento
        setTimeout(() => {
            try {
                const result = this.compareAndProcess();
                this.generateExcel(result);
                this.showResults(result);
                
                // Salvar planilha atual como base para próximo ciclo
                if (this.currentData) {
                    this.saveAsBase(this.currentData, 'Planilha processada automaticamente');
                    this.updatePreviousFileUI({
                        date: new Date().toLocaleDateString('pt-BR'),
                        time: new Date().toLocaleTimeString('pt-BR'),
                        totalRows: this.currentData.length
                    });
                }
                
            } catch (error) {
                alert(`Erro no processamento: ${error.message}`);
                this.log(`Erro no processamento: ${error.message}`, 'error');
            } finally {
                this.loading.style.display = 'none';
            }
        }, 1000);
    }

    /**
     * FUNÇÃO CORRIGIDA: Comparação e processamento com separação rigorosa de erros
     */
    compareAndProcess() {
        this.log('🚀 Iniciando comparação de planilhas...', 'info');
        
        // Mapear dados anteriores considerando duplicatas
        const previousDataMap = new Map();
        const previousSKUMap = new Map();
        let duplicateKeys = 0;
        let duplicateSKUs = 0;
        
        if (this.previousData) {
            this.log(`📊 Mapeando planilha anterior: ${this.previousData.length} registros`, 'info');
            
            this.previousData.forEach((item, index) => {
                const key = this.generateItemKey(item);
                const sku = this.extractSKU(item);
                
                if (key) {
                    if (previousDataMap.has(key)) {
                        duplicateKeys++;
                        this.log(`🔄 CHAVE DUPLICADA: "${key}" no índice ${index}`, 'warning');
                        
                        const existing = previousDataMap.get(key);
                        if (Array.isArray(existing)) {
                            existing.push(item);
                        } else {
                            previousDataMap.set(key, [existing, item]);
                        }
                    } else {
                        previousDataMap.set(key, item);
                    }
                }
                
                if (sku) {
                    if (previousSKUMap.has(sku)) {
                        duplicateSKUs++;
                        this.log(`🔄 SKU DUPLICADO: "${sku}" no índice ${index}`, 'warning');
                        
                        const existing = previousSKUMap.get(sku);
                        if (Array.isArray(existing)) {
                            existing.push(item);
                        } else {
                            previousSKUMap.set(sku, [existing, item]);
                        }
                    } else {
                        previousSKUMap.set(sku, item);
                    }
                }
            });
            
            this.log(`✅ Mapeamento concluído: ${previousDataMap.size} chaves únicas | ${duplicateKeys} duplicatas`, 'info');
        }

        const processedItems = [];
        const processedKeys = new Set();
        
        // Contadores separados
        let newItems = 0;
        let changedItems = 0;
        let unchangedItems = 0;
        let removedItems = 0;
        let movedItems = 0;
        let invalidSKUItems = 0;

        this.log(`📈 Processando planilha atual: ${this.currentData.length} registros`, 'info');

        // Processar dados atuais
        this.currentData.forEach((item, index) => {
            const key = this.generateItemKey(item);
            const sku = this.extractSKU(item);
            
            this.log(`📝 Processando item ${index + 1}: SKU="${sku}", Chave="${key}"`, 'debug');
            
            // ETAPA 1: VALIDAÇÃO DE SKU (PRIMEIRA PRIORIDADE)
            const skuValidation = this.validateSKU(sku);
            if (!skuValidation.valid) {
                // Item com SKU inválido - SEMPRE incluir na planilha para correção
                const additionalInfo = this.extractAdditionalInfo(item);
                
                processedItems.push({
                    'SKU': sku || 'SKU_VAZIO',
                    'Produto': this.extractProduto(item),
                    'Local': this.extractLocal(item),
                    'Depósito': additionalInfo.deposito,
                    'Função': additionalInfo.funcao,
                    'Condição': additionalInfo.condicao,
                    'Situação': additionalInfo.situacao,
                    'Saldo Sistema': this.extractSaldo(item),
                    'Quantidade Contada': '',
                    'Observações': `🚨 ${skuValidation.error} - CORRIGIR CADASTRO URGENTE`,
                    '_status': 'erro_sku',
                    '_originalIndex': index + 1,
                    '_previousSaldo': null
                });
                
                invalidSKUItems++;
                this.log(`🚨 SKU inválido incluído para correção: Linha ${index + 1}, SKU="${sku}"`, 'warning');
                return; // Pular processamento normal
            }
            
            // ETAPA 2: VERIFICAR SE CHAVE/SKU ESTÁ VÁLIDO
            if (!key || !sku) {
                this.log(`⚠️ Item ${index + 1} sem chave ou SKU válido - IGNORADO`, 'warning');
                return;
            }

            // ETAPA 3: BUSCAR CORRESPONDÊNCIA NA PLANILHA ANTERIOR
            let previousItem = null;
            let previousItemBySKU = null;
            
            // Buscar por chave exata (SKU + Local)
            const previousData = previousDataMap.get(key);
            if (previousData) {
                if (Array.isArray(previousData)) {
                    previousItem = previousData.find(p => !processedKeys.has(this.generateItemKey(p) + '_processed')) || previousData[0];
                } else {
                    previousItem = previousData;
                }
            }
            
            // Buscar apenas por SKU (caso tenha mudado de local)
            const previousDataBySKU = previousSKUMap.get(sku);
            if (previousDataBySKU && !previousItem) {
                if (Array.isArray(previousDataBySKU)) {
                    previousItemBySKU = previousDataBySKU[0];
                } else {
                    previousItemBySKU = previousDataBySKU;
                }
            }

            const currentSaldo = this.extractSaldo(item);
            let status = 'novo';
            let includeInCount = true;
            let observacao = '';
            
            // ETAPA 4: DETERMINAR STATUS DO ITEM
            if (previousItem) {
                // Item existe no mesmo local
                const previousSaldo = this.extractSaldo(previousItem);
                
                this.log(`🔍 Comparação - Atual: ${currentSaldo}, Anterior: ${previousSaldo}`, 'debug');
                
                if (Math.abs(previousSaldo - currentSaldo) < 0.001) { // Usar comparação com tolerância para decimais
                    status = 'inalterado';
                    unchangedItems++;
                    includeInCount = false; // NÃO incluir produtos sem alteração
                    this.log(`✅ Item inalterado: SKU="${sku}", Saldo=${currentSaldo}`, 'debug');
                } else {
                    status = 'alterado';
                    changedItems++;
                    observacao = `Saldo anterior: ${previousSaldo}`;
                    this.log(`📊 Item alterado: SKU="${sku}", Anterior=${previousSaldo}, Atual=${currentSaldo}`, 'info');
                }
                
                processedKeys.add(key + '_processed');
                
            } else if (previousItemBySKU) {
                // Item existe mas mudou de local
                status = 'movido';
                movedItems++;
                const previousLocal = this.extractLocal(previousItemBySKU);
                const previousSaldo = this.extractSaldo(previousItemBySKU);
                observacao = `Mudou de: ${previousLocal} | Saldo anterior: ${previousSaldo}`;
                this.log(`🔄 Item movido: SKU="${sku}", De="${previousLocal}", Para="${this.extractLocal(item)}"`, 'info');
                
            } else {
                // Item realmente novo
                newItems++;
                observacao = 'Item novo no sistema';
                this.log(`🆕 Item novo: SKU="${sku}", Local="${this.extractLocal(item)}"`, 'info');
            }

            // ETAPA 5: INCLUIR NA PLANILHA SE NECESSÁRIO
            if (includeInCount) {
                const additionalInfo = this.extractAdditionalInfo(item);
                
                processedItems.push({
                    'SKU': sku,
                    'Produto': this.extractProduto(item),
                    'Local': this.extractLocal(item),
                    'Depósito': additionalInfo.deposito,
                    'Função': additionalInfo.funcao,
                    'Condição': additionalInfo.condicao,
                    'Situação': additionalInfo.situacao,
                    'Saldo Sistema': currentSaldo,
                    'Quantidade Contada': '',
                    'Observações': observacao,
                    '_status': status,
                    '_originalIndex': index + 1,
                    '_previousSaldo': previousItem ? this.extractSaldo(previousItem) : 
                                    previousItemBySKU ? this.extractSaldo(previousItemBySKU) : null
                });
            }
        });

        // ETAPA 6: PROCESSAR ITENS REMOVIDOS
        this.log('🔍 Verificando itens removidos...', 'info');
        
        previousDataMap.forEach((data, key) => {
            if (processedKeys.has(key + '_processed')) return;
            
            const itemsToProcess = Array.isArray(data) ? data : [data];
            
            itemsToProcess.forEach(item => {
                const sku = this.extractSKU(item);
                const skuValidation = this.validateSKU(sku);
                let observacao = 'PRODUTO REMOVIDO - Verificar se saiu do estoque';
                let status = 'removido';
                
                if (!skuValidation.valid) {
                    observacao = `PRODUTO REMOVIDO + ${skuValidation.error} - CORRIGIR CADASTRO`;
                    status = 'erro_sku_removido';
                    invalidSKUItems++;
                }
                
                const additionalInfo = this.extractAdditionalInfo(item);
                
                processedItems.push({
                    'SKU': sku || 'SKU_VAZIO',
                    'Produto': this.extractProduto(item),
                    'Local': this.extractLocal(item),
                    'Depósito': additionalInfo.deposito,
                    'Função': additionalInfo.funcao,
                    'Condição': additionalInfo.condicao,
                    'Situação': additionalInfo.situacao,
                    'Saldo Sistema': 0,
                    'Quantidade Contada': '',
                    'Observações': observacao,
                    '_status': status,
                    '_originalIndex': null,
                    '_previousSaldo': this.extractSaldo(item)
                });
                
                removedItems++;
                this.log(`🗑️ Item removido: SKU="${sku}"`, 'info');
            });
        });

        const stats = {
            total: this.currentData.length,
            paraContar: processedItems.length,
            novos: newItems,
            alterados: changedItems,
            movidos: movedItems,
            inalterados: unchangedItems,
            removidos: removedItems,
            errosSKU: invalidSKUItems
        };

        this.log('✅ Comparação concluída!', 'info');
        this.log(`📊 Estatísticas finais:`, 'info');
        this.log(`   • Total na planilha atual: ${stats.total}`, 'info');
        this.log(`   • Itens para contar: ${stats.paraContar}`, 'info');
        this.log(`   • Novos: ${stats.novos}`, 'info');
        this.log(`   • Alterados: ${stats.alterados}`, 'info');
        this.log(`   • Movidos: ${stats.movidos}`, 'info');
        this.log(`   • Inalterados (ignorados): ${stats.inalterados}`, 'info');
        this.log(`   • Removidos: ${stats.removidos}`, 'info');
        this.log(`   • Erros de SKU: ${stats.errosSKU}`, stats.errosSKU > 0 ? 'warning' : 'info');
        
        if (invalidSKUItems > 0) {
            this.log(`🚨 ATENÇÃO CRÍTICA: ${invalidSKUItems} itens com SKUs problemáticos! Verifique urgentemente!`, 'error');
        }
        
        return {
            items: processedItems,
            stats: stats
        };
    }

    /**
     * FUNÇÃO CORRIGIDA: Gerar chave única para cada item
     */
    generateItemKey(item) {
        const sku = this.extractSKU(item);
        const local = this.extractLocal(item);
        
        if (!sku) {
            this.log(`⚠️ SKU vazio para geração de chave: ${JSON.stringify(item)}`, 'debug');
            return null;
        }
        
        const key = `${sku}-${local}`;
        return key;
    }

    /**
     * FUNÇÃO CORRIGIDA: Extrair SKU com limpeza rigorosa
     */
    extractSKU(item) {
        // Tentar várias possibilidades de nome da coluna
        const possibleSKUColumns = [
            'Código do SKU', 'Codigo do SKU', 'SKU', 'sku', 
            'Código', 'Codigo', 'Code', 'ID', 'Item'
        ];
        
        let sku = '';
        
        for (const col of possibleSKUColumns) {
            if (item[col] !== undefined && item[col] !== null && item[col] !== '') {
                sku = item[col];
                break;
            }
        }
        
        // Limpar e normalizar o SKU
        return String(sku).trim();
    }

    /**
     * FUNÇÃO CORRIGIDA: Extrair nome do produto
     */
    extractProduto(item) {
        const possibleProductColumns = [
            'Produto', 'produto', 'Descrição', 'Descricao', 
            'Description', 'Nome', 'Item', 'Product'
        ];
        
        let produto = '';
        
        for (const col of possibleProductColumns) {
            if (item[col] !== undefined && item[col] !== null && item[col] !== '') {
                produto = item[col];
                break;
            }
        }
        
        return String(produto).trim();
    }

    /**
     * FUNÇÃO CORRIGIDA: Extrair local com identificação única
     */
    extractLocal(item) {
        const unidade = String(item['Unidade'] || '').trim();
        const endereco = String(item['Endereço'] || item['Endereco'] || '').trim();
        
        // Criar identificação única do local
        if (unidade && endereco) {
            return `${unidade} - ${endereco}`;
        } else if (unidade) {
            return unidade;
        } else if (endereco) {
            return endereco;
        }
        
        return 'LOCAL_NAO_DEFINIDO';
    }

    /**
     * FUNÇÃO CORRIGIDA: Extrair saldo com tratamento de decimais
     */
    extractSaldo(item) {
        const possibleSaldoColumns = [
            'Saldo físico', 'Saldo fisico', 'Saldo', 'saldo',
            'Quantidade', 'quantidade', 'Qty', 'Stock'
        ];
        
        let saldo = 0;
        
        for (const col of possibleSaldoColumns) {
            if (item[col] !== undefined && item[col] !== null && item[col] !== '') {
                saldo = item[col];
                break;
            }
        }
        
        // Converter para número com tratamento robusto
        const numericSaldo = parseFloat(String(saldo).replace(',', '.')) || 0;
        return numericSaldo;
    }

    /**
     * FUNÇÃO CORRIGIDA: Extrair informações adicionais
     */
    extractAdditionalInfo(item) {
        return {
            deposito: String(item['Depósito'] || item['Deposito'] || '').trim(),
            funcao: String(item['Função'] || item['Funcao'] || '').trim(),
            condicao: String(item['Condição'] || item['Condicao'] || '').trim(),
            situacao: String(item['Situação'] || item['Situacao'] || '').trim(),
            utilizador: String(item['Utilizador'] || '').trim()
        };
    }

    /**
     * FUNÇÃO CORRIGIDA: Gerar Excel com formatação aprimorada
     */
    generateExcel(data) {
        this.log('📊 Gerando arquivo Excel...', 'info');
        
        // Separar itens por tipo para melhor organização
        const itemsComErroSKU = data.items.filter(item => 
            item._status === 'erro_sku' || item._status === 'erro_sku_removido'
        );
        const itemsNormais = data.items.filter(item => 
            item._status !== 'erro_sku' && item._status !== 'erro_sku_removido'
        );
        
        this.log(`📋 Organizando dados: ${itemsComErroSKU.length} erros SKU, ${itemsNormais.length} itens normais`, 'info');
        
        // Preparar dados para Excel (sem colunas internas)
        const excelData = [
            // Primeiro os itens com erro de SKU (destacados)
            ...itemsComErroSKU.map(item => ({
                'SKU': item.SKU,
                'Produto': item.Produto,
                'Local': item.Local,
                'Depósito': item.Depósito,
                'Função': item.Função,
                'Condição': item.Condição,
                'Situação': item.Situação,
                'Saldo Sistema': item['Saldo Sistema'],
                'Quantidade Contada': '',
                'Observações': item.Observações
            })),
            // Depois os itens normais
            ...itemsNormais.map(item => ({
                'SKU': item.SKU,
                'Produto': item.Produto,
                'Local': item.Local,
                'Depósito': item.Depósito,
                'Função': item.Função,
                'Condição': item.Condição,
                'Situação': item.Situação,
                'Saldo Sistema': item['Saldo Sistema'],
                'Quantidade Contada': '',
                'Observações': item.Observações
            }))
        ];

        const ws = XLSX.utils.json_to_sheet(excelData);
        
        // Ajustar larguras das colunas
        const colWidths = [
            { wch: 18 }, // SKU
            { wch: 40 }, // Produto
            { wch: 30 }, // Local
            { wch: 12 }, // Depósito
            { wch: 12 }, // Função
            { wch: 12 }, // Condição
            { wch: 12 }, // Situação
            { wch: 15 }, // Saldo Sistema
            { wch: 18 }, // Quantidade Contada
            { wch: 50 }  // Observações
        ];
        ws['!cols'] = colWidths;

        // Aplicar formatação para linhas com erro de SKU
        if (itemsComErroSKU.length > 0) {
            const range = XLSX.utils.decode_range(ws['!ref']);
            
            // Formatar as primeiras linhas (itens com erro de SKU)
            for (let rowNum = 1; rowNum <= itemsComErroSKU.length; rowNum++) {
                for (let colNum = 0; colNum <= range.e.c; colNum++) {
                    const cellRef = XLSX.utils.encode_cell({r: rowNum, c: colNum});
                    if (!ws[cellRef]) ws[cellRef] = {v: '', t: 's'};
                    
                    if (!ws[cellRef].s) ws[cellRef].s = {};
                    ws[cellRef].s.fill = {
                        fgColor: { rgb: "FFCCCC" },
                        bgColor: { rgb: "FFCCCC" }
                    };
                    
                    ws[cellRef].s.font = {
                        color: { rgb: "CC0000" },
                        bold: true
                    };
                }
            }
        }

        // Criar workbook
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Contagem Cíclica');
        
        // Adicionar planilha de resumo se houver erros
        if (itemsComErroSKU.length > 0) {
            const resumoData = [
                ['RESUMO DE ERROS DE SKU'],
                ['Total de erros:', itemsComErroSKU.length],
                [''],
                ['SKU', 'Produto', 'Local', 'Erro', 'Status'],
                ...itemsComErroSKU.map(item => [
                    item.SKU,
                    item.Produto,
                    item.Local,
                    item.Observações,
                    item._status
                ])
            ];
            
            const wsResumo = XLSX.utils.aoa_to_sheet(resumoData);
            wsResumo['!cols'] = [
                { wch: 15 }, // SKU
                { wch: 40 }, // Produto
                { wch: 25 }, // Local
                { wch: 50 }, // Erro
                { wch: 20 }  // Status
            ];
            
            XLSX.utils.book_append_sheet(wb, wsResumo, 'Erros SKU');
        }
        
        // Gerar nome do arquivo
        const today = new Date();
        const dateStr = today.toISOString().slice(0, 10);
        const timeStr = today.toTimeString().slice(0, 5).replace(':', '-');
        const fileName = `contagem_ciclica_${dateStr}_${timeStr}.xlsx`;
        
        // Download
        XLSX.writeFile(wb, fileName);
        
        // Atualizar UI
        this.generatedFileName.textContent = fileName;
        
        this.log(`✅ Arquivo Excel gerado: ${fileName}`, 'info');
        
        if (itemsComErroSKU.length > 0) {
            this.log(`🚨 Arquivo contém ${itemsComErroSKU.length} erros de SKU destacados em vermelho!`, 'warning');
        }
    }

    /**
     * FUNÇÃO CORRIGIDA: Mostrar resultados com análise detalhada
     */
    showResults(data) {
        // Mostrar estatísticas
        let statsHTML = `
            <div class="stat-card">
                <div class="stat-number">${data.stats.paraContar}</div>
                <div class="stat-label">Itens para Contar</div>
            </div>
            <div class="stat-card">
                <div class="stat-number">${data.stats.novos}</div>
                <div class="stat-label">Itens Novos</div>
            </div>
            <div class="stat-card">
                <div class="stat-number">${data.stats.alterados}</div>
                <div class="stat-label">Saldos Alterados</div>
            </div>
            <div class="stat-card">
                <div class="stat-number">${data.stats.movidos || 0}</div>
                <div class="stat-label">Itens Movidos</div>
            </div>
            <div class="stat-card">
                <div class="stat-number">${data.stats.removidos}</div>
                <div class="stat-label">Itens Removidos</div>
            </div>
            <div class="stat-card">
                <div class="stat-number">${data.stats.inalterados}</div>
                <div class="stat-label">Ignorados (Sem Alteração)</div>
            </div>
        `;
        
        // Card de erro de SKU sempre visível
        if (data.stats.errosSKU > 0) {
            statsHTML += `
                <div class="stat-card error-card">
                    <div class="stat-number">🚨 ${data.stats.errosSKU}</div>
                    <div class="stat-label">ERROS DE SKU CRÍTICOS</div>
                </div>
            `;
        } else {
            statsHTML += `
                <div class="stat-card success-card">
                    <div class="stat-number">✅ 0</div>
                    <div class="stat-label">Erros de SKU</div>
                </div>
            `;
        }
        
        this.stats.innerHTML = statsHTML;

        // Painel informativo sempre presente
        let infoPanelHTML = `
            <div class="info-panel">
                <p><strong>📁 Arquivo gerado:</strong> <span id="generatedFileName">${this.generatedFileName.textContent}</span></p>
                <p><strong>📊 Conteúdo:</strong> SKU, Produto, Local, Depósito, Função, Condição, Situação, Saldo Sistema, Quantidade Contada, Observações</p>
                <p><strong>⚡ Otimização:</strong> Contém APENAS produtos com alteração (novos, modificados, removidos) + erros de SKU</p>
        `;
        
        // Adicionar informações sobre erros se existirem
        if (data.stats.errosSKU > 0) {
            infoPanelHTML += `
                </div>
                <div class="error-panel">
                    <h4>🚨 ATENÇÃO CRÍTICA: ${data.stats.errosSKU} ERROS DE SKU ENCONTRADOS!</h4>
                    <p><strong>📋 Problemas identificados:</strong> SKUs com valor "Unidade" ou outros valores inválidos</p>
                    <p><strong>🎯 Localização:</strong> Linhas destacadas em VERMELHO na planilha gerada</p>
                    <p><strong>✅ Ação necessária:</strong> Corrija o cadastro desses produtos NO SISTEMA antes da contagem</p>
                    <p><strong>⚠️ Importante:</strong> Produtos com SKU inválido podem causar erros na contagem e controle de estoque</p>
            `;
        }
        
        infoPanelHTML += `</div>`;

        // Limpar e inserir novo conteúdo
        const existingPanels = this.results.querySelectorAll('.info-panel, .error-panel');
        existingPanels.forEach(panel => panel.remove());
        
        this.stats.insertAdjacentHTML('afterend', infoPanelHTML);
        
        this.results.style.display = 'block';
        
        // Scroll suave para os resultados
        this.results.scrollIntoView({ behavior: 'smooth' });
    }

    toggleDebug() {
        this.debugMode = !this.debugMode;
        this.debugSection.style.display = this.debugMode ? 'block' : 'none';
        this.toggleDebugBtn.textContent = this.debugMode ? '🔧 Ocultar Debug' : '🔧 Debug';
        
        if (this.debugMode) {
            this.log('🔧 Modo Debug ativado', 'info');
        }
    }

    /**
     * FUNÇÃO CORRIGIDA: Sistema de log melhorado
     */
    log(message, type = 'info') {
        const timestamp = new Date().toLocaleTimeString('pt-BR');
        const logType = typeof type === 'string' ? type : 'info';
        
        let logMessage = message;
        if (typeof message === 'object' && message !== null) {
            logMessage = JSON.stringify(message, null, 2);
        }
        
        const logEntry = `[${timestamp}] ${logType.toUpperCase()}: ${logMessage}`;
        
        // Console sempre ativo
        console.log(logEntry);
        
        // Debug visual apenas se ativado
        if (this.debugInfo && this.debugMode) {
            this.debugInfo.textContent += logEntry + '\n';
            this.debugInfo.scrollTop = this.debugInfo.scrollHeight;
        }
    }
}

// Inicializar sistema quando DOM estiver carregado
document.addEventListener('DOMContentLoaded', () => {
    window.inventorySystem = new InventorySystem();
    console.log('✅ Sistema de Contagem Cíclica inicializado e corrigido!');
    console.log('🔍 Validação de SKU aprimorada para detectar "Unidade" e outros valores problemáticos');
    console.log('📊 Separação rigorosa entre erros de SKU e itens normais implementada');
});