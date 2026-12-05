'use strict';

/* ============================================================
   INÍCIO — resumo das outras telas
   Lê os mesmos dados (localStorage) usados por Gastos, Contas e Metas.
   ============================================================ */

const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

function lerLista(chave) {
  try {
    const dados = JSON.parse(localStorage.getItem(chave));
    return Array.isArray(dados) ? dados : null;
  } catch (erro) {
    return null;
  }
}

function hojeISO() {
  const agora = new Date();
  const mes = String(agora.getMonth() + 1).padStart(2, '0');
  const dia = String(agora.getDate()).padStart(2, '0');
  return agora.getFullYear() + '-' + mes + '-' + dia;
}

function texto(id, valor) {
  document.getElementById(id).textContent = valor;
}

function resumoGastos() {
  const gastos = lerLista(chaveDoUsuario('gastos'));
  if (!gastos) {
    texto('inicio-gastos-texto', 'Nenhum gasto registrado ainda');
    return;
  }
  const prefixo = hojeISO().slice(0, 7);
  const doMes = gastos.filter((g) => typeof g.data === 'string' && g.data.startsWith(prefixo));
  const total = doMes.reduce((soma, g) => soma + (Number(g.valor) || 0), 0);
  texto('inicio-gastos', moeda.format(total));
  texto('inicio-gastos-texto', doMes.length === 1 ? '1 gasto registrado' : `${doMes.length} gastos registrados`);
}

function resumoContas() {
  const contas = lerLista(chaveDoUsuario('contas'));
  if (!contas) {
    texto('inicio-contas-texto', 'Abra a tela de contas');
    return;
  }
  const pendentes = contas.filter((c) => c.status === 'pendente');
  const atrasadas = pendentes.filter((c) => c.data < hojeISO());
  const total = pendentes.reduce((soma, c) => soma + (Number(c.valor) || 0), 0);
  texto('inicio-contas', moeda.format(total));
  texto('inicio-contas-texto', atrasadas.length
    ? `${atrasadas.length} vencida(s)`
    : `${pendentes.length} pendente(s)`);
}

function resumoMetas() {
  const metas = lerLista(chaveDoUsuario('metas'));
  if (!metas) {
    texto('inicio-metas-texto', 'Nenhuma meta cadastrada ainda');
    return;
  }
  const concluidas = metas.filter((m) => Number(m.valorDesejado) > 0 && Number(m.valorAcumulado) >= Number(m.valorDesejado));
  texto('inicio-metas', String(metas.length));
  texto('inicio-metas-texto', `${concluidas.length} concluída(s)`);
}

/* ---------- Renda mensal (usada também no Planejamento) ---------- */
const CHAVE_RENDA = 'renda_mensal_' + (usuarioCorrente.login || '');

function lerRenda() {
  const v = Number(localStorage.getItem(CHAVE_RENDA));
  return Number.isFinite(v) && v > 0 ? v : 0;
}

function mostrarRenda() {
  const renda = lerRenda();
  document.getElementById('renda').value = renda ? renda.toFixed(2) : '';
  texto('renda-info', renda ? `Renda atual: ${moeda.format(renda)}. Ela é usada no Planejamento.` : 'Informe sua renda para calcular o saldo no Planejamento.');
}

document.getElementById('form-renda').addEventListener('submit', (e) => {
  e.preventDefault();
  const valor = Number(document.getElementById('renda').value);
  if (!Number.isFinite(valor) || valor <= 0) {
    texto('erro-renda', 'Informe um valor maior que zero.');
    return;
  }
  texto('erro-renda', '');
  localStorage.setItem(CHAVE_RENDA, String(Math.round(valor * 100) / 100));
  mostrarRenda();
});

function iniciar() {
  mostrarRenda();
  texto('nome-usuario', (usuarioCorrente.nome || '').split(' ')[0]);
  const hoje = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
  texto('data-hoje', hoje.charAt(0).toUpperCase() + hoje.slice(1));

  resumoGastos();
  resumoContas();
  resumoMetas();
}

iniciar();

// Atualiza ao voltar para esta página pelo botão "voltar" do navegador
window.addEventListener('pageshow', (e) => { if (e.persisted) iniciar(); });
