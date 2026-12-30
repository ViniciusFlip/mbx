
const fs = require("fs");
const path = require("path");
const esbuild = require("esbuild");

const origem = __dirname;
const destino = path.join(__dirname, "dist");

const ignorar = [
    "dist",
    "node_modules",
    ".git",
    "build.js",
    "proteger.js"
];

async function processar(pasta) {
    for (const item of fs.readdirSync(pasta)) {
        if (ignorar.includes(item)) continue;

        const arquivo = path.join(pasta, item);
        const relativo = path.relative(origem, arquivo);
        const saida = path.join(destino, relativo);

        if (fs.statSync(arquivo).isDirectory()) {
            fs.mkdirSync(saida, { recursive: true });
            await processar(arquivo);
            continue;
        }

        fs.mkdirSync(path.dirname(saida), { recursive: true });

        if (path.extname(arquivo).toLowerCase() === ".js") {
            const codigo = fs.readFileSync(arquivo, "utf8");

            const resultado = await esbuild.transform(codigo, {
                minify: true,
                target: "es2020"
            });

            fs.writeFileSync(saida, resultado.code);
        } else {
            fs.copyFileSync(arquivo, saida);
        }
    }
}

async function iniciar() {
    fs.rmSync(destino, { recursive: true, force: true });
    fs.mkdirSync(destino, { recursive: true });

    await processar(origem);

    console.log("\nOMDA compilado com sucesso!");
    console.log("Versão web: dist/");
}

iniciar().catch(console.error);
