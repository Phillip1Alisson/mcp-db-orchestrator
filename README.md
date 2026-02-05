# MCP DB Orchestrator

Servidor Model Context Protocol (MCP) em Node.js que atua como um orquestrador multi-banco de dados com consciência de projeto. Permite ao Cursor explorar, consultar e gerar SQL para múltiplos projetos, ambientes, conexões e bancos de dados descobertos dinamicamente, com garantia de operações read-only.

## Características

- **Multi-Projeto**: Gerencia múltiplos projetos com diferentes ambientes e conexões
- **Multi-Banco de Dados**: Suporta MySQL/MariaDB e PostgreSQL
- **Read-Only**: Apenas operações SELECT são executadas; demais operações retornam SQL gerado
- **Descoberta Dinâmica**: Lista databases, tabelas, views, procedures, functions e triggers em tempo de execução
- **Connection Pooling**: Gerenciamento eficiente de conexões
- **Arquitetura S.O.L.I.D**: Código seguindo princípios de design sólidos
- **TDD**: Desenvolvido com Test-Driven Development
- **Clean Code**: Código limpo, testável e manutenível

## Estrutura

O sistema segue a hierarquia:

```
Project → Environment → Connection → Database → Schema → Table → Column
```

## Instalação

```bash
npm install
```

## Configuração

### 1. Criar arquivo `registry.yaml`

Copie o exemplo e configure com seus projetos:

```bash
cp registry.example.yaml registry.yaml
```

Edite o `registry.yaml` com a estrutura dos seus projetos. Exemplo:

```yaml
projects:
  example_erp:
    description: ERP de Exemplo
    environments:
      externo_prod:
        connections:
          mysql_main:
            driver: mysql
            host: prod.example.com
            port: 3306
            user: app_user
            password: env:EXAMPLE_MYSQL_PASS
          postgres_bi:
            driver: postgres
            host: prod.example.com
            port: 5432
            user: bi_user
            password: env:EXAMPLE_PG_PASS
```

### 2. Configurar variáveis de ambiente

Copie o arquivo de exemplo e preencha com suas credenciais:

```bash
cp .env.example .env
```

Edite o `.env` com as variáveis necessárias. Exemplo:

```bash
export EXAMPLE_MYSQL_PASS=your_mysql_password
export EXAMPLE_PG_PASS=your_postgres_password
```

Senhas com prefixo `env:` no `registry.yaml` serão resolvidas a partir dessas variáveis.

### 3. Configurar Cursor

Adicione o servidor MCP nas configurações do Cursor:

```json
{
  "mcpServers": {
    "mcp-db-orchestrator": {
      "command": "node",
      "args": ["/caminho/para/mcp-db-orchestrator/src/index.js"],
      "env": {
        "REGISTRY_PATH": "/caminho/para/registry.yaml"
      }
    }
  }
}
```

## Uso

### Ferramentas de Contexto

#### `set_project`
Define o projeto ativo no contexto.

```json
{
  "project": "example_erp"
}
```

#### `set_environment`
Define o ambiente ativo no contexto.

```json
{
  "environment": "externo_prod"
}
```

#### `set_connection`
Define a conexão ativa no contexto.

```json
{
  "connection": "mysql_main"
}
```

#### `use_database`
Define o banco de dados ativo no contexto.

```json
{
  "database": "test_db"
}
```

### Ferramentas de Descoberta

#### `list_projects`
Lista todos os projetos disponíveis no registry.

#### `list_environments`
Lista os ambientes do projeto ativo.

#### `list_connections`
Lista as conexões do ambiente ativo.

#### `list_databases`
Lista os databases da conexão ativa.

#### `list_tables`
Lista as tabelas do database ativo.

#### `describe_table`
Descreve a estrutura completa de uma tabela.

```json
{
  "table": "users"
}
```

#### `list_views`
Lista as views do database ativo.

#### `list_procedures`
Lista as stored procedures do database ativo.

#### `list_functions`
Lista as funções do database ativo.

#### `list_triggers`
Lista os triggers do database ativo.

