import * as exemplarModel from "../models/exemplar.model.js";

export async function alterarStatusExemplar(
    req,
    res,
    next
) {

    const exemplarId = Number(req.body.exemplar_id);

    const exemplar = await exemplarModel.buscarPorId(exemplarId);

    if (!exemplar) {
        return res.status(404).json({
            erro: "Exemplar não encontrado"
        });
    }

    await exemplarModel.atualizar(exemplarId, {
        status: "indisponível"
    });

    next();
}