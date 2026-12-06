// src/models/livros.model.js
import { obterBanco } from '../config/database.js';

// Atalho para a coleção "Livros"
function colecao() {
  return obterBanco().collection('Livros');
}

// Busca todos os livros cadastrados na coleção
export async function buscarTodas() {
  return colecao().find().toArray();
}

// Busca um livro específico pelo seu "id" numérico de negócio
export async function buscarPorId(id) {
  // Como estamos usando o id numérico, convertemos para Number por segurança
  const idNumerico = Number(id);
  if (isNaN(idNumerico)) {
    return null;
  }
  return colecao().findOne({ id: idNumerico });
}

// Insere um novo livro no banco de dados
export async function inserir(livro) {
  const resultado = await colecao().insertOne(livro);
  return resultado.insertedId;
}

// Atualiza os campos permitidos de um livro filtrando pelo id numérico
export async function atualizar(id, campos) {
  const idNumerico = Number(id);
  if (isNaN(idNumerico)) {
    return false;
  }
  const resultado = await colecao().updateOne(
    { id: idNumerico }, 
    { $set: campos }
  );
  return resultado.matchedCount > 0;
}

// Remove um livro do banco com base no id numérico
export async function remover(id) {
  const idNumerico = Number(id);
  if (isNaN(idNumerico)) {
    return false;
  }
  const resultado = await colecao().deleteOne({ id: idNumerico });
  return resultado.deletedCount > 0;
}