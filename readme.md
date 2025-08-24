# 📊 Sistema de Contagem Cíclica

Um sistema web inteligente para otimizar o processo de contagem cíclica de estoque, comparando planilhas e gerando listas de contagem focadas apenas nos itens que realmente precisam ser verificados.

## 🎯 Funcionalidades

### ✨ Características Principais
- **Comparação Automática**: Compara duas planilhas (anterior vs atual) e identifica diferenças
- **Otimização Inteligente**: Gera planilha com apenas itens que necessitam contagem
- **Detecção de Erros**: Identifica e destaca SKUs problemáticos (ex: "Unidade")
- **Interface Amigável**: Design moderno e responsivo
- **Processamento Local**: Todos os dados são processados no navegador (privacidade garantida)
- **Base Automática**: Salva automaticamente a última planilha como base para próxima comparação

### 🔍 Tipos de Análise
- **Itens Novos**: Produtos que não existiam na planilha anterior
- **Saldos Alterados**: Produtos com quantidades modificadas
- **Itens Movidos**: Produtos que mudaram de local/endereço
- **Itens Removidos**: Produtos que não aparecem mais no sistema
- **Erros de SKU**: Produtos com códigos inválidos ou problemáticos

## 🚀 Como Usar

### 1. Primeira Execução
1. Acesse o sistema pelo navegador
2. Carregue uma planilha anterior (opcional) no **Passo 1**
3. Carregue a planilha atual no **Passo 2**
4. Clique em **"Processar e Gerar Planilha"**

### 2. Execuções Subsequentes
1. O sistema automaticamente usa a última planilha como base
2. Carregue apenas a nova planilha atual
3. Processe para gerar a lista otimizada

### 3. Resultado
- Arquivo Excel com formato: `contagem_ciclica_YYYY-MM-DD_HH-MM.xlsx`
- Contém apenas itens que precisam ser contados
- Erros de SKU destacados em vermelho
- Planilha adicional com resumo de erros (se houver)

## 📋 Formato das Planilhas de Entrada

### Colunas Obrigatórias
- **SKU/Código**: Identificador único do produto
- **Produto/Descrição**: Nome/descrição do item
- **Saldo Físico/Quantidade**: Quantidade atual no sistema
- **Unidade**: Local de armazenamento
- **Endereço**: Endereço específico no local

### Colunas Opcionais
- **Depósito**: Identificação do depósito
- **Função**: Função do produto
- **Condição**: Estado/condição do item
- **Situação**: Situação atual do produto

> **Nota**: O sistema é flexível com nomes de colunas e aceita variações comuns (ex: "Código do SKU", "Descrição", "Qty", etc.)

## 📄 Planilha de Saída

### Colunas Geradas
| Coluna | Descrição |
|--------|-----------|
| SKU | Código do produto |
| Produto | Nome/descrição |
| Local | Unidade + Endereço |
| Depósito | Depósito de origem |
| Função | Função do produto |
| Condição | Condição atual |
| Situação | Situação do item |
| Saldo Sistema | Quantidade atual no sistema |
| **Quantidade Contada** | **CAMPO VAZIO PARA PREENCHIMENTO** |
| Observações | Informações sobre alterações/status |

## 🛠️ Tecnologias Utilizadas

- **HTML5** - Estrutura da aplicação
- **CSS3** - Estilização moderna e responsiva
- **JavaScript ES6+** - Lógica de processamento
- **SheetJS (XLSX)** - Manipulação de planilhas Excel
- **Web APIs** - FileReader para processamento local

## 🔧 Instalação

### Opção 1: Uso Direto
1. Faça download dos arquivos:
   - `index.html`
   - `styles.css`
   - `script.js`
2. Abra `index.html` no navegador

### Opção 2: Servidor Local
```bash
# Clone o repositório
git clone https://github.com/seu-usuario/sistema-contagem-ciclica.git

# Entre na pasta
cd sistema-contagem-ciclica

# Sirva os arquivos (Python 3)
python -m http.server 8000

# Ou use qualquer servidor web de sua preferência
```

### Opção 3: Netlify/Vercel
1. Faça deploy dos arquivos em qualquer plataforma de hospedagem estática
2. Acesse via URL fornecida

## 📊 Exemplos de Uso

### Cenário 1: Primeira Contagem
- Carregue apenas a planilha atual
- Sistema processará todos os itens como "novos"
- Gerará planilha completa para contagem

### Cenário 2: Contagem Regular
- Sistema usa planilha anterior salva automaticamente
- Compara com planilha atual
- Gera apenas itens com diferenças

### Cenário 3: Mudança de Base
- Use "Alterar" para carregar nova planilha base
- Sistema atualizará referência para futuras comparações

## ⚠️ Tratamento de Erros

### Erros de SKU Detectados
- **SKU "Unidade"**: Erro comum de cadastro
- **SKUs vazios**: Produtos sem código
- **Valores inválidos**: "N/A", "Erro", etc.

### Destaque Visual
- Linhas com erro aparecem em **vermelho** na planilha
- Planilha adicional "Erros SKU" para correção
- Alertas visuais na interface

## 🔐 Privacidade e Segurança

- **Processamento 100% local**: Dados nunca saem do seu navegador
- **Sem uploads**: Arquivos são processados localmente
- **Sem armazenamento remoto**: Informações não são enviadas para servidores
- **Compatível LGPD**: Não coleta nem armazena dados pessoais

## 🐛 Solução de Problemas

### Arquivo não carrega
- Verifique se é um arquivo Excel válido (.xlsx, .xls)
- Certifique-se que possui pelo menos cabeçalho + 1 linha de dados

### Planilha vazia gerada
- Verifique se as planilhas têm colunas de SKU e Saldo válidas
- Confirme se existem diferenças entre as planilhas

### Performance lenta
- Para planilhas muito grandes (>50k linhas), considere dividir por seções
- Feche outras abas do navegador para liberar memória

## 📝 Roadmap

- [ ] Suporte a múltiplos formatos (CSV melhorado)
- [ ] Relatórios visuais com gráficos
- [ ] Histórico de contagens anteriores
- [ ] Exportação para outros formatos
- [ ] Configurações personalizáveis de colunas

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo `LICENSE` para detalhes.

## 👥 Autor

Desenvolvido para otimização de processos de gestão de estoque.

## 📞 Suporte

Para dúvidas, sugestões ou problemas:
- Abra uma issue no GitHub
- Entre em contato através do repositório

---

### 🌟 Se este projeto te ajudou, considere dar uma estrela no GitHub!

**Versão**: 2.0  
**Última atualização**: Agosto 2025