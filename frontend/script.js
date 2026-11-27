
const API = "https://sistema-prova-two.vercel.app";

const form = document.getElementById("formQuestao");
const lista = document.getElementById("listaQuestoes");

const campos = [
    "materia",
    "prova",
    "pergunta",
    "alternativaA",
    "alternativaB",
    "alternativaC",
    "alternativaD",
    "alternativaE",
    "gabarito",
    "explicacao"
];

let questoes = [];

function normalizarQuestao(q) {
    return {
        id: String(q.id),
        materia: q.materia || "",
        prova: q.nome_prova || q.prova || "",
        pergunta: q.pergunta || "",
        alternativaA: q.alternativa_a || "",
        alternativaB: q.alternativa_b || "",
        alternativaC: q.alternativa_c || "",
        alternativaD: q.alternativa_d || "",
        alternativaE: q.alternativa_e || "",
        gabarito: q.gabarito || q.resposta_correta || "",
        explicacao: q.explicacao || ""
    };
}

async function carregarQuestoes() {
    try {
        const resposta = await fetch(`${API}/questoes`);

        if (!resposta.ok) {
            throw new Error("Não foi possível carregar as questões.");
        }

        const dados = await resposta.json();
        questoes = dados.map(normalizarQuestao);

        renderizarQuestoes();

    } catch (erro) {
        console.error(erro);
        lista.textContent =
            "Não foi possível conectar ao servidor. Verifique se o backend está funcionando.";
    }
}

function obterDados() {
    const dados = {};

    campos.forEach(campo => {
        dados[campo] =
            document.getElementById(campo).value.trim();
    });

    return dados;
}

function criarElemento(tag, texto, classe) {
    const elemento = document.createElement(tag);
    elemento.textContent = texto;

    if (classe) {
        elemento.className = classe;
    }

    return elemento;
}

function atualizarEstatisticas() {
    document.getElementById("totalQuestoes").textContent =
        questoes.length;

    const materias = new Set(
        questoes.map(q => q.materia.toLowerCase())
    );

    document.getElementById("totalMaterias").textContent =
        materias.size;
}

function atualizarFiltro() {
    const filtro = document.getElementById("filtroMateria");
    const selecionado = filtro.value;

    const materias = [...new Set(
        questoes.map(q => q.materia)
    )].sort();

    filtro.replaceChildren(
        criarElemento("option", "Todas as matérias")
    );

    filtro.options[0].value = "";

    materias.forEach(materia => {
        const opcao = criarElemento("option", materia);
        opcao.value = materia;
        filtro.appendChild(opcao);
    });

    filtro.value = materias.includes(selecionado)
        ? selecionado
        : "";
}

function renderizarQuestoes() {
    lista.replaceChildren();

    const pesquisa = document.getElementById("pesquisa")
        .value.toLowerCase();

    const materiaFiltro = document.getElementById("filtroMateria")
        .value;

    const filtradas = questoes.filter(q => {
        const correspondePesquisa =
            q.pergunta.toLowerCase().includes(pesquisa) ||
            q.materia.toLowerCase().includes(pesquisa) ||
            q.prova.toLowerCase().includes(pesquisa);

        const correspondeMateria =
            !materiaFiltro || q.materia === materiaFiltro;

        return correspondePesquisa && correspondeMateria;
    });

    if (filtradas.length === 0) {
        lista.appendChild(
            criarElemento("p", "Nenhuma questão encontrada.", "vazio")
        );
    }

    filtradas.forEach(q => {
        const card = criarElemento("article", "", "questao-card");

        card.appendChild(criarElemento("h3", q.materia));

        card.appendChild(
            criarElemento("p", "Prova: " + (q.prova || "Não informada"))
        );

        card.appendChild(criarElemento("p", q.pergunta));

        const detalhes = document.createElement("details");

        detalhes.appendChild(
            criarElemento("summary", "Visualizar alternativas")
        );

        const alternativas = criarElemento("div", "", "alternativas");

        ["A", "B", "C", "D", "E"].forEach(letra => {
            alternativas.appendChild(
                criarElemento("p", letra + ") " + q["alternativa" + letra])
            );
        });

        detalhes.appendChild(alternativas);

        detalhes.appendChild(
            criarElemento("p", "Gabarito: " + q.gabarito, "gabarito")
        );

        if (q.explicacao) {
            detalhes.appendChild(
                criarElemento(
                    "p",
                    "Explicação: " + q.explicacao,
                    "explicacao"
                )
            );
        }

        card.appendChild(detalhes);

        const acoes = criarElemento("div", "", "acoes");

        const btnEditar = criarElemento("button", "Editar");
        btnEditar.className = "btn-editar";
        btnEditar.dataset.action = "editar";
        btnEditar.dataset.id = q.id;

        const btnExcluir = criarElemento("button", "Excluir");
        btnExcluir.className = "btn-excluir";
        btnExcluir.dataset.action = "excluir";
        btnExcluir.dataset.id = q.id;

        const btnVisualizar = criarElemento("button", "Visualizar");
        btnVisualizar.className = "btn-visualizar";
        btnVisualizar.dataset.action = "visualizar";
        btnVisualizar.dataset.id = q.id;

        acoes.append(btnVisualizar, btnEditar, btnExcluir);
        card.appendChild(acoes);

        lista.appendChild(card);
    });

    atualizarEstatisticas();
    atualizarFiltro();
}

