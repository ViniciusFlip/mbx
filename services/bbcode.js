
/**
 * OMDA BBCode Engine
 * BBCode -> HTML seguro
 * Uso: BBCode.render(texto)
 */

const BBCode = (() => {

    const escapeHTML = (value = "") =>
        String(value).replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[char]);

    const safeURL = value => {
        try {
            const url = new URL(value.trim(), window.location.origin);
            return ["http:", "https:"].includes(url.protocol)
                ? escapeHTML(url.href)
                : null;
        } catch {
            return null;
        }
    };

    function render(input = "") {
        let text = escapeHTML(input);

        text = text.replace(/\r\n/g, "\n");

        const codeBlocks = [];
        text = text.replace(/\[code\]([\s\S]*?)\[\/code\]/gi, (_, content) => {
            const id = codeBlocks.push(content) - 1;
            return `%%CODE${id}%%`;
        });

        const rules = [
            [/\[b\]([\s\S]*?)\[\/b\]/gi, "<strong>$1</strong>"],
            [/\[i\]([\s\S]*?)\[\/i\]/gi, "<em>$1</em>"],
            [/\[u\]([\s\S]*?)\[\/u\]/gi, "<u>$1</u>"],
            [/\[s\]([\s\S]*?)\[\/s\]/gi, "<del>$1</del>"],
            [/\[center\]([\s\S]*?)\[\/center\]/gi, '<div class="bb-center">$1</div>'],
            [/\[left\]([\s\S]*?)\[\/left\]/gi, '<div class="bb-left">$1</div>'],
            [/\[right\]([\s\S]*?)\[\/right\]/gi, '<div class="bb-right">$1</div>'],
            [/\[quote\]([\s\S]*?)\[\/quote\]/gi, '<blockquote class="bb-quote">$1</blockquote>'],
            [/\[spoiler\]([\s\S]*?)\[\/spoiler\]/gi, '<details class="bb-spoiler"><summary>Mostrar spoiler</summary><div>$1</div></details>'],
            [/\[hr\]/gi, "<hr>"],
            [/\[br\]/gi, "<br>"]
        ];

        rules.forEach(([regex, replacement]) => {
            text = text.replace(regex, replacement);
        });

        text = text.replace(
            /\[color=(#[0-9a-f]{3,8}|red|blue|green|yellow|orange|purple|white|black)\]([\s\S]*?)\[\/color\]/gi,
            (_, color, content) =>
                `<span style="color:${color}">${content}</span>`
        );

        text = text.replace(
            /\[size=(\d{1,2})\]([\s\S]*?)\[\/size\]/gi,
            (_, size, content) => {
                const safeSize = Math.min(32, Math.max(10, Number(size)));
                return `<span style="font-size:${safeSize}px">${content}</span>`;
            }
        );

        text = text.replace(
            /\[url\](https?:\/\/[^\s[]+)\[\/url\]/gi,
            (_, url) => {
                const safe = safeURL(url);
                return safe
                    ? `<a href="${safe}" target="_blank" rel="noopener noreferrer">${escapeHTML(url)}</a>`
                    : escapeHTML(url);
            }
        );

        text = text.replace(
            /\[url=(https?:\/\/[^\]]+)\]([\s\S]*?)\[\/url\]/gi,
            (_, url, label) => {
                const safe = safeURL(url);
                return safe
                    ? `<a href="${safe}" target="_blank" rel="noopener noreferrer">${label}</a>`
                    : label;
            }
        );

        text = text.replace(
            /\[img\](https?:\/\/[^\s[]+)\[\/img\]/gi,
            (_, url) => {
                const safe = safeURL(url);
                return safe
                    ? `<img class="bb-image" src="${safe}" alt="Imagem do comentário" loading="lazy" referrerpolicy="no-referrer">`
                    : "";
            }
        );

        text = text.replace(/\[list\]([\s\S]*?)\[\/list\]/gi, (_, content) => {
            const items = content.split(/\[\*\]/i)
                .map(item => item.trim())
                .filter(Boolean);

            return `<ul class="bb-list">${items.map(item => `<li>${item}</li>`).join("")}</ul>`;
        });

        text = text.replace(/%%CODE(\d+)%%/g, (_, id) =>
            `<pre class="bb-code"><code>${codeBlocks[Number(id)]}</code></pre>`
        );

        text = text.replace(/\n/g, "<br>");

        return text;
    }

    function css() {
        return `
            .bb-center { text-align:center; }
            .bb-left { text-align:left; }
            .bb-right { text-align:right; }

            .bb-quote {
                margin:10px 0;
                padding:12px 15px;
                border-left:3px solid #5864be;
                background:rgba(128,128,128,.10);
                border-radius:5px;
            }

            .bb-spoiler {
                margin:10px 0;
                padding:10px;
                background:rgba(128,128,128,.10);
                border-radius:6px;
            }

            .bb-spoiler summary {
                cursor:pointer;
                color:#929be8;
                font-weight:600;
            }

            .bb-code {
                overflow-x:auto;
                padding:12px;
                background:#171923;
                color:#d8dcff;
                border-radius:6px;
                white-space:pre-wrap;
            }

            .bb-image {
                display:block;
                max-width:100%;
                max-height:400px;
                height:auto;
                margin:10px 0;
                border-radius:8px;
            }

            .bb-list { padding-left:25px; }
            .bb-quote a, .bb-code a { color:#929be8; }
        `;
    }

    function installCSS() {
        if (document.getElementById("omda-bbcode-style")) return;

        const style = document.createElement("style");
        style.id = "omda-bbcode-style";
        style.textContent = css();
        document.head.appendChild(style);
    }

    return { render, installCSS };

})();

export default BBCode;
export const renderBBCode = BBCode.render;
export const instalarBBCodeCSS = BBCode.installCSS;
