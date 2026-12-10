class Menu {

    constructor() {

        this.boton = document.querySelector("header > button");
        this.menu = document.querySelector("nav");

        this.boton.addEventListener("click", this.desplegar.bind(this));

    }

    desplegar() {

        let nav = document.querySelector("nav");

        // Añade la clase "abierto" si no está y la quita si está
        let abierto = nav.classList.toggle("abierto");

        this.boton.textContent = abierto ? "x" : "☰";
        this.boton.setAttribute("aria-expanded", abierto);

    }

}

const menu = new Menu();
