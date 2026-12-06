import * as livroService from "../services/livroServices.js";

// GET /livro
export async function listarLivros(req, res) {
  try{
    const livros = await livroService.listarLivros(req.query);
    res.status(200).json(livros);

  } catch (error) {
    res.status(500).json({ erro: "Erro ao listar livros" });
  }
}

// GET /livro/:id
export async function buscarLivroPorId(req, res) {
  try{
    const id = Number(req.params.id);
  
    const livro = await livroService.buscarLivroPorId(id);
  
    if (!livro) {
      return res.status(404).json({
        erro: "Livro não encontrado",
      });
    }
  
    res.status(200).json(livro);
  } catch (error){
    console.error(error);
    res.status(500).json({erro: "Erro interno ao buscar o livro"})
  }
}

// GET /livro/:id/detalhes
export async function buscarDetalhesLivro(req, res) {
  try{
    const id = Number(req.params.id);
  
    const detalhes =  await livroService.buscarDetalhesLivro(id);
  
    if (!detalhes) {
      return res.status(404).json({
        erro: "Livro não encontrado",
      });
    }
  
    res.status(200).json(detalhes);
  } catch (error){
    console.error(error);
    res.status(500).json({erro: "Erro interno ao buscar os detalhes do livro"})
  }
}

// GET /livro/:id/disponibilidade
export async function buscarDisponibilidadeLivro(req, res) {
  try{
    const id = Number(req.params.id);
  
    const disponibilidade = await livroService.buscarDisponibilidadeLivro(id);
  
    if (!disponibilidade) {
      return res.status(404).json({
        erro: "Livro não encontrado",
      });
    }
  
    res.status(200).json(disponibilidade);
  } catch (error){
    console.error(error);
    res.status(500).json({erro: "Erro interno ao buscar a disponibilidade do livro"})
  }
}

// POST /livro
export async function criarLivro(req, res) {
  try{
    const novoLivro = await livroService.criarLivro(req.body);
  
    res.status(201).json(novoLivro);
  } catch (error){
    console.error(error);
    res.status(500).json({erro: "Erro interno ao criar o livro"})
  }
}

// PATCH /livro/:id
export async function atualizarLivro(req, res) {
  try{
    const id = Number(req.params.id);
  
    const livroAtualizado = await livroService.atualizarLivro(id, req.body);
  
    if (!livroAtualizado) {
      return res.status(404).json({
        erro: "Livro não encontrado",
      });
    }
  
    res.status(200).json({
      mensagem: "Livro atualizado com sucesso",
      livro: livroAtualizado,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ erro: "Erro interno ao atualizar o livro" });
  }
}

// DELETE /livro/:id
export async function deletarLivro(req, res) {
  try {
    const id = Number(req.params.id);
    const resultado = await livroService.deletarLivro(id);

  if (resultado.erro) {
    return res.status(resultado.status).json({
      erro: resultado.erro,
    });
  }

  res.status(200).json({
    mensagem: "Livro excluído com sucesso",
    livroRemovido: resultado.livroRemovido,
  });
  } catch (error) {
    console.error(error);
    res.status(500).json({ erro: "Erro interno ao excluir o livro" });
  }
}
