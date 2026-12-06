import * as leitorModel from "../models/leitor.model.js"

function paraFormatoApi(documento) {
  if (!documento) return null;
  const { _id, ...dados } = documento;
  return {
    id: _id.toString(),
    ...dados
  };
}

// GET /leitores
export async function listarLeitores() {
    const leitores = await leitorModel.buscarTodas();
    return leitores.map(paraFormatoApi);
}

// GET /leitores/:id
export async function buscarLeitorPorId(id) {
    const idNumerico = Number(id);
    const documento = await leitorModel.buscarPorId(idNumerico);
    return paraFormatoApi(documento)
}

// POST /leitores
export async function criarLeitor(dados) {

    const todosLeitores = await leitorModel.buscarTodas();

    const novoLeitor = {
        id:
            Math.max(...todosLeitores.map(leitor => leitor.id)) + 1,

        nome: dados.nome,
        email: dados.email,
        telefone: dados.telefone,

        // todo leitor novo começa sem multa
        multa: 0
    };

    await leitorModel.inserir(novoLeitor);

    return novoLeitor;
}

// PUT /leitores/:id
export async function atualizarLeitor(id, dados) {

    const idNumerico = Number(id);
    const leitor = await leitorModel.buscarPorId(idNumerico);

    if (!leitor) {
        return null;
    }

    const camposAtualizados = {};

    if (dados.nome) camposAtualizados.nome = dados.nome.trim();
    if (dados.email) camposAtualizados.email = dados.email.trim();
    if (dados.telefone) camposAtualizados.telefone = dados.telefone.trim();
    if (dados.multa !== undefined) camposAtualizados.multa = Number(dados.multa);

    await leitorModel.atualizar(idNumerico, camposAtualizados);

    const leitorAtualizado = await leitorModel.buscarPorId(idNumerico);
    return paraFormatoApi(leitorAtualizado);
}

// DELETE /leitores/:id
export async function deletarLeitor(id) {
    const idNumerico = Number(id);
    const leitor = await leitorModel.buscarPorId(idNumerico);

    if (!leitor) {
        return {
            status: 404,
            erro: "Leitor não encontrado"
        };
    }

    await leitorModel.remover(idNumerico);
    return {
        leitorRemovido: paraFormatoApi(leitor)
    };
} 