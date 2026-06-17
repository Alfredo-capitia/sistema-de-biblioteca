# Sistema de Gestao de Biblioteca

Aplicacao web para gestao de bibliotecas, desenvolvida com **Next.js**, **React**, **TypeScript** e **Tailwind CSS**. Oferece dois perfis de acesso — **Administrador** e **Usuario** — com funcionalidades que cobrem emprestimos, multas e carteira digital.

## Funcionalidades

### Admin
- **Dashboard** — visao geral com estatisticas do sistema
- **Livros** — CRUD completo com pesquisa por titulo/autor
- **Emprestimos** — registar e devolver emprestimos, controle de prazos
- **Multas** — visualizar multas pendentes/pagas
- **Carteira** — depositar saldo nas carteiras dos usuarios

### Usuario
- **Dashboard** — visao pessoal com estatisticas e emprestimos ativos
- **Acervo** — explorar livros disponiveis com pesquisa e reserva
- **Meus Emprestimos** — historico completo de emprestimos
- **Minhas Multas** — consultar multas pendentes e pagas
- **Minha Carteira** — saldo disponivel e extrato de transacoes

## Tecnologias

- Next.js
- React
- TypeScript
- Tailwind CSS
- shadcn/ui
- Radix UI
- SWR
- Docker

## Estrutura

```
app/
├── login/
└── dashboard/
    ├── admin/
    │   ├── livros/
    │   ├── emprestimos/
    │   ├── multas/
    │   └── carteira/
    └── usuario/
        ├── livros/
        ├── emprestimos/
        ├── multas/
        └── carteira/
components/
├── ui/
├── sidebar.tsx
lib/
├── api.ts
├── auth.ts
└── utils.ts
hooks/
public/
styles/
```

## Executar

### Docker

```bash
docker compose up -d
```

### Desenvolvimento

```bash
npm install
npm run dev
```

## Scripts

| Comando | Descricao |
|---|---|
| `npm run dev` | Iniciar servidor de desenvolvimento |
| `npm run build` | Build de producao |
| `npm start` | Iniciar servidor de producao |
| `npm run lint` | Verificar linting |

## Autor

**Em** — [GitHub](https://github.com/Alfredo-capitia/sistema-de-biblioteca)
