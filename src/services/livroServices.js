// src/services/livroServices.js
import * as livroModel from "../models/livros.model.js";
import * as edicaoModel from "../models/edicao.model.js";
import * as exemplarModel from "../models/exemplar.model.js";

// Helper para converter o documento do MongoDB para o formato esperado pela API
function paraFormatoApi(documento) {
  if (!documento) return null;
  const { _id, ...dados } = documento;
  return {
    id: _id.toString(), // Mantém o _id interno convertido para string se necessário, mas preserva o id numérico em 'dados'
    ...dados
  };
}

export async function listarLivros(filtros = {}) {
  const livros = await livroModel.buscarTodas();
  let resultado = livros;

  const {
    titulo,
    autor,
    Ano_lancamento,
    genero,
    tipo
  } = filtros;

  if (titulo) {
    resultado = resultado.filter(i =>
      i.titulo && i.titulo.toLowerCase().includes(titulo.toLowerCase())
    );
  }

  if (autor) {
    resultado = resultado.filter(i =>
      i.autor && i.autor.toLowerCase().includes(autor.toLowerCase())
    );
  }

  if (Ano_lancamento) {
    resultado = resultado.filter(
      i => i.Ano_lancamento == Ano_lancamento
    );
  }

  if (genero) {
    resultado = resultado.filter(i =>
      i.genero && i.genero.toLowerCase().includes(genero.toLowerCase())
    );
  }

  if (tipo) {
    resultado = resultado.filter(i =>
      i.tipo && i.tipo.toLowerCase() === tipo.toLowerCase()
    );
  }

  return resultado.map(paraFormatoApi);
}

export async function buscarLivroPorId(id) {
  const documento = await livroModel.buscarPorId(id);
  return paraFormatoApi(documento);
}

// Função complexa cruzando Livros, Edições e Exemplares do MongoDB
export async function buscarDetalhesLivro(id) {
  const livroIdNumerico = Number(id);
  const livro = await livroModel.buscarPorId(livroIdNumerico);

  if (!livro) return null;

  const edicoes = await edicaoModel.buscarPorLivroId(livroIdNumerico);
  const exemplares = await exemplarModel.buscarPorLivroId(livroIdNumerico);

  return {
    ...paraFormatoApi(livro),
    edicoes,
    exemplares
  };
}

// Função de disponibilidade cruzando Livro e Exemplares
export async function buscarDisponibilidadeLivro(id) {
  const livroIdNumerico = Number(id);
  const livro = await livroModel.buscarPorId(livroIdNumerico);

  if (!livro) return null;

  const disponiveis = await exemplarModel.buscarDisponiveisPorLivroId(livroIdNumerico);

  return {
    livro_id: livroIdNumerico,
    quantidade: disponiveis.length,
    livrosDisponiveis: disponiveis
  };
}

export async function criarLivro(dados) {
  // Busca todos os livros atuais para calcular o próximo id numérico sequencial
  const todosLivros = await livroModel.buscarTodas();
  const maiorId = todosLivros.length > 0 ? Math.max(...todosLivros.map(i => i.id)) : 0;

  const novoLivro = {
    id: maiorId + 1,
    titulo: dados.titulo,
    autor: dados.autor,
    Ano_lancamento: Number(dados.Ano_lancamento),
    genero: dados.genero,
    tipo: dados.tipo
  };

  await livroModel.inserir(novoLivro);

  return novoLivro;
}

export async function atualizarLivro(id, dados) {
  const idNumerico = Number(id);
  const {
    titulo,
    autor,
    Ano_lancamento,
    genero,
    tipo
  } = dados;

  const camposAtualizados = {};
  if (titulo) camposAtualizados.titulo = titulo;
  if (autor) camposAtualizados.autor = autor;
  if (Ano_lancamento) camposAtualizados.Ano_lancamento = Number(Ano_lancamento);
  if (genero) camposAtualizados.genero = genero;
  if (tipo) camposAtualizados.tipo = tipo;

  const sucesso = await livroModel.atualizar(idNumerico, camposAtualizados);
  if (!sucesso) return null;

  return buscarLivroPorId(idNumerico);
}

export async function deletarLivro(id) {
  const idNumerico = Number(id);
  const livro = await livroModel.buscarPorId(idNumerico);

  if (!livro) {
    return {
      status: 404,
      erro: "Livro não encontrado"
    };
  }

  const edicoes = await edicaoModel.buscarPorLivroId(idNumerico);
  const exemplares = await exemplarModel.buscarPorLivroId(idNumerico);

  if (edicoes.length > 0 || exemplares.length > 0) {
    return {
      status: 400,
      erro: "Não é possível excluir o livro, pois ele possui edições ou exemplares associados"
    };
  }

  await livroModel.remover(idNumerico);

  return { livroRemovido: paraFormatoApi(livro) };
}