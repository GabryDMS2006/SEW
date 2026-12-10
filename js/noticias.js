const API_TOKEN = "6mnYpjHMr0IANsT0BlMGTnLryEBuDVkoRMUx46Aj";

class Noticias {

    constructor() {
        this.busqueda = '"ciclismo" | "La vuelta ciclista 2026"';
        this.url = "https://api.thenewsapi.com/v1/news/all";

        this.buscar()
            .then(datos => {
                console.log(datos);
                this.procesarInformacion(datos);
            })
            .catch(error => {
                console.error("Error al obtener las noticias:", error);
            });
    }

    buscar() {

        let parametros = new URLSearchParams({
            api_token: API_TOKEN,
            search: this.busqueda,
            language: "es",
            categories: "sports",
            limit: 10
        });

        return fetch(this.url + "?" + parametros)
            .then(respuesta => {
                if (!respuesta.ok) {
                    throw new Error("Error HTTP: " + respuesta.status);
                }

                return respuesta.json();
            });
    }

   procesarInformacion(datos) {

        this.noticias = [];

        let noticiasJSON = datos.data;

        for (let i = 0; i < noticiasJSON.length; i++) {

            let noticia = {
                titular: noticiasJSON[i].title,
                entradilla: noticiasJSON[i].description,
                enlace: noticiasJSON[i].url
            };

            this.noticias.push(noticia);
        }

        this.mostrarNoticias();
    }

    mostrarNoticias() {

        let seccion = $("<section></section>");

        let titulo = $("<h2></h2>").text("Noticias");

        seccion.append(titulo);

        if (this.noticias.length === 0) {
            seccion.append(
                $("<p></p>").text("No se han encontrado noticias.")
            );
        }

        for (let i = 0; i < this.noticias.length; i++) {

            let articulo = $("<article></article>");

            let titular = $("<h3></h3>")
                .text(this.noticias[i].titular);

            let entradilla = $("<p></p>")
                .text(this.noticias[i].entradilla || "Sin descripción disponible.");

            let enlace = $("<a></a>").attr({
                href: this.noticias[i].enlace,
                target: "_blank",
                rel: "noopener noreferrer"
            }).text("Leer noticia");

            articulo.append(titular);
            articulo.append(entradilla);
            articulo.append(enlace);

            seccion.append(articulo);
        }

        document.querySelector("main").insertAdjacentElement("beforeend", seccion[0]);
    }

}

const noticias = new Noticias();