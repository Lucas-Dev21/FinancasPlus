# Arquitetura da solução

<span style="color:red">Pré-requisitos: <a href="05-Projeto-interface.md"> Projeto de interface</a></span>

Definição de como o software é estruturado em termos dos componentes que fazem parte da solução e do ambiente de hospedagem da aplicação.

![Arquitetura da solução](images/exemplo-arquitetura.png)

## Funcionalidades

Esta seção apresenta as funcionalidades da solução.

##### Funcionalidade 1 - Login, cadastro de usuário e perfil
 
Permite entrar no sistema, criar uma nova conta e consultar os dados da conta logada. Páginas internas redirecionam para o login quando não há usuário autenticado.
 
* **Estrutura de dados:** [Usuários](#estrutura-de-dados---usuários)
* **Instruções de acesso:**
  * Abra o site; a página inicial leva à tela de login;
  * Informe login e senha e clique em "Entrar" (usuário de teste: admin / 123);
  * Para criar uma conta, clique em "Criar conta", preencha os dados e salve;
  * Para ver os dados da conta ou sair, use "Perfil" no menu inferior.
![Tela de funcionalidade](images/login.png)
![Tela de funcionalidade](images/perfil.png)

##### Funcionalidade 2 - Início e renda mensal
 
Apresenta o resumo do mês (gastos do mês, contas a pagar e quantidade de metas), atalhos para as demais telas e o cadastro da renda mensal do usuário. A renda informada é usada no Planejamento para calcular o saldo.
 
* **Estrutura de dados:** [Renda mensal](#estrutura-de-dados---renda-mensal)
* **Instruções de acesso:**
  * Efetue o login (a tela de Início é a primeira exibida);
  * No bloco "Renda mensal", digite o valor e clique em "Salvar renda".
![Tela de funcionalidade](images/dashboard.png)

##### Funcionalidade 3 - Gastos do mês (cadastro de gastos)
 
Permite incluir, alterar e excluir gastos, navegando entre os meses. Mostra o total gasto no mês e exige categoria, valor, data e descrição válidos.
 
* **Estrutura de dados:** [Gastos](#estrutura-de-dados---gastos)
* **Instruções de acesso:**
  * Efetue o login;
  * Em "Planejamento", clique em "Editar gastos do mês" (ou use o atalho "Gastos do mês" no Início);
  * Clique em "Adicionar gasto" para incluir, no lápis para editar e no "x" para excluir.
![Tela de funcionalidade](images/gastos.png)

##### Funcionalidade 4 - Planejamento (visão mensal dos gastos)
 
Exibe a receita, as despesas e o saldo do mês e lista os gastos com pesquisa por texto, filtro por categoria e ordenação. Os gastos vêm do cadastro de gastos, e a receita vem da renda mensal informada no Início.
 
* **Estrutura de dados:** [Gastos](#estrutura-de-dados---gastos) e [Renda mensal](#estrutura-de-dados---renda-mensal)
* **Instruções de acesso:**
  * Efetue o login;
  * Escolha "Planejamento" no menu inferior;
  * Use os campos "Pesquisar", "Categoria" e "Ordenar por" para localizar gastos.
![Tela de funcionalidade](images/planejamento.png)

##### Funcionalidade 5 - Contas e vencimentos
 
Lista as contas a pagar com busca, filtro por situação (todas, pendentes e pagas), ordenação, destaque para contas vencidas e botão para marcar como paga ou desfazer. Mostra o total a pagar e o progresso de contas pagas. A tela consulta a BrasilAPI para identificar feriados e, se a consulta falhar, continua funcionando normalmente.
 
* **Estrutura de dados:** [Contas](#estrutura-de-dados---contas)
* **Instruções de acesso:**
  * Efetue o login;
  * Escolha "Contas" no menu inferior;
  * Use "Marcar como paga" no card da conta.
![Tela de funcionalidade](images/contas-vencimentos.png)

##### Funcionalidade 6 - Metas (visualização, criação e exclusão)
 
Permite acompanhar o progresso de metas financeiras com busca por nome, filtro por situação (em andamento e concluídas) e ordenação por progresso, nome ou prazo. É possível ver os detalhes, criar novas metas e excluir metas existentes, tanto na janela de detalhes quanto na tela "Gerenciar metas".
 
* **Estrutura de dados:** [Metas](#estrutura-de-dados---metas)
* **Instruções de acesso:**
  * Efetue o login;
  * Escolha "Metas" no menu inferior;
  * Clique em "Detalhes" para ver ou excluir uma meta;
  * Clique em "+ Criar nova meta" para cadastrar; na tela "Gerenciar metas" cada card também tem o botão "Excluir".
![Tela de funcionalidade](images/cadastro-metas.png)
![Tela de funcionalidade](images/metas.png)

##### Funcionalidade 7 - Cursos (visualização, estudo e conclusão)
 
Apresenta os cursos publicados com pesquisa, filtro por categoria e ordenação. Ao clicar em "Ver curso", o usuário abre a tela do curso, com descrição, módulos e aulas, e pode marcar o curso como concluído (ou desmarcar). Cursos concluídos passam a exibir 100% e o botão "Revisar". A conclusão é guardada separadamente para cada usuário.
 
* **Estrutura de dados:** [Cursos](#estrutura-de-dados---cursos) e [Cursos concluídos](#estrutura-de-dados---cursos-concluídos)
* **Instruções de acesso:**
  * Efetue o login;
  * Escolha "Cursos" no menu inferior;
  * Clique em "Ver curso" e depois em "Marcar como concluído".
![Tela de funcionalidade](images/visualização-curso.png)

##### Funcionalidade 8 - Gerenciar cursos (somente administrador)
 
Permite ao administrador cadastrar, editar e excluir cursos, com módulos e aulas (texto, link ou outro formato) e definir o status "Rascunho" ou "Publicado". Somente cursos publicados aparecem para os alunos. Usuários comuns não veem o acesso a esta tela e, ao tentar abri-la pelo endereço, são redirecionados para Cursos.
 
* **Estrutura de dados:** [Cursos](#estrutura-de-dados---cursos)
* **Instruções de acesso:**
  * Efetue o login como administrador (admin / 123);
  * Em "Cursos" ou em "Perfil", clique em "Gerenciar cursos";
  * Preencha o formulário, adicione módulos e aulas e salve.
![Tela de funcionalidade](images/cadastro-cursos.png)




## Estruturas de dados
 
Descrição das estruturas de dados utilizadas na solução com exemplos no formato JSON. Nesta fase, cada estrutura é gravada no localStorage do navegador na chave indicada; na migração para o banco, cada uma deve virar uma tabela ou coleção.
 
##### Estrutura de dados - Usuários
 
Registro dos usuários do sistema, utilizado para login e para o perfil. Chave: `db_usuarios`. O campo `perfil` assume `admin` ou `comum`. O usuário logado fica em `usuarioCorrente` (sessionStorage), sem a senha. Nesta fase a senha fica em texto puro apenas para teste; no banco deve ser armazenada com hash.
 
```json
{
  "id": 1,
  "login": "admin",
  "senha": "123",
  "nome": "Administrador do Sistema",
  "email": "admin@financasmais.com",
  "perfil": "admin"
}
```
 
##### Estrutura de dados - Renda mensal
 
Renda mensal informada por cada usuário, em reais. Chave: `renda_mensal_<login>` (por exemplo, `renda_mensal_admin`).
 
```json
4000
```
 
##### Estrutura de dados - Gastos
 
Gastos cadastrados pelo usuário, com valor em reais. Chave: `gastos`.
 
```json
{
  "id": "g_1764849000000",
  "categoria": "Alimentação",
  "valor": 12.75,
  "data": "2026-12-03",
  "descricao": "Padaria",
  "criadoEm": "2026-12-03T14:30:00.000Z"
}
```
 
##### Estrutura de dados - Contas
 
Contas a pagar, com data de vencimento e situação. Chave: `contas`. A situação é `pendente` ou `paga`.
 
```json
{
  "id": 3,
  "nome": "Condomínio",
  "valor": 450,
  "data": "2026-11-28",
  "status": "pendente"
}
```
 
##### Estrutura de dados - Metas
 
Metas financeiras do usuário. Chave: `metas`. O prazo é uma data no formato AAAA-MM-DD.
 
```json
{
  "id": "meta-m4k2x9",
  "nome": "Reserva de emergência",
  "valorAcumulado": 8500,
  "valorDesejado": 10000,
  "prazo": "2026-12-01"
}
```
 
##### Estrutura de dados - Cursos
 
Cursos cadastrados no painel do administrador, com módulos e aulas. Chave: `cursos_financeiros_v2`. Apenas cursos com `status` igual a `Publicado` aparecem na vitrine. A vitrine também possui cursos de exemplo, guardados na chave `financas_cursos`, com os campos `id`, `titulo`, `descricao`, `categoriaId`, `progresso` e `icone`.
 
```json
{
  "id": "curso_1764850000000_ab12c",
  "nome": "Como sair das dívidas",
  "descricao": "Estratégias para negociar e quitar dívidas.",
  "categoria": "Dívidas",
  "nivel": "Iniciante",
  "cargaHoraria": 4,
  "instrutor": "Maria",
  "status": "Publicado",
  "modulos": [
    {
      "id": "modulo_1764850000001_x9y8z",
      "nome": "Primeiros passos",
      "aulas": [
        {
          "id": "aula_1764850000002_q1w2e",
          "nome": "Mapeando suas dívidas",
          "formato": "Texto",
          "conteudo": "Liste todas as dívidas, valores e juros."
        }
      ]
    }
  ]
}
```
 
##### Estrutura de dados - Cursos concluídos
 
Cursos que cada usuário marcou como concluídos, organizados pelo login. Chave: `cursos_concluidos`.
 
```json
{
  "user": ["curso_1764850000000_ab12c", "1"],
  "admin": []
}

### Módulos e APIs
 
Esta seção apresenta os módulos e APIs utilizados na solução. A aplicação não utiliza frameworks nem bibliotecas de JavaScript; todo o código é escrito em HTML, CSS e JavaScript nativos.
 
**Fonts:**
 
* Inter (Google Fonts) - [https://fonts.google.com/specimen/Inter](https://fonts.google.com/specimen/Inter) - fonte de todo o texto da aplicação.
 
**Ícones:**
 
* Ícones em SVG desenhados no próprio código (menu inferior, cards e botões), sem biblioteca externa.
 
**APIs:**
 
* BrasilAPI - Feriados nacionais - [https://brasilapi.com.br/api/feriados/v1/](https://brasilapi.com.br/api/feriados/v1/) - usada na tela de Contas para identificar feriados.
 
**Recursos do navegador:**
 
* localStorage e sessionStorage - persistência dos dados e da sessão do usuário nesta fase;
* Elemento `dialog` - janelas de detalhes, cadastro de usuário e tela do curso;
* Intl (`Intl.NumberFormat` e `toLocaleDateString`) - formatação de moeda e datas em português do Brasil.


## Hospedagem

Explique como a hospedagem e o lançamento da plataforma foram realizados.

> **Links úteis**:
> - [Website com GitHub Pages](https://pages.github.com/)
> - [Programação colaborativa com Repl.it](https://repl.it/)
> - [Getting started with Heroku](https://devcenter.heroku.com/start)
> - [Publicando seu site no Heroku](http://pythonclub.com.br/publicando-seu-hello-world-no-heroku.html)