// CADASTRAR E EDITAR
form.addEventListener("submit", async function(event) {
    event.preventDefault();

    if (!form.reportValidity()) return;

    const dados = obterDados();
    const id = document.getElementById("questaoId").value;

    const metodo = id ? "PUT" : "POST";

    const endereco = id
        ? `${API}/questoes/${id}`
        : `${API}/questoes`;

    try {
        const resposta = await fetch(endereco, {
            method: metodo,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(dados)
        });

        const resultado = await resposta.json();

        if (!resposta.ok) {
            throw new Error(resultado.erro || "Erro ao salvar questão.");
        }

        alert(id
            ? "Questão atualizada com sucesso!"
            : "Questão cadastrada com sucesso!");

        form.reset();

        document.getElementById("questaoId").value = "";

        document.getElementById("tituloFormulario").textContent =
            "Cadastrar questão";

        document.getElementById("btnSalvar").textContent =
            "Salvar questão";

        document.getElementById("btnCancelar").hidden = true;

        await carregarQuestoes();

    } catch (erro) {
        console.error(erro);
        alert("Não foi possível salvar: " + erro.message);
    }
});

// EDITAR, EXCLUIR E VISUALIZAR
lista.addEventListener("click", async function(event) {
    const botao = event.target.closest("button[data-action]");

    if (!botao) return;

    const id = botao.dataset.id;
    const acao = botao.dataset.action;

    const questao = questoes.find(q => q.id === id);

    if (!questao) return;

    if (acao === "editar") {
        campos.forEach(campo => {
            document.getElementById(campo).value =
                questao[campo] || "";
        });

        document.getElementById("questaoId").value = id;

        document.getElementById("tituloFormulario").textContent =
            "Editar questão";

        document.getElementById("btnSalvar").textContent =
            "Atualizar questão";

        document.getElementById("btnCancelar").hidden = false;

        form.scrollIntoView({ behavior: "smooth" });
    }

    if (acao === "excluir") {
        const confirmar = confirm(
            "Tem certeza que deseja excluir esta questão?"
        );

        if (!confirmar) return;

        try {
            const resposta = await fetch(`${API}/questoes/${id}`, {
                method: "DELETE"
            });

            const resultado = await resposta.json();

            if (!resposta.ok) {
                throw new Error(resultado.erro || "Erro ao excluir questão.");
            }

            alert("Questão excluída!");

            await carregarQuestoes();

        } catch (erro) {
            console.error(erro);
            alert("Não foi possível excluir: " + erro.message);
        }
    }

    if (acao === "visualizar") {
        const card = botao.closest(".questao-card");
        const detalhes = card.querySelector("details");

        detalhes.open = true;

        detalhes.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
    }
});

// CANCELAR EDIÇÃO
document.getElementById("btnCancelar")
    .addEventListener("click", function() {

        form.reset();

        document.getElementById("questaoId").value = "";

        document.getElementById("tituloFormulario").textContent =
            "Cadastrar questão";

        document.getElementById("btnSalvar").textContent =
            "Salvar questão";

        this.hidden = true;
    });

// PESQUISA
document.getElementById("pesquisa")
    .addEventListener("input", renderizarQuestoes);

// FILTRO POR MATÉRIA
document.getElementById("filtroMateria")
    .addEventListener("change", renderizarQuestoes);

// INICIALIZAÇÃO
carregarQuestoes();



