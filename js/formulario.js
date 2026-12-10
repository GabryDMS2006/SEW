class Formulario {

    constructor() {

        this.puntuacion = 0;

        this.dureza = 0;
        this.descripcion = "";
        this.usuario = "";

        let formulario = document.querySelector("form");

        formulario.addEventListener("submit", (event) => {
            this.analizar(event);
        });

    }

    analizar(event) {

        event.preventDefault();

        this.puntuacion = 0;

        // El target es el botón: se busca el formulario más próximo a él
        let formulario = event.target;

        // Respuestas que no puntúan (se usan en el mensaje de calificación)

        this.dureza = formulario.querySelector(
            'input[name="gradoDureza"]'
        ).value;

        this.descripcion = formulario.querySelector('textarea[name="descripcion"]').value;

        this.usuario = formulario.querySelector('input[name="nombreCliente"]').value;

        // Respuestas que puntúan

        let numero = formulario.querySelector(
            'input[name="numEtapa"]'
        ).value;

        let fecha = formulario.querySelector(
            'input[name="fechaEtapa"]'
        ).value;

        let salida = formulario.querySelector(
            'select[name="ciudadInicio"]'
        ).value;

        let llegada = formulario.querySelector(
            'select[name="ciudadFin"]'
        ).value;

        let tipo = formulario.querySelector(
            'input[name="tipoEtapa"]:checked'
        )?.value;

        let hitos = Array.from(
            formulario.querySelectorAll(
                'input[name="hitos"]:checked'
            )
        ).map(elemento => elemento.value);

        let longitud = formulario.querySelector(
            'input[name="longitud"]'
        ).value;

        let desnivel = formulario.querySelector(
            'input[name="desnivel"]'
        ).value;

        // Comprobar las respuestas

        if (numero === "5") {
            this.puntuacion++;
        }

        if (fecha === "2026-08-26") {
            this.puntuacion++;
        }

        if (salida === "Falset-Costa Daurada") {
            this.puntuacion++;
        }

        if (llegada === "Roquetes. Terres De L'Ebre") {
            this.puntuacion++;
        }

        if (tipo === "ondulada") {
            this.puntuacion++;
        }

        if (
            hitos.length === 2 &&
            hitos.includes("puertoMontaña") &&
            hitos.includes("sprintIntermedio")
        ) {
            this.puntuacion++;
        }

        // Se admite coma o punto decimal
        if (Number(longitud.replace(",", ".")) === 173.3) {
            this.puntuacion++;
        }

        if (Number(desnivel) === 1690) {
            this.puntuacion++;
        }

        this.calificar(formulario);

    }

    calificar(formulario) {

        let parrafo = document.createElement("p");

        parrafo.textContent = this.usuario +
            " has obtenido " + this.puntuacion +
            " puntos, la dureza que has asignado a la etapa es " +
            this.dureza +
            " y tu descripción " + this.descripcion;

        parrafo.classList.add("resultado");

        // Quitar el resultado anterior si existe
        let resultadoAnterior = formulario.nextElementSibling;

        if (resultadoAnterior && resultadoAnterior.matches("p.resultado")) {
            resultadoAnterior.remove();
        }

        formulario.insertAdjacentElement("afterend", parrafo);

    }

}

const formulario = new Formulario();
