# FinanCity - Sistema de Simulação de Financiamentos

Sistema completo para simulação e comparação de opções de financiamento de múltiplas instituições financeiras.

## 🚀 Funcionalidades

### Para Usuários
- ✅ Simulação de 4 tipos de financiamento:
  - Crédito Pessoal
  - Financiamento de Veículo
  - Financiamento Imobiliário
  - Reforma e Construção
- ✅ Comparação automática entre instituições
- ✅ Cálculo de parcelas, juros e valor total
- ✅ Validação de capacidade de pagamento (máximo 30% da renda)
- ✅ Interface responsiva e intuitiva

### Para Gerentes
- ✅ Painel administrativo protegido por senha
- ✅ Gerenciar instituições financeiras
- ✅ Configurar taxas de juros por tipo de financiamento
- ✅ Adicionar, editar e excluir bancos

## 🛠️ Tecnologias Utilizadas

- **HTML5**: Estrutura das páginas
- **CSS3**: Estilização e layout responsivo
- **JavaScript (Vanilla)**: Lógica de negócio e interatividade
- **Python**: Scripts de processamento e relatórios
- **LocalStorage**: Armazenamento de dados no navegador

## 📦 Como Usar

### Opção 1: Abrir Diretamente no Navegador
1. Faça o download de todos os arquivos
2. Abra o arquivo `index.html` no seu navegador
3. Pronto! O sistema já está funcionando

### Opção 2: Executar Scripts Python
\`\`\`bash
# Processar simulação
python scripts/processar_simulacao.py

# Gerar relatório de taxas
python scripts/relatorio_financeiro.py
\`\`\`

## 🔐 Acesso Administrativo

Para acessar o painel de gerenciamento:
- **URL**: `admin.html`
- **Usuário**: `gerente`
- **Senha**: `admin123`

⚠️ **Importante**: Altere essas credenciais em produção no arquivo `admin.js`

## 💡 Como Funciona

### Cálculo de Parcelas
O sistema utiliza a **Tabela Price** (Sistema Francês de Amortização):

\`\`\`
Parcela = Valor × (i × (1+i)^n) / ((1+i)^n - 1)

Onde:
- Valor = Valor financiado
- i = Taxa de juros mensal (decimal)
- n = Número de parcelas
\`\`\`

### Validação de Crédito
- Calcula 30% da renda mensal como capacidade máxima de pagamento
- Filtra apenas as opções onde a parcela cabe no orçamento
- Ordena as opções da menor para a maior parcela

## 📊 Instituições Pré-Cadastradas

O sistema vem com 5 instituições financeiras pré-configuradas:
1. Banco Nacional
2. Caixa Federal
3. Banco do Brasil
4. Itaú Crédito
5. Santander Financeira

Cada uma com taxas competitivas para os 4 tipos de financiamento.

## 🎨 Personalização

### Alterar Cores
Edite o arquivo `styles.css` e modifique o gradiente principal:
\`\`\`css
background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
\`\`\`

### Adicionar Novos Tipos de Financiamento
1. Adicione a opção no HTML (`index.html` e `admin.html`)
2. Atualize os objetos de taxas no JavaScript
3. Adicione a lógica no Python se necessário

## 📱 Responsividade

O sistema é totalmente responsivo e funciona em:
- 💻 Desktop
- 📱 Tablets
- 📱 Smartphones

## 🔒 Segurança

- Validação de dados no frontend
- Proteção do painel administrativo
- Dados armazenados localmente (sem servidor externo)
- Sessão administrativa com SessionStorage

## 📄 Licença

Sistema desenvolvido para fins educacionais e comerciais.

---

**Desenvolvido com ❤️ usando apenas HTML, JavaScript e Python**
