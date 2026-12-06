import * as emprestimoService from "../services/emprestimoService.js";

// GET /emprestimos
export async function listarEmprestimos(req, res) {

    const emprestimos = await
        emprestimoService.listarEmprestimos();

    res.status(200).json(emprestimos);
}

// GET /emprestimos/leitor/:id
export async function buscarEmprestimosLeitor(
    req,
    res
) {

    const id =
        Number(req.params.id);

    const resultado = await
        emprestimoService.buscarEmprestimosLeitor(
            id
        );

    if (resultado.erro) {

        return res.status(
            resultado.status
        ).json({
            erro: resultado.erro
        });
    }

    res.status(200).json(
        resultado.emprestimos
    );
}

// GET /emprestimos/pendentes
export async function listarPendentes(
    req,
    res
) {

    const pendentes = await
        emprestimoService.listarPendentes();

    res.status(200).json(
        pendentes
    );
}

// POST /emprestimo
export async function criarEmprestimo(
    req,
    res
) {

    const {
        leitor_id,
        exemplar_id
    } = req.body;

    const resultado = await
        emprestimoService.criarEmprestimo(
            leitor_id,
            exemplar_id
        );

    if (!resultado.sucesso) {

        return res.status(
            resultado.status
        ).json({
            erro: resultado.erro,
            multaGerada:
                resultado.multaGerada,
            multaTotal:
                resultado.multaTotal
        });
    }

    res.status(201).json(
        resultado.emprestimo
    );
}

// PATCH /emprestimos/:id/devolver
export async function devolverEmprestimo(
    req,
    res
) {

    const id =
        Number(req.params.id);

    const resultado = await
        emprestimoService.devolverEmprestimo(
            id
        );

    if (!resultado.sucesso) {

        return res.status(
            resultado.status
        ).json({
            erro: resultado.erro
        });
    }

    res.status(200).json({
        mensagem:
            "Empréstimo devolvido com sucesso",

        emprestimo:
            resultado.emprestimo
    });
}