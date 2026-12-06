// src/services/edicaoService.js
import * as edicaoModel from "../models/edicao.model.js";
import * as exemplarModel from "../models/exemplar.model.js";

// Helper para converter o documento do MongoDB para o formato da API
function paraFormatoApi(documento){
  if(!documento) return null;
  const {_id, ...dados} = documento;
  return {
    id: _id.toString(),
    ...dados
  }
}

export async function listarEdicoes() {
  const edicoes = await edicaoModel.buscarTodas();
  return edicoes.map(paraFormatoApi);
}

export async function buscarEdicaoPorISBN(isbn) {
  const todas = await edicaoModel.buscarTodas();
  const edicao = todas.find(i => i.ISBN === isbn);
  return paraFormatoApi(edicao);
}

export async function criarEdicao(dados) {
  const livroIdNumerico = Number(dados.livro_id);
  const todasEdicoes = await edicaoModel.buscarTodas();
  const maiorId = todasEdicoes.length > 0 ? Math.max(...todasEdicoes.map(i => i.id)) : 100;

  const novaEdicao = {
    id: maiorId + 1,
    livro_id: livroIdNumerico,
    ISBN: dados.ISBN,
    editora: dados.editora,
    Datpub: dados.Datpub,
    idioma: dados.idioma,
    edicao: dados.edicao,
  };

  await edicaoModel.inserir(novaEdicao);

  return novaEdicao;
}

export async function deletarEdicao(id) {
  const idNumerico = Number(id);
  const edicao = await edicaoModel.buscarPorId(idNumerico);

  if (!edicao) {
    return {
      status: 404,
      erro: "Edição não encontrada",
    };
  }

  // Verifica se existem exemplares associados a esta edição
  const exemplares = await exemplarModel.buscarPorLivroId(edicao.livro_id);
  const possuiExemplar = exemplares.some(i => i.edicao_id === idNumerico);

  if (possuiExemplar) {
    return {
      status: 400,
      erro: "Não é possível excluir a edição, pois ela possui exemplares associados",
    };
  }

  await edicaoModel.remover(idNumerico);

  return { edicaoRemovida: paraFormatoApi(edicao) };
}