### Ferramentas de Dados

#### `select`
Executa uma consulta SELECT em uma tabela.

```json
{
  "table": "users",
  "fields": ["id", "name", "email"],
  "where": "id > 0",
  "limit": 10
}
```

#### `join`
Executa uma consulta JOIN entre múltiplas tabelas.

```json
{
  "tables": ["users", "posts"],
  "on": "users.id = posts.user_id",
  "where": "users.id = 1",
  "limit": 10
}
```

### Geradores de SQL

Estas ferramentas **nunca executam** SQL, apenas geram o código SQL.

#### `generate_insert`
Gera SQL INSERT.

```json
{
  "table": "users",
  "rows": [
    { "name": "John", "email": "john@example.com" },
    { "name": "Jane", "email": "jane@example.com" }
  ]
}
```

#### `generate_update`
Gera SQL UPDATE.

```json
{
  "table": "users",
  "values": { "name": "John Updated", "email": "john.new@example.com" },
  "where": "id = 1"
}
```

#### `generate_delete`
Gera SQL DELETE.

```json
{
  "table": "users",
  "where": "id = 1"
}
```

## Exemplo de Fluxo

1. **Definir contexto**:
   ```
   set_project → set_environment → set_connection → use_database
   ```

2. **Explorar estrutura**:
   ```
   list_tables → describe_table → list_views
   ```

3. **Consultar dados**:
   ```
   select → join
   ```

4. **Gerar SQL**:
   ```
   generate_insert → generate_update → generate_delete
   ```

## Scripts

### `scripts/query-ex-os.js`

Script de exemplo que demonstra o uso programático do MCP (Registry, Context, Discovery e Data Tools) para consultar ordens de serviço em um banco configurado. Útil como base para criar scripts customizados.

**Uso:**

```bash
node --loader ./src/loader.mjs scripts/query-ex-os.js
```

**Pré-requisitos:** `registry.yaml` e `.env` configurados com as credenciais necessárias.

**Variáveis de ambiente para customização:**

| Variável | Descrição | Padrão |
|----------|-----------|--------|
| `MCP_PROJECT` | Projeto do registry | `example_erp` |
| `MCP_ENVIRONMENT` | Ambiente | `externo_prod` |
| `MCP_CONNECTION` | Conexão | `mysql_main` |
| `MCP_EMPRESA_ID` | ID da empresa para filtro | `1` |
| `MCP_OS_NUMBERS` | Números de OS (separados por vírgula) | `101,102,103,104` |

**Exemplo com parâmetros customizados:**

```bash
MCP_PROJECT=meu_erp MCP_ENVIRONMENT=externo_dev MCP_EMPRESA_ID=5 MCP_OS_NUMBERS=10,20,30 node --loader ./src/loader.mjs scripts/query-ex-os.js
```

## Desenvolvimento

### Executar testes

```bash
npm test
```

### Executar testes com cobertura

```bash
npm run test:coverage
```

### Linting

```bash
npm run lint
```

### Formatação

```bash
npm run format
```

## Arquitetura

O projeto segue uma arquitetura em camadas:

- **Domain Layer**: Entidades, interfaces e serviços de domínio
- **Infrastructure Layer**: Implementações concretas (drivers, registry)
- **Application Layer**: Ferramentas MCP
- **Factories**: Criação de objetos seguindo DIP

### Princípios Aplicados

- **S.O.L.I.D**: Single Responsibility, Open/Closed, Liskov Substitution, Interface Segregation, Dependency Inversion
- **Clean Code**: Nomes descritivos, funções pequenas, tratamento de erros explícito
- **TDD**: Desenvolvimento orientado a testes com cobertura mínima de 80%

## Segurança

- **Read-Only**: Apenas queries SELECT são executadas
- **Validação**: Todas as queries são validadas antes da execução
- **Escape**: Valores são escapados nos geradores de SQL para prevenir SQL injection
- **Senhas**: Senhas nunca são expostas, apenas referenciadas via variáveis de ambiente

## Licença

MIT
