
const fs = require("fs");
const path = require("path");
const JavaScriptObfuscator = require("javascript-obfuscator");
const { minify: minifyHTML } = require("html-minifier-terser");
const CleanCSS = require("clean-css");

const ORIGEM = path.resolve("raiz");
const DESTINO = path.resolve("dist");

async function processar(diretorio) {
    const itens = fs.readdirSync(diretorio);

    for (const item of itens) {
        const origem = path.join(diretorio, item);
        const relativo = path.relative(ORIGEM, origem);
        const destino = path.join(DESTINO, relativo);

        if (fs.statSync(origem).isDirectory()) {
            fs.mkdirSync(destino, { recursive: true });
            await processar(origem);
            continue;
        }

        fs.mkdirSync(path.dirname(destino), { recursive: true });

        const extensao = path.extname(item).toLowerCase();
        const codigo = fs.readFileSync(origem, "utf8");

        if (extensao === ".js") {
            const protegido = JavaScriptObfuscator.obfuscate(codigo, {
                compact: true,
                controlFlowFlattening: false,
                deadCodeInjection: false,
                stringArray: true,
                stringArrayThreshold: 0.5,
                renameGlobals: false
            });

            fs.writeFileSync(destino, protegido.getObfuscatedCode());
        } else if (extensao === ".html") {
            const resultado = await minifyHTML(codigo, {
                collapseWhitespace: true,
                removeComments: true,
                removeRedundantAttributes: true,
                removeEmptyAttributes: false,
                minifyCSS: true,
                minifyJS: false
            });

            fs.writeFileSync(destino, resultado);
        } else if (extensao === ".css") {
            const resultado = new CleanCSS({}).minify(codigo);

            if (resultado.errors.length) {
                throw new Error(resultado.errors.join("\n"));
            }

            fs.writeFileSync(destino, resultado.styles);
        } else {
            fs.copyFileSync(origem, destino);
        }

        console.log("Protegido:", relativo);
    }
}

async function iniciar() {
    if (!fs.existsSync(ORIGEM)) {
        throw new Error("Pasta raiz/ não encontrada.");
    }

    fs.rmSync(DESTINO, { recursive: true, force: true });
    fs.mkdirSync(DESTINO, { recursive: true });

    await processar(ORIGEM);

    console.log("\nBuild concluído em dist/");
}

iniciar().catch(erro => {
    console.error("\nErro:", erro);
    process.exit(1);
});
