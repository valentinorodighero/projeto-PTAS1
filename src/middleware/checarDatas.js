// src/middleware/checarDatas.js
import * as leitorModel from "../models/leitor.model.js";
import * as emprestimoModel from "../models/emprestimo.model.js";

export async function checarDatas(req, res, next) {
  try {
    const leitor_id = Number(req.body.leitor_id);

    if (isNaN(leitor_id)) {
      return res.status(400).json({
        erro: "ID do leitor inválido"
      });
    }

    // Busca o leitor no MongoDB
    const leitor = await leitorModel.buscarPorId(leitor_id);

    if (!leitor) {
      return res.status(404).json({
        erro: "Leitor não encontrado"
      });
    }

    const dataAtual = new Date();

    // Busca todos os empréstimos do leitor no MongoDB
    const emprestimosLeitor = await emprestimoModel.buscarPorLeitorId(leitor_id);
    
    const emprestimosAtivos = emprestimosLeitor.filter(
      i => i.status === "em andamento"
    );

    // Procura por algum empréstimo ativo cuja data de devolução já passou
    const emprestimoAtrasado = emprestimosAtivos.find(i => {
      const dataDevolucao = new Date(i.data_devolucao);
      return dataAtual > dataDevolucao;
    });

    if (emprestimoAtrasado) {
      const multa = 15;
      const multaTotalAtualizada = (leitor.multa || 0) + multa;

      // Atualiza a multa do leitor no banco de dados
      await leitorModel.atualizar(leitor_id, { multa: multaTotalAtualizada });

      return res.status(400).json({
        erro: "Você possui empréstimos atrasados",
        multaGerada: multa,
        multaTotal: multaTotalAtualizada
      });
    }

    next();
  } catch (error) {
    console.error(error);
    res.status(500).json({ erro: "Erro interno ao checar as datas dos empréstimos." });
  }
}