import * as leitorService from "../services/leitorService.js";

// GET /leitores
export async function listarLeitores(req, res) {

    const leitores = await
        leitorService.listarLeitores();

    res.status(200).json(leitores);
}

// GET /leitores/:id
export async function buscarLeitorPorId(
    req,
    res
) {

    const id =
        Number(req.params.id);

    const leitor = await
        leitorService.buscarLeitorPorId(
            id
        );

    if (!leitor) {

        return res.status(404).json({
            erro: "Leitor não encontrado"
        });
    }

    res.status(200).json(leitor);
}

// POST /leitores
export async function criarLeitor(
    req,
    res
) {

    const novoLeitor = await
        leitorService.criarLeitor(
            req.body
        );

    res.status(201).json(
        novoLeitor
    );
}

// PUT /leitores/:id
export async function atualizarLeitor(
    req,
    res
) {

    const id =
        Number(req.params.id);

    const leitorAtualizado = await
        leitorService.atualizarLeitor(
            id,
            req.body
        );

    if (!leitorAtualizado) {

        return res.status(404).json({
            erro: "Leitor não encontrado"
        });
    }

    res.status(200).json(
        leitorAtualizado
    );
}

// DELETE /leitores/:id
export async function deletarLeitor(
    req,
    res
) {

    const id =
        Number(req.params.id);

    const resultado = await
        leitorService.deletarLeitor(
            id
        );

    if (resultado.erro) {

        return res.status(
            resultado.status
        ).json({
            erro: resultado.erro
        });
    }

    res.status(200).json({
        mensagem:
            "Leitor removido com sucesso",

        leitorRemovido:
            resultado.leitorRemovido
    });
}