# FINANÇAS+

Aplicação web (front-end) que junta as sprints da equipe em um único site.

## Como abrir

- **Localmente:** use um servidor simples (ex.: extensão *Live Server* do VS Code) e abra `index.html`.
- **Vercel:** importe a pasta do projeto como site estático (Framework: *Other*, sem comando de build). A raiz já tem `index.html`.
- Login de teste: **admin / 123** (ou **user / 123**). Também dá para criar conta pela tela de login.

## Estrutura

```
index.html                         → redireciona para o Início
assets/css/style.css               → CSS ÚNICO de todas as telas
assets/js/login.js                 → login (protege todas as páginas)
modulos/
  login/login.html                 → tela de login + cadastro de usuário
  login/index.html                 → Perfil (dados do usuário, sair, usuários)
  inicio/                          → Início (resumo + atalhos)
  Apresentacao-Gastos-Lucas/       → Planejamento (visão mensal + pesquisa)
  Crud-Gastos-KauanG/              → Gastos do mês (adicionar/editar/excluir)
  apresentacao-Contas-KauanG/      → Contas e vencimentos
  Apresentacao-Metas-Maria/        → Suas metas (busca, filtro, detalhes)
  Crud-Metas-KauanB/               → Criar meta
  Apresentacao-Cursos-Lucas/       → Cursos financeiros (vitrine)
  Crud-Cursos-Maria/               → Gerenciar cursos (administração)
```

Todas as páginas ficam no mesmo nível (`modulos/<pasta>/`), então os links entre elas são sempre `../<pasta>/<arquivo>.html`.

## Dados (localStorage) — referência para a migração ao banco

| Chave                    | Quem grava                     | Quem lê                          | Formato |
|--------------------------|--------------------------------|----------------------------------|---------|
| `gastos`                 | Gastos do mês, Planejamento (exemplos) | Planejamento, Início     | `{ id, categoria, valor (reais), data "AAAA-MM-DD", descricao, criadoEm }` |
| `contas`                 | Contas                         | Contas, Início                   | `{ id, nome, valor, data "AAAA-MM-DD", status "pendente"/"paga" }` |
| `metas`                  | Criar meta, Suas metas (exemplos) | Suas metas, Criar meta, Início | `{ id, nome, valorAcumulado, valorDesejado, prazo "AAAA-MM-DD" }` |
| `cursos_financeiros_v2`  | Gerenciar cursos               | Gerenciar cursos, Cursos (só "Publicado") | `{ id, nome, descricao, categoria, nivel, cargaHoraria, instrutor, status, modulos[] }` |
| `financas_cursos`        | Cursos (exemplos)              | Cursos                           | `{ id, titulo, descricao, categoriaId, progresso, icone }` |
| `db_usuarios`            | login.js                       | login.js, Perfil                 | `{ id, login, senha, nome, email }` |
| `usuarioCorrente` (sessionStorage) | login.js             | todas                            | `{ id, login, nome, email }` |

Ao ligar o banco, troque as funções de leitura/gravação de cada módulo (`lerGastos/salvarGastos`, `carregarContas/salvarContas`, `lerMetas/salvarMetas`, `persistir` em cursos, e as funções do `login.js`) por chamadas `fetch` à API. O resto do código não precisa mudar.

> Atenção: as senhas ficam em texto puro no navegador apenas nesta fase. No banco, guarde-as com hash.
