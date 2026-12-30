
/**
 * OMDA — ROUTES
 * Rotas centrais da aplicação
 * Compatível com servidor e GitHub Pages.
 */

const BASE = new URL("./", document.baseURI);

export const ROUTES = {

    base: BASE.href,

    pages: "pages/",
    services: "services/",
    components: "componentes/",
    images: "assets/images/",

    page: (name) => new URL(`pages/${name}`, BASE).href,

    service: (name) => new URL(`services/${name}`, BASE).href,

    component: (name) => new URL(`componentes/${name}`, BASE).href,

    image: (name) => new URL(`assets/images/${name}`, BASE).href,

    url: (path) => new URL(path, BASE).href

};

export default ROUTES;
