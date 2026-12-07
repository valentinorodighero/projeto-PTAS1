// src/models/exemplar.model.js
import { obterBanco } from '../config/database.js';

function colecao() {
  return obterBanco().collection('Exemplares');
}

export async function buscarDisponiveis() {
  return colecao().find({ status: "disponível" }).toArray();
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

// Busca todos os exemplares de um livro_id numérico específico
export async function buscarPorLivroId(livroId) {
  const livroIdNumerico = Number(livroId);
  if (isNaN(livroIdNumerico)) {
    return [];
  }
  return colecao().find({ livro_id: livroIdNumerico }).toArray();
}

// Busca apenas os exemplares disponíveis de um livro_id (usado no service de livros)
export async function buscarDisponiveisPorLivroId(livroId) {
  const livroIdNumerico = Number(livroId);
  if (isNaN(livroIdNumerico)) {
    return [];
  }
  return colecao()
    .find({
      livro_id: livroIdNumerico,
      status: "disponível"
    })
    .toArray();
}

export async function inserir(exemplar) {
  const resultado = await colecao().insertOne(exemplar);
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