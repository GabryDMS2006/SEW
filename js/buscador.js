class Buscador {

    constructor() {

        this.imagen = document.querySelector("search label img");
        this.input = document.querySelector("search input");

        // bind para que "this" dentro de buscar() sea el objeto Buscador
        this.imagen.addEventListener("click", this.buscar.bind(this));

        this.input.addEventListener("keypress", (event) => {
            if (event.key === "Enter") {
                this.buscar();
            }
        });

    }

    buscar() {

        // Quitar los resultados de la búsqueda anterior
        this.limpiar_busqueda();

        let resultados = [];
        let texto = this.input.value;

        if (texto.trim() !== "") {

            // Se escapan los caracteres especiales para que "(" o "." no rompan la RegExp
            let textoEscapado = texto.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            let regexp = new RegExp(textoEscapado, "gi");

            let recorrido = document.createTreeWalker(
                document.querySelector("body"),
                NodeFilter.SHOW_TEXT
            );

            let nodo = recorrido.nextNode();

            while (nodo) {

                // test() con la bandera "g" recuerda la posición anterior: se reinicia
                regexp.lastIndex = 0;

                if (regexp.test(nodo.textContent)) {
                    resultados.push(nodo);
                }

                nodo = recorrido.nextNode();
            }

           resultados.forEach(nodo => {

            regexp.lastIndex = 0;
            const partes = nodo.textContent.split(new RegExp(`(${textoEscapado})`, 'gi'));
            nodo.replaceWith(...partes.map((parte, indice) => {
                
                if (indice % 2 === 0) return document.createTextNode(parte);
                
                const marca = document.createElement('mark');
                marca.textContent = parte;
                return marca;
            }));
        });

        }

    }

    limpiar_busqueda() {

        document.querySelectorAll("mark").forEach(marca => {
            marca.replaceWith(document.createTextNode(marca.textContent));
        });

        document.body.normalize();

    }

}

const buscador = new Buscador();
