// src/models/emprestimo.model.js
import { obterBanco } from '../config/database.js';

// Atalho para a coleção "Emprestimos"
function colecao() {
  return obterBanco().collection('Emprestimos');
}

// Busca todos os empréstimos cadastrados
export async function buscarTodas() {
  return colecao().find().toArray();
}

// Busca um empréstimo específico pelo seu "id" numérico de negócio
export async function buscarPorId(id) {
  const idNumerico = Number(id);
  if (isNaN(idNumerico)) {
    return null;
  }
  return colecao().findOne({ id: idNumerico });
}

// Busca todos os empréstimos de um leitor específico
export async function buscarPorLeitorId(leitorId) {
  const idNumerico = Number(leitorId);
  if (isNaN(idNumerico)) {
    return [];
  }
  return colecao().find({ leitor_id: idNumerico }).toArray();
}

// Busca todos os empréstimos com status "em andamento"
export async function buscarPendentes() {
  return colecao().find({ status: "em andamento" }).toArray();
}

// Insere um novo empréstimo no banco de dados
export async function inserir(emprestimo) {
  const resultado = await colecao().insertOne(emprestimo);
  return resultado.insertedId;
}

// Atualiza os campos permitidos de um empréstimo filtrando pelo id numérico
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

// Remove um empréstimo do banco com base no id numérico
export async function remover(id) {
  const idNumerico = Number(id);
  if (isNaN(idNumerico)) {
    return false;
  }
  const resultado = await colecao().deleteOne({ id: idNumerico });
  return resultado.deletedCount > 0;
}