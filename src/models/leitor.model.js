// src/models/tarefas.model.js
// Model: é a única camada que fala com o MongoDB, usando as funções do driver
// (find, insertOne, updateOne, deleteOne...). O service chama estas funções e cuida das regras de negócio.
import { obterBanco } from '../config/database.js';

// Atalho para a coleção "tarefas". Cada documento dela é uma tarefa.
function colecao() {
  return obterBanco().collection('Leitores');
}

export async function buscarTodas() {
  // mongosh: db.tarefas.find()
  return colecao().find().toArray();
}

export async function buscarPorId(id) {
  const idNumerico = Number(id);
  if (isNaN(idNumerico)) {
    return null;
  }
  return colecao().findOne({ id: idNumerico });
}

export async function inserir(leitor) {
  // mongosh: db.leitores.insertOne({ titulo: "Estudar", concluida: false })
  const resultado = await colecao().insertOne(leitor);
  return resultado.insertedId;
}

// O service decide quais campos podem ser alterados. Esta função só repassa esses campos.
export async function atualizar(id, campos) {
  const idNumerico = Number(id);
  if (isNaN(idNumerico)) {
    return false;
  }
  // mongosh: db.tarefas.updateOne({ _id: ObjectId("65f1c2a9e4b0a1b2c3d4e5f6") }, { $set: { concluida: true } })
  const resultado = await colecao().updateOne(
    { id: idNumerico },
    { $set: campos }
  );
  return resultado.matchedCount > 0;
}

export async function remover(id) {
  const idNumerico = Number(id);
  if (isNaN(idNumerico)) {
    return false;
  }
  // mongosh: db.tarefas.deleteOne({ _id: ObjectId("65f1c2a9e4b0a1b2c3d4e5f6") })
  const resultado = await colecao().deleteOne(
    { id: idNumerico });
  return resultado.deletedCount > 0;
}