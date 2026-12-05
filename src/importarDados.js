import 'dotenv/config';

import { conectar, obterBanco } from "./config/database.js";
import {
  Livro,
  Edicao,
  Exemplar,
  leitores,
  Emprestimos
} from "./services/data.js";

await conectar();

const db = obterBanco();

await db.collection("Livros").insertMany(Livro);
await db.collection("Edicoes").insertMany(Edicao);
await db.collection("Exemplares").insertMany(Exemplar);
await db.collection("Leitores").insertMany(leitores);
await db.collection("Emprestimos").insertMany(Emprestimos);

console.log("Dados importados com sucesso");

process.exit();