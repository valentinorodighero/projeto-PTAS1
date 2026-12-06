// src/middleware/validarEmprestimos.js
import * as exemplarModel from "../models/exemplar.model.js";
import * as livroModel from "../models/livros.model.js";
import * as leitorModel from "../models/leitor.model.js";
import * as emprestimoModel from "../models/emprestimo.model.js";

export async function validarEmprestimo(req, res, next) {
  try {
    const { leitor_id, exemplar_id } = req.body;

    // 1. Validação básica de tipo e preenchimento
    if (
      !leitor_id ||
      !exemplar_id ||
      !Number.isInteger(Number(leitor_id)) ||
      !Number.isInteger(Number(exemplar_id))
    ) {
      return res.status(400).json({
        erro: "Todos os campos são obrigatórios e devem ser números"
      });
    }

    const leitorIdNumerico = Number(leitor_id);
    const exemplarIdNumerico = Number(exemplar_id);

    // 2. Verifica se o exemplar existe e está disponível no MongoDB
    const exemplar = await exemplarModel.buscarPorId(exemplarIdNumerico);

    if (!exemplar) {
      return res.status(404).json({
        erro: "Exemplar não encontrado"
      });
    }

    if (exemplar.status !== "disponível") {
      return res.status(400).json({
        erro: "Exemplar não disponível para empréstimo"
      });
    }

    // 3. Verifica se o livro associado não é uma enciclopédia
    const livro = await livroModel.buscarPorId(exemplar.livro_id);

    if (livro && livro.tipo && livro.tipo.toLowerCase() === "enciclopédia") {
      return res.status(400).json({
        erro: "Enciclopédias não podem ser emprestadas"
      });
    }

    // 4. Verifica se o leitor existe e se não possui multas pendentes
    const leitor = await leitorModel.buscarPorId(leitorIdNumerico);

    if (!leitor) {
      return res.status(404).json({
        erro: "Leitor não encontrado"
      });
    }

    if (leitor.multa > 0) {
      return res.status(400).json({
        erro: "Leitor com multa em aberto"
      });
    }

    // 5. Verifica se o leitor já atingiu o limite de 3 empréstimos ativos no banco
    const todosEmprestimos = await emprestimoModel.buscarTodas();
    const emprestimosAtivos = todosEmprestimos.filter(
      i => i.leitor_id === leitorIdNumerico && i.status === "em andamento"
    );

    if (emprestimosAtivos.length >= 3) {
      return res.status(400).json({
        erro: "Você já atingiu o limite de livros alugados"
      });
    }

    next();
  } catch (error) {
    console.error(error);
    res.status(500).json({ erro: "Erro interno ao validar o empréstimo." });
  }
}