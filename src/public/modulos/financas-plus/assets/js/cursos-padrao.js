// ==========================================================================
// CURSOS PADRÃO — aparecem para TODOS os usuários, em qualquer aparelho.
//
// Sem banco de dados, o que o administrador cadastra em "Gerenciar cursos"
// fica salvo só no navegador dele. Para um curso valer para todo mundo,
// coloque-o nesta lista (mesmo formato dos cursos do painel) e publique de novo.
// Use sempre ids únicos e fixos (ex.: "padrao-3").
// ==========================================================================
window.CURSOS_PADRAO = [
  {
    id: 'padrao-1',
    nome: 'Controle de gastos na prática',
    descricao: 'Aprenda a registrar e acompanhar suas despesas mês a mês.',
    categoria: 'Orçamento',
    nivel: 'Iniciante',
    cargaHoraria: 2,
    instrutor: 'Equipe FINANÇAS+',
    status: 'Publicado',
    modulos: [
      {
        id: 'padrao-1-m1',
        nome: 'Conhecendo seus gastos',
        aulas: [
          { id: 'padrao-1-m1-a1', nome: 'Gastos fixos e variáveis', formato: 'Texto', conteudo: 'Gastos fixos se repetem todo mês (aluguel, internet). Variáveis mudam (lazer, mercado). Liste os dois tipos.' },
          { id: 'padrao-1-m1-a2', nome: 'Onde seu dinheiro vai', formato: 'Texto', conteudo: 'Registre cada gasto por uma semana, com categoria e valor, para enxergar o padrão.' }
        ]
      },
      {
        id: 'padrao-1-m2',
        nome: 'Montando o orçamento',
        aulas: [
          { id: 'padrao-1-m2-a1', nome: 'Definindo limites por categoria', formato: 'Texto', conteudo: 'Some seus gastos e defina um teto para cada categoria, sempre abaixo da sua renda mensal.' }
        ]
      }
    ]
  },
  {
    id: 'padrao-2',
    nome: 'Primeira reserva de emergência',
    descricao: 'Passo a passo para guardar o equivalente a alguns meses de despesas.',
    categoria: 'Economia',
    nivel: 'Iniciante',
    cargaHoraria: 1,
    instrutor: 'Equipe FINANÇAS+',
    status: 'Publicado',
    modulos: [
      {
        id: 'padrao-2-m1',
        nome: 'Por que ter uma reserva',
        aulas: [
          { id: 'padrao-2-m1-a1', nome: 'Imprevistos acontecem', formato: 'Texto', conteudo: 'A reserva evita dívidas quando surge um gasto inesperado, como conserto ou problema de saúde.' }
        ]
      },
      {
        id: 'padrao-2-m2',
        nome: 'Como montar a sua',
        aulas: [
          { id: 'padrao-2-m2-a1', nome: 'Quanto guardar', formato: 'Texto', conteudo: 'Calcule suas despesas essenciais mensais e multiplique pelo número de meses que deseja cobrir.' },
          { id: 'padrao-2-m2-a2', nome: 'Guardando todo mês', formato: 'Texto', conteudo: 'Separe um valor assim que receber, antes de gastar. Crie uma meta no FINANÇAS+ para acompanhar.' }
        ]
      }
    ]
  }
];
