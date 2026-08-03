# Picardo T.I. — App de Gestão

Sistema de gestão para uso individual (automação residencial), substituindo o
Agenda Boa. Funciona via navegador (web) e pode ser instalado como app (PWA)
tanto no celular quanto no desktop.

## Módulos

- **Pedidos** — orçamentos/ordens de serviço com itens de Serviços e
  Produtos, organizados pelos status: Pendente, Aguardando aprovação,
  Aprovado, Em andamento, Aguardando pagamento, Concluído, Garantia,
  Cancelado.
- **Agenda** — compromissos vinculados opcionalmente a um cliente.
- **Financeiro** — receita e custos por período (recebido/a receber/em
  atraso, pago/previsto/em atraso) e resultado do mês.
- **Clientes** — cadastro completo (PF/PJ, endereço com busca automática de
  CEP via ViaCEP, telefones, anotações internas).
- **Produtos** — foto, código de barras (leitor via câmera), código interno,
  preço, custo/lucro, estoque.
- **Serviços** — preço, custo e margem.
- **Relatório de margem** — novo relatório (não existia no Agenda Boa):
  compara custo x venda por pedido e por item, com lucro em R$ e %.
- **Orçamento em PDF** — gerado a partir de um pedido, seguindo o modelo:
  cabeçalho com dados da empresa/logo, dados do cliente, tabelas de
  Serviços e Produtos (com foto), totais, pagamento, garantia, informações
  adicionais e assinatura.

### Automações entre módulos

Ao mudar o status de um pedido:

- **Aprovado** → gera lançamentos financeiros (receita a receber / custo
  previsto) vinculados ao pedido.
- **Concluído** → baixa o estoque dos produtos do pedido e marca os
  lançamentos financeiros como recebido/pago.
- **Cancelado** → estorna o estoque baixado e remove lançamentos ainda não
  liquidados.

## Stack técnica

| Camada | Escolha | Por quê |
| --- | --- | --- |
| Framework | Next.js (App Router) | um único código para web e PWA instalável, sem precisar de app store |
| Linguagem | TypeScript | |
| UI | Tailwind CSS | |
| Banco de dados | SQLite (arquivo `dev.db`) via Prisma ORM | uso individual, sem necessidade de servidor de banco separado; **backup = copiar o arquivo** |
| PDF | `@react-pdf/renderer` | gera o orçamento em PDF fielmente ao modelo, direto no servidor |
| Autenticação | senha única + cookie de sessão assinado (JWT) | uso individual, sem cadastro de usuários/permissões |
| Leitor de código de barras | `@zxing/browser` (câmera do navegador) | funciona em qualquer dispositivo com câmera, sem app nativo |

## Rodando localmente

```bash
npm install
cp .env.example .env   # ajuste APP_PASSWORD e gere um AUTH_SECRET novo
npx prisma migrate deploy
npm run dev
```

Acesse http://localhost:3000 — a senha de acesso é a definida em `APP_PASSWORD`
no `.env`.

## Deploy / Hospedagem

Como é uma aplicação de uso individual com banco SQLite em arquivo, a forma
mais simples é hospedar em um serviço com **disco persistente** (ex: Fly.io,
Railway, um VPS simples) rodando `npm run build && npm start`. Hospedagens
serverless (Vercel, etc.) não mantêm um arquivo SQLite persistente entre
requisições — se for usar uma dessas, troque o `DATABASE_URL` do Prisma para
um Postgres gerenciado (ex: Neon, Supabase); o schema já é compatível, basta
trocar o `provider` do datasource em `prisma/schema.prisma` e rodar as
migrations novamente.

## Backup

Com SQLite, o backup é simplesmente copiar o arquivo `dev.db` (definido em
`DATABASE_URL`) periodicamente para outro lugar (ex: um cron `cp` para um
bucket ou storage externo). Se migrar para Postgres, use o backup gerenciado
do provedor escolhido.

## Customização do PDF do orçamento

O layout do PDF fica em `src/lib/pdf/orcamento-document.tsx`. Os dados da
empresa (nome, CNPJ, endereço, contatos, logo, meios de pagamento) são
editados em **Configurações** dentro do app.
