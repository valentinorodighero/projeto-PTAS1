// src/services/emprestimoService.js
import * as emprestimoModel from "../models/emprestimo.model.js";
import * as exemplarModel from "../models/exemplar.model.js";
import * as livroModel from "../models/livros.model.js";
import * as leitorModel from "../models/leitor.model.js";

// Helper para converter o documento do MongoDB para o formato da API
function paraFormatoApi(documento) {
  if (!documento) return null;
  const { _id, ...dados } = documento;
  return {
    id: _id.toString(),
    ...dados
  };
}

// GET /emprestimos
export async function listarEmprestimos() {
  const emprestimos = await emprestimoModel.buscarTodas();
  return emprestimos.map(paraFormatoApi);
}

// GET /emprestimos/leitor/:id
export async function buscarEmprestimosLeitor(id) {
  const leitorIdNumerico = Number(id);
  const leitor = await leitorModel.buscarPorId(leitorIdNumerico);

  if (!leitor) {
    return {
      status: 404,
      erro: "Leitor não encontrado"
    };
  }

  const emprestimos = await emprestimoModel.buscarPorLeitorId(leitorIdNumerico);

  return {
    emprestimos: emprestimos.map(paraFormatoApi)
  };
}

// GET /emprestimos/pendentes
export async function listarPendentes() {
  const pendentes = await emprestimoModel.buscarPendentes();
  return pendentes.map(paraFormatoApi);
}

// Validação completa do empréstimo
export async function validarEmprestimo(leitor_id, exemplar_id) {
  const leitorIdNumerico = Number(leitor_id);
  const exemplarIdNumerico = Number(exemplar_id);

  const exemplar = await exemplarModel.buscarPorId(exemplarIdNumerico);

  if (!exemplar) {
    return {
      status: 404,
      erro: "Exemplar não encontrado"
    };
  }

  const livro = await livroModel.buscarPorId(exemplar.livro_id);

  if (livro && livro.tipo && livro.tipo.toLowerCase() === "enciclopédia") {
    return {
      status: 400,
      erro: "Enciclopédias não podem ser emprestadas"
    };
  }

  const leitor = await leitorModel.buscarPorId(leitorIdNumerico);

  if (!leitor) {
    return {
      status: 404,
      erro: "Leitor não encontrado"
    };
  }

  const emprestimosLeitor = await emprestimoModel.buscarPorLeitorId(leitorIdNumerico);
  const emprestimosAtivos = emprestimosLeitor.filter(
    i => i.status === "em andamento"
  );

  if (emprestimosAtivos.length >= 3) {
    return {
      status: 400,
      erro: "Você já atingiu o limite de livros alugados"
    };
  }

  if (leitor.multa > 0) {
    return {
      status: 400,
      erro: "Leitor com multa em aberto"
    };
  }

  return {
    sucesso: true
  };
}

// Verifica atrasos e gera multa no banco
export async function verificarAtrasos(leitor_id) {
  const leitorIdNumerico = Number(leitor_id);
  const leitor = await leitorModel.buscarPorId(leitorIdNumerico);

  if (!leitor) {
    return {
      status: 404,
      erro: "Leitor não encontrado"
    };
  }

  const hoje = new Date();
  const emprestimosLeitor = await emprestimoModel.buscarPorLeitorId(leitorIdNumerico);

  const emprestimoAtrasado = emprestimosLeitor.find(
    i => i.status === "em andamento" && hoje > new Date(i.data_devolucao)
  );

  if (emprestimoAtrasado) {
    const multa = 15;
    const novaMultaTotal = (leitor.multa || 0) + multa;

    // Salva a multa atualizada do leitor no MongoDB
    await leitorModel.atualizar(leitorIdNumerico, { multa: novaMultaTotal });

    return {
      status: 400,
      erro: "Você possui empréstimos atrasados",
      multaGerada: multa,
      multaTotal: novaMultaTotal
    };
  }

  return {
    sucesso: true
  };
}

// POST /emprestimos
export async function criarEmprestimo(leitor_id, exemplar_id) {
  const leitorIdNumerico = Number(leitor_id);
  const exemplarIdNumerico = Number(exemplar_id);

  const validacao = await validarEmprestimo(leitorIdNumerico, exemplarIdNumerico);
  if (!validacao.sucesso) {
    return validacao;
  }

  const atraso = await verificarAtrasos(leitorIdNumerico);
  if (!atraso.sucesso) {
    return atraso;
  }

  // Garante que o status do exemplar esteja como "indisponível" no MongoDB
  await exemplarModel.atualizar(exemplarIdNumerico, { status: "indisponível" });

  const dataEmprestimo = new Date();
  const dataDevolucao = new Date(dataEmprestimo);
  dataDevolucao.setDate(dataDevolucao.getDate() + 7);

  // Calcula o próximo ID numérico sequencial (base 400 como nos dados originais)
  const todosEmprestimos = await emprestimoModel.buscarTodas();
  const maiorId = todosEmprestimos.length > 0 ? Math.max(...todosEmprestimos.map(i => i.id)) : 400;

  const novoEmprestimo = {
    id: maiorId + 1,
    leitor_id: leitorIdNumerico,
    exemplar_id: exemplarIdNumerico,
    data_emprestimo: dataEmprestimo.toISOString().slice(0, 10),
    data_devolucao: dataDevolucao.toISOString().slice(0, 10),
    status: "em andamento"
  };

  await emprestimoModel.inserir(novoEmprestimo);

  return {
    sucesso: true,
    emprestimo: novoEmprestimo
  };
}

// PATCH /emprestimos/:id/devolver
export async function devolverEmprestimo(id) {
  const idNumerico = Number(id);
  const emprestimo = await emprestimoModel.buscarPorId(idNumerico);

  if (!emprestimo) {
    return {
      status: 404,
      erro: "Empréstimo não encontrado"
    };
  }

  if (emprestimo.status === "devolvido") {
    return {
      status: 400,
      erro: "Empréstimo já foi devolvido"
    };
  }

  // Atualiza o status do empréstimo para "devolvido" no MongoDB
  await emprestimoModel.atualizar(idNumerico, { status: "devolvido" });

  // Libera o exemplar de volta para "disponível" no MongoDB
  const exemplar = await exemplarModel.buscarPorId(emprestimo.exemplar_id);
  if (exemplar) {
    await exemplarModel.atualizar(emprestimo.exemplar_id, { status: "disponível" });
  }

  const emprestimoAtualizado = await emprestimoModel.buscarPorId(idNumerico);

  return {
    sucesso: true,
    emprestimo: paraFormatoApi(emprestimoAtualizado)
  };
}