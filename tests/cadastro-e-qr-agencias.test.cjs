const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const ts = require("typescript");

function carregar(arquivo, mocks = {}, globals = {}) {
    const { outputText } = ts.transpileModule(fs.readFileSync(arquivo, "utf8"), {
        compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true },
    });
    const module = { exports: {} };
    vm.runInNewContext("(function(require,module,exports){" + outputText + "\n})", {
        console: { error() {} }, ...globals,
    })((id) => {
        assert.ok(Object.hasOwn(mocks, id), "Dependência externa não simulada: " + id);
        return mocks[id];
    }, module, module.exports);
    return module.exports;
}

const formulario = {
    nomeEmpresa: "Agência fictícia",
    responsavel: "Pessoa de teste",
    documento: "12345678901234",
    tipoParceiro: "agencia",
    telefone: "(49) 99999-9999",
    whatsapp: "(49) 99999-9999",
    email: "teste@example.com",
    cidade: "Urubici",
    estado: "SC",
};

function testarCadastro({ smtpFalha = false } = {}) {
    const pendencias = [];
    const gravacoes = [];
    const registros = new Map();
    let envios = 0;
    const agencias = carregar("src/lib/agencias.ts", {
        "./firebase": { db: {} },
        "firebase/firestore": {
            collection: (_, nome) => nome,
            query: (coll, ...where) => ({ coll, where }),
            where: (campo, op, valor) => ({ campo, op, valor }),
            getDocs: async ({ coll, where }) => {
                assert.equal(coll, "agencias");
                const chave = where.find(x => x.campo === "documento").valor;
                const valor = registros.get(chave);
                return { empty: !valor, docs: valor ? [{ id: "ficticio", data: () => valor }] : [] };
            },
            addDoc: async (coll, dados) => {
                assert.equal(coll, "agencias");
                gravacoes.push(dados);
                registros.set(dados.documento, dados);
                return { id: "ficticio" };
            },
        },
    });
    const { POST } = carregar("src/app/api/parceiros/cadastro/route.ts", {
        "next/server": {
            after: (efeito) => pendencias.push(efeito),
            NextResponse: { json: (dados, { status }) => ({ dados, status }) },
        },
        "@/lib/agencias": agencias,
        "@/lib/email": {
            async enviarAvisoCadastroAgencia() {
                assert.equal(gravacoes.at(-1).status, "pendente");
                envios++;
                if (smtpFalha) throw new Error("Falha SMTP simulada");
            },
        },
    });
    const enviar = (body, headers = { "Content-Type": "application/json" }) => POST(new Request(
        "https://example.com/api/parceiros/cadastro",
        { method: "POST", headers, body: JSON.stringify(body) },
    ));
    return { enviar, gravacoes, pendencias, envios: () => envios };
}

test("cadastro novo aguarda aprovação e dispara um aviso após salvar; repetido não envia", async () => {
    const site = testarCadastro();
    const resposta = await site.enviar({ ...formulario, cadastur: "não fornecido pelo admin", status: "ativa", to: "outro@example.com" });
    assert.equal(resposta.status, 201);
    assert.equal(site.gravacoes[0].status, "pendente");
    assert.equal(site.gravacoes[0].cadastur, "");
    assert.equal(site.gravacoes[0].to, undefined);
    assert.equal(site.envios(), 0);
    await site.pendencias[0]();
    assert.equal(site.envios(), 1);
    assert.equal((await site.enviar(formulario)).status, 409);
    assert.equal(site.pendencias.length, 1);
    assert.equal(site.gravacoes.length, 1);
});

test("outros parceiros mantêm cadastro e inválidos não gravam nem disparam e-mail", async () => {
    const site = testarCadastro();
    assert.equal((await site.enviar({ ...formulario, tipoParceiro: "guia" })).status, 201);
    assert.equal((await site.enviar({ ...formulario, email: "sem e-mail" })).status, 400);
    assert.equal((await site.enviar({ ...formulario, nomeEmpresa: "x".repeat(201) })).status, 400);
    assert.equal((await site.enviar({ ...formulario, tipoParceiro: "admin" })).status, 400);
    assert.equal((await site.enviar(formulario, { "Content-Type": "text/plain" })).status, 415);
    assert.equal(site.gravacoes.length, 1);
    assert.equal(site.pendencias.length, 0);
});

test("falha de SMTP não desfaz o cadastro", async () => {
    const site = testarCadastro({ smtpFalha: true });
    assert.equal((await site.enviar(formulario)).status, 201);
    await assert.doesNotReject(site.pendencias[0]);
    assert.equal(site.gravacoes.length, 1);
    assert.equal(site.envios(), 1);
});

test("aviso usa só o endereço interno e não inclui dados do formulário", async () => {
    let mensagem;
    const destinatario = "ingressosparquemundonovo@gmail.com";
    const email = carregar("src/lib/email.ts", {
        "@/lib/preco-elevador": { DATA_ELEVADOR_JANELA_EXTRA: "2026-12-14" },
        "nodemailer": { createTransport: () => ({
            async sendMail(options) {
                mensagem = options;
                return { accepted: [destinatario] };
            },
        }) },
        "@/lib/pdf": {},
    }, { process: { env: {
        EMAIL_HOST: "smtp.example.com", EMAIL_USER: "park@example.com", EMAIL_PASS: "não utilizado",
    } } });
    await email.enviarAvisoCadastroAgencia(formulario);
    assert.equal(mensagem.to, destinatario);
    assert.match(mensagem.text, /\/admin\/reservas-agencias/);
    assert.ok(!mensagem.text.includes(formulario.documento));
    assert.ok(!mensagem.text.includes(formulario.email));
    assert.equal(mensagem.cc, undefined);
    assert.equal(mensagem.bcc, undefined);
});

const { statusQrReserva } = carregar("src/lib/status-qr-reserva.ts");

test("QR confirmado mostra hora de Brasília, mesmo que status operacional mude depois", () => {
    const usado = statusQrReserva({ statusOperacional: "reservado_pago", utilizadoEm: "2026-12-09T14:15:00.000Z" });
    assert.equal(usado.tipo, "validado");
    assert.match(usado.dataHora, /09\/12\/2026.*11:15/);
    assert.equal(statusQrReserva({ statusOperacional: "cancelado", validadoEm: "2026-12-09T11:15:00-03:00" }).tipo, "validado");
    assert.equal(statusQrReserva({ statusOperacional: "utilizado", validadoEm: "inválido" }).dataHora, null);
    assert.equal(statusQrReserva({ statusOperacional: "utilizado" }).tipo, "validado");
});

test("pagamento e validação do elevador não significam uso do QR da reserva", () => {
    assert.equal(statusQrReserva({ statusOperacional: "reservado_pago", elevadorValidado: true }).tipo, "nao-utilizado");
    assert.equal(statusQrReserva({ statusOperacional: "reservado", utilizadoEm: "2026-12-09" }).tipo, "nao-utilizado");
    assert.equal(statusQrReserva({ statusOperacional: "cancelado" }).tipo, "nao-utilizado");
    assert.equal(statusQrReserva({ statusPagamento: "pago" }).tipo, "sem-registro");
});
