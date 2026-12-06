// src/models/edicao.model.js
import { obterBanco } from '../config/database.js';

function colecao() {
  return obterBanco().collection('Edicoes');
}

export async function buscarTodas() {
  return colecao().find().toArray();
}

export async function buscarPorId(id) {
  const idNumerico = Number(id);
  if (isNaN(idNumerico)) {
    return null;
  }
  return colecao().findOne({ id: idNumerico });
}

// Busca todas as edições associadas a um determinado livro_id numérico
export async function buscarPorLivroId(livroId) {
  const livroIdNumerico = Number(livroId);
  if (isNaN(livroIdNumerico)) {
    return [];
  }
  return colecao().find({ livro_id: livroIdNumerico }).toArray();
}

export async function inserir(edicao) {
  const resultado = await colecao().insertOne(edicao);
  return resultado.insertedId;
}

export async function atualizar(id, campos) {
  const idNumerico = Number(id);
  if (isNaN(idNumerico)) {
    return false;
  }
  const resultado = await colecao().updateOne({ id: idNumerico }, { $set: campos });
  return resultado.matchedCount > 0;
}

export async function remover(id) {
  const idNumerico = Number(id);
  if (isNaN(idNumerico)) {
    return false;
  }
  const resultado = await colecao().deleteOne({ id: idNumerico });
  return resultado.deletedCount > 0;
}