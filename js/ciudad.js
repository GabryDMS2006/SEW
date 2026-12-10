class Ciudad {

    constructor(nombre, pais, gentilicio) {

        this.nombre = nombre;
        this.pais = pais;
        this.gentilicio = gentilicio;

    }

    rellenarAtributos(poblacion, coordenadas) {

        this.poblacion = poblacion;
        this.coordenadas = coordenadas;

    }

    getCiudad() {

        return this.nombre;

    }

    getPais() {
        return this.pais;
    }

    getInformacionSecundaria() {

        return "<ul>" +
            "<li>Gentilicio: " + this.gentilicio + "</li>" +
            "<li>Población: " + this.poblacion + " habitantes</li>" +
            "</ul>";
    }

    escribeCoordenadas() {

        let seccion = document.querySelector("section");
        let parrafo = document.createElement("p");

        parrafo.textContent = "Coordenadas: " +
        "Latitud: " + this.coordenadas.latitud +
        ", Longitud: " + this.coordenadas.longitud;

        seccion.appendChild(parrafo);
    }

    getMeteorologia() {
    const apiKey = "7e095694aaffac6428aa853e5fc7f901";
    const url = "https://api.openweathermap.org/data/2.5/weather" +
                "?lat=" + this.coordenadas.latitud +
                "&lon=" + this.coordenadas.longitud +
                "&appid=" + apiKey +
                "&mode=xml&units=metric&lang=es";
    $.ajax({
        url: url,
        dataType: "xml",
        success: (datos) => {
            this.procesarXML(datos);
        },
        error: () => {
            console.error("Error al obtener la meteorología");
        }
    });
}
    procesarXML(xml) {
        this.temperatura      = $(xml).find("temperature").attr("value");
        this.sensacion        = $(xml).find("feels_like").attr("value");
        this.humedad          = $(xml).find("humidity").attr("value");
        this.presion          = $(xml).find("pressure").attr("value");
        this.vientoVelocidad  = $(xml).find("speed").attr("value");
        this.vientoDireccion  = $(xml).find("direction").attr("name");
        this.icono            = $(xml).find("weather").attr("icon");
        // Horas de salida/puesta del sol (vienen en UTC, convertir a local)
        let salidaDate = new Date($(xml).find("sun").attr("rise") + "Z");
        let puestaDate = new Date($(xml).find("sun").attr("set") + "Z");
        this.salidaSol = salidaDate.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });
        this.puestaSol = puestaDate.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });
        this.mostrarMeteorologia();
    }
    mostrarMeteorologia() {
        let hoy = new Date();
        let dia  = String(hoy.getDate()).padStart(2, "0");
        let mes  = String(hoy.getMonth() + 1).padStart(2, "0");
        let anio = hoy.getFullYear();
        let fechaFormateada = dia + "/" + mes + "/" + anio;
        let seccion = $("<section></section>");
        let h3 = $("<h3>").text("El tiempo meteorológico hoy (" + fechaFormateada + ")");
        let img = $("<img>").attr({
            src: "https://openweathermap.org/img/wn/" + this.icono + "@2x.png",
            alt: "Icono del tiempo actual"
        });
        let lista = $("<ul></ul>");
        lista.append($("<li>").text("Temperatura: "          + this.temperatura     + " °C"));
        lista.append($("<li>").text("Sensación térmica: "    + this.sensacion       + " °C"));
        lista.append($("<li>").text("Humedad: "              + this.humedad         + " %"));
        lista.append($("<li>").text("Presión atmosférica: "  + this.presion         + " hPa"));
        lista.append($("<li>").text("Velocidad del viento: " + this.vientoVelocidad + " m/s"));
        lista.append($("<li>").text("Dirección del viento: " + this.vientoDireccion));
        lista.append($("<li>").text("Salida del sol: "       + this.salidaSol));
        lista.append($("<li>").text("Puesta del sol: "       + this.puestaSol));
        seccion.append(h3);
        seccion.append(img);
        seccion.append(lista);
        $("main").append(seccion);
    }

}

const falset = new Ciudad(
    "Falset. Costa Daurada",
    "España",
    "Falsetà / falsetana"
);

falset.rellenarAtributos(
    2890,
    {
        latitud: 41.121371,
        longitud: 0.791409
    }
);

const seccion = document.createElement("section");
const encabezado = document.createElement("h3");

encabezado.textContent = falset.getCiudad() + " - " + falset.getPais();

seccion.appendChild(encabezado);

seccion.insertAdjacentHTML(
    "beforeend",
    falset.getInformacionSecundaria()
);

const tituloMeteorologia = document.querySelector("h2");

tituloMeteorologia.insertAdjacentElement("afterend", seccion);

falset.escribeCoordenadas();
falset.getMeteorologia();