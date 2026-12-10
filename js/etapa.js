class Etapa {

    constructor() {
        this.xml = "";

        let input = document.querySelector("#archivoXML");

        input.addEventListener("change", () => {
            this.cargarArchivo();
        });
    }

    cargarArchivo() {
        let archivo = document.querySelector("#archivoXML").files[0];

        if (archivo) {
            let lector = new FileReader();

            lector.onload = () => {
                this.xml = lector.result;
                this.procesarXML();
            };

            lector.readAsText(archivo);
        }
    }

    procesarXML() {
        let parser = new DOMParser();

        this.documentoXML = parser.parseFromString(
            this.xml,
            "application/xml"
        );

        this.actualizarTitulo();
        this.generarInformacionGeneral();
        this.generarClasificaciones();
        this.generarMultimedia();
        this.generarAltimetria();

        let cargador = new CargadorKML();
        cargador.leerArchivoKML();

        this.limpiarSelector();
    }

    actualizarTitulo() {
        let numero = this.documentoXML.querySelector("num_Etapa").textContent;
        let salida = this.documentoXML.querySelector("ciudad_Inicio").textContent;
        let meta = this.documentoXML.querySelector("ciudad_Fin").textContent;
        let fecha = this.documentoXML.querySelector("fecha").textContent;

        let titulo = "Etapa " + numero + ": " + salida + " a " + meta + " (" + fecha + ")";

        $("main h2").text(titulo);
    }

    generarInformacionGeneral() {
        let seccion = $("<section></section>");

        let titulo = $("<h3></h3>").text("Datos");
        let lista = $("<ul></ul>");

        // Longitud de la etapa
        let longitud = this.documentoXML.querySelector("longitud_Etapa").textContent;
        let unidadLongitud = this.documentoXML.querySelector("longitud_Etapa").getAttribute("unidadLongitud");

        // Desnivel de la etapa
        let desnivel = this.documentoXML.querySelector("desnivel").textContent;
        let unidadDesnivel = this.documentoXML.querySelector("desnivel").getAttribute("unidadDesnivel");

        // Tiempo del ganador
        let tiempo = this.documentoXML.querySelector("tiempo_Ganador").textContent;

        // Coordenadas del lugar de salida
        let salida = this.documentoXML.querySelector("lugar_Salida coordenadas_geograficas");

        let longitudSalida = salida.querySelector("longitud").textContent;
        let latitudSalida = salida.querySelector("latitud").textContent;
        let altitudSalida = salida.querySelector("altitud").textContent;

        // Coordenadas del lugar de meta
        let meta = this.documentoXML.querySelector("lugar_Meta coordenadas_geograficas");

        let longitudMeta = meta.querySelector("longitud").textContent;
        let latitudMeta = meta.querySelector("latitud").textContent;
        let altitudMeta = meta.querySelector("altitud").textContent;

        // Añadimos los datos a la lista
        lista.append(
            $("<li></li>").text("Longitud: " + longitud + " " + unidadLongitud)
        );

        lista.append(
            $("<li></li>").text("Desnivel: " + desnivel + " " + unidadDesnivel)
        );

        lista.append(
            $("<li></li>").text(
                "Coordenadas de salida: longitud " + longitudSalida +
                ", latitud " + latitudSalida +
                ", altitud " + altitudSalida + " m"
            )
        );

        lista.append(
            $("<li></li>").text(
                "Coordenadas de meta: longitud " + longitudMeta +
                ", latitud " + latitudMeta +
                ", altitud " + altitudMeta + " m"
            )
        );

        lista.append(
            $("<li></li>").text("Tiempo del ganador: " + this.formatearTiempo(tiempo))
        );

        seccion.append(titulo);
        seccion.append(lista);

        // Referencias
        let tituloReferencias = $("<h4></h4>").text("Referencias");
        let listaReferencias = $("<ul></ul>");

        let referencias = this.documentoXML.querySelectorAll("referencias referencia");

        for (let i = 0; i < referencias.length; i++) {
            let url = referencias[i].textContent.trim();

            let enlace = $("<a></a>").attr({
                href: url,
                target: "_blank"
            }).text(url);

            let elemento = $("<li></li>");
            elemento.append(enlace);

            listaReferencias.append(elemento);
        }

        seccion.append(tituloReferencias);
        seccion.append(listaReferencias);

        $("main").append(seccion);
    }

    // APARTADO 8: Generar las clasificaciones
    generarClasificaciones() {
        let seccion = $("<section></section>");

        let titulo = $("<h3></h3>").text("Clasificaciones");
        seccion.append(titulo);

        // Clasificación de etapa
        let tituloEtapa = $("<h4></h4>").text("Clasificación de etapa");
        let listaEtapa = $("<ol></ol>");

        let clasificacionEtapa = this.documentoXML.querySelector("clasificacion_Etapa");
        let puestosEtapa = ["primero", "segundo", "tercero"];

        for (let i = 0; i < puestosEtapa.length; i++) {
            let puesto = clasificacionEtapa.querySelector(puestosEtapa[i]);

            let ciclista = puesto.querySelector("ciclista").textContent.trim();
            let texto = ciclista;

            let diferencia = puesto.querySelector("diferencia");

            if (diferencia) {
                texto += " (+" + this.formatearTiempo(diferencia.textContent.trim()) + ")";
            }

            let elemento = $("<li></li>").text(texto);
            listaEtapa.append(elemento);
        }

        seccion.append(tituloEtapa);
        seccion.append(listaEtapa);

        // Clasificación general
        let tituloGeneral = $("<h4></h4>").text("Clasificación general");
        let listaGeneral = $("<ol></ol>");

        let clasificacionGeneral = this.documentoXML.querySelector("clasificacion_General");
        let puestosGeneral = ["primero", "segundo", "tercero"];

        for (let i = 0; i < puestosGeneral.length; i++) {
            let puesto = clasificacionGeneral.querySelector(puestosGeneral[i]);

            let ciclista = puesto.querySelector("ciclista").textContent.trim();
            let texto = ciclista;

            let diferencia = puesto.querySelector("diferencia");

            if (diferencia) {
                texto += " (+" + this.formatearTiempo(diferencia.textContent.trim()) + ")";
            }

            let elemento = $("<li></li>").text(texto);
            listaGeneral.append(elemento);
        }

        seccion.append(tituloGeneral);
        seccion.append(listaGeneral);

        // Clasificación general por equipos
        let tituloEquipos = $("<h4></h4>").text("Clasificación general por equipos");
        let listaEquipos = $("<ol></ol>");

        let clasificacionEquipos = this.documentoXML.querySelector("clasificacion_Equipos");
        let puestosEquipos = ["primerEquipo", "segundoEquipo", "tercerEquipo"];

        for (let i = 0; i < puestosEquipos.length; i++) {
            let puesto = clasificacionEquipos.querySelector(puestosEquipos[i]);

            let equipo = puesto.querySelector("equipo").textContent.trim();
            let texto = equipo;

            let diferencia = puesto.querySelector("diferencia");

            if (diferencia) {
                texto += " (+" + this.formatearTiempo(diferencia.textContent.trim()) + ")";
            }

            let elemento = $("<li></li>").text(texto);
            listaEquipos.append(elemento);
        }

        seccion.append(tituloEquipos);
        seccion.append(listaEquipos);

        $("main").append(seccion);
    }

    // APARTADO 9: Generar el contenido multimedia
    generarMultimedia() {
        let seccion = $("<section></section>");

        let titulo = $("<h3></h3>").text("Multimedia");
        seccion.append(titulo);

        // Fotografías
        let tituloFotos = $("<h4></h4>").text("Fotografías");
        seccion.append(tituloFotos);

        let fotos = this.documentoXML.querySelectorAll("fotos foto");

        for (let i = 0; i < fotos.length; i++) {
            let ruta = fotos[i].textContent.trim();

            ruta = ruta.replace("../multimedia/", "multimedia/");

            let imagen = $("<img>").attr({
                src: ruta,
                alt: "Fotografía de la etapa"
            });

            seccion.append(imagen);
        }

        // Vídeos
        let tituloVideos = $("<h4></h4>").text("Vídeos");
        seccion.append(tituloVideos);

        let videos = this.documentoXML.querySelectorAll("videos video");

        for (let i = 0; i < videos.length; i++) {
            let ruta = videos[i].textContent.trim();

            ruta = ruta.replace("../multimedia/", "multimedia/");

            let video = $("<video></video>").attr({
                src: ruta,
                controls: true,
                width: 320
            });

            seccion.append(video);
        }

        // Audios
        let tituloSonidos = $("<h4></h4>").text("Audios");
        seccion.append(tituloSonidos);

        let sonidos = this.documentoXML.querySelectorAll("sonidos sonido");

        for (let i = 0; i < sonidos.length; i++) {
            let ruta = sonidos[i].textContent.trim();

            ruta = ruta.replace("../multimedia/", "multimedia/");

            let audio = $("<audio></audio>").attr({
                src: ruta,
                controls: true
            });

            seccion.append(audio);
        }

        $("main").append(seccion);
    }

    generarAltimetria() {
        let seccion = $("<section></section>");

        let titulo = $("<h3></h3>").text("Altimetría");
        seccion.append(titulo);

        let imagen = $("<img>").attr({
            src: "xml/altimetria.svg",
            alt: "Perfil altimétrico de la etapa"
        });

        seccion.append(imagen);
        $("main").append(seccion);
    }

    formatearTiempo(tiempo) {

        let horas = tiempo.match(/(\d+)H/);
        let minutos = tiempo.match(/(\d+)M/);
        let segundos = tiempo.match(/(\d+)S/);

        horas = horas ? parseInt(horas[1]) : 0;
        minutos = minutos ? parseInt(minutos[1]) : 0;
        segundos = segundos ? parseInt(segundos[1]) : 0;

        let resultado = "";

        if (horas > 0) {
            resultado += horas + " h ";
        }

        if (minutos > 0) {
            resultado += minutos + " min ";
        }

        if (segundos > 0 || resultado === "") {
            resultado += segundos + " s";
        }

        return resultado.trim();
    }

    limpiarSelector() {
        $("label[for='archivoXML']").remove();
        $("#archivoXML").remove();
    }
}

class CargadorKML {

    constructor() {
        this.ruta_kml = "xml/etapa.kml";
        this.xml = "";
        this.puntos_kml = [];
        this.salida = null;
        this.mapa = null;
    }

    // Leer el archivo KML
    leerArchivoKML() {

        fetch(this.ruta_kml)
            .then(respuesta => {
                if (!respuesta.ok) {
                    throw new Error("Error al leer el archivo KML");
                }

                return respuesta.text();
            })
            .then(datos => {
                this.xml = datos;
                this.procesarArchivoKML();
                this.insertarCapaKML();
            })
            .catch(error => {
                console.error("Error al cargar el KML:", error);
            });
    }

    // Procesar el archivo KML
    procesarArchivoKML() {

        let parser = new DOMParser();

        let documento = parser.parseFromString(
            this.xml,
            "application/xml"
        );

        let espacioNombres = "http://www.opengis.net/kml/2.2";

        // Obtener las coordenadas de la línea del recorrido
        let linea = documento.getElementsByTagNameNS(
            espacioNombres,
            "LineString"
        )[0];

        let coordenadas = linea
            .getElementsByTagNameNS(espacioNombres, "coordinates")[0]
            .textContent.trim().split(/\s+/);

        for (let i = 0; i < coordenadas.length; i++) {

            let valores = coordenadas[i].split(",");

            let longitud = parseFloat(valores[0]);
            let latitud = parseFloat(valores[1]);

            this.puntos_kml.push([latitud, longitud]);
        }

        // Obtener el punto de salida
        let marcas = documento.getElementsByTagNameNS(
            espacioNombres,
            "Placemark"
        );

        for (let i = 0; i < marcas.length; i++) {

            let nombre = marcas[i].getElementsByTagNameNS(
                espacioNombres,
                "name"
            )[0];

            if (nombre && nombre.textContent.trim() === "Salida") {

                let coordenadasSalida = marcas[i]
                    .getElementsByTagNameNS(
                        espacioNombres,
                        "coordinates"
                    )[0].textContent.trim().split(",");

                this.salida = [
                    parseFloat(coordenadasSalida[1]),
                    parseFloat(coordenadasSalida[0])
                ];
            }
        }
    }

    // Insertar el mapa y el recorrido
    insertarCapaKML() {

        let seccion = $("<section></section>");

        let titulo = $("<h3></h3>").text("Mapa dinámico");

        let contenedor = $("<div></div>");

        seccion.append(titulo);
        seccion.append(contenedor);

        $("main").append(seccion);

        // Crear el mapa
        this.mapa = L.map(contenedor[0]);

        // Añadir el mapa base
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            attribution: '&copy; OpenStreetMap contributors'
        }).addTo(this.mapa);

        // Dibujar el recorrido
        let recorrido = L.polyline(this.puntos_kml, {
            color: "red",
            weight: 4
        }).addTo(this.mapa);

        // Añadir marcador de salida
        L.marker(this.salida)
            .addTo(this.mapa)
            .bindPopup("Salida de la etapa");

        // Ajustar el zoom para mostrar todo el recorrido
        this.mapa.fitBounds(recorrido.getBounds());
    }
}

const etapa = new Etapa();