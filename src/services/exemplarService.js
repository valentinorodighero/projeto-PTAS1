import * as exemplarModel from "../models/exemplar.model.js";

function paraFormatoApi(documento) {
  if (!documento) return null;
  const { _id, ...dados } = documento;
  return {
    id: _id.toString(),
    ...dados
  };
}

export async function listarExemplares() {
    const exemplares = await exemplarModel.buscarTodas();
    return exemplares.map(paraFormatoApi);
}

export async function listarDisponiveis() {
    const exemplares = await exemplarModel.buscarDisponiveis();
    return exemplares.map(paraFormatoApi);
}

export async function buscarExemplarPorId(id) {
  const idNumerico = Number(id);
  const documento = await exemplarModel.buscarPorId(idNumerico);
  return paraFormatoApi(documento);
}

export async function criarExemplar(dados) {

    const todosExemplares = await exemplarModel.buscarTodas();
    const maiorId = Math.max(...todosExemplares.map(i => i.id), 0);

    const novoExemplar = {
        id: maiorId + 1,

        livro_id:
            Number(dados.livro_id),

        edicao_id:
            Number(dados.edicao_id),

        status: dados.status,
        DatAdqui: dados.DatAdqui,
        loc: dados.loc,
        COD: dados.COD
    };

    await exemplarModel.inserir(novoExemplar);

    return novoExemplar;
}

export async function atualizarExemplar(id, dados) {
  const idNumerico = Number(id);
  const { status, loc } = dados;

  const camposAtualizados = {};
  if (status && typeof status === "string" && status.trim() !== "") {
    camposAtualizados.status = status.trim();
  }
  if (loc && typeof loc === "string" && loc.trim() !== "") {
    camposAtualizados.loc = loc.trim();
  }

  // Se nenhum campo válido foi enviado, retorna null ou trata no controller
  if (Object.keys(camposAtualizados).length === 0) {
    throw new Error("Informe ao menos o status ou a localização (loc) válida para atualizar.");
  }

  const sucesso = await exemplarModel.atualizar(idNumerico, camposAtualizados);
  if (!sucesso) return null;

  return buscarExemplarPorId(idNumerico);
}

export async function deletarExemplar(id) {
  const idNumerico = Number(id);
  const exemplar = await exemplarModel.buscarPorId(idNumerico);

  if (!exemplar) {
    return {
      status: 404,
      erro: "Exemplar não encontrado"
    };
  }

  if (exemplar.status === "indisponível") {
    return {
      status: 400,
      erro: "Não é possível excluir um exemplar que está indisponível ou emprestado"
    };
  }

  await exemplarModel.remover(idNumerico);

  return { exemplarRemovido: paraFormatoApi(exemplar) };
}