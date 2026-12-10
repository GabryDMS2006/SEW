class Ciclista {

    constructor(dorsal, nacionalidad, nacionalidad_codigo, nombre, apellidos, fecha_nacimiento) {

        this.dorsal = dorsal;
        this.nacionalidad = nacionalidad;
        this.nacionalidad_codigo = nacionalidad_codigo;
        this.nombre = nombre;
        this.apellidos = apellidos;
        this.fecha_nacimiento = fecha_nacimiento;

    }

    getNombreCompleto() {

        return this.nombre + " – " + this.apellidos;

    }

    getDorsal() {

        return this.dorsal;

    }

    getInformacionAdicional() {

        return this.fecha_nacimiento + ", " + this.nacionalidad;

    }

}

class Equipo {

    constructor(nombreEquipo, UCIcode, pais){

        this.nombreEquipo = nombreEquipo;
        this.UCIcode = UCIcode;
        this.pais = pais;

        this.alineacion = [];
    }

    rellenarAtributos(nombreDirector, categoriaEquipo, direccionWeb){

        this.nombreDirector = nombreDirector;
        this.categoriaEquipo = categoriaEquipo;
        this.direccionWeb = direccionWeb;
    }

    getPais(){

        return this.pais;

    }

    getInformacionSecundaria(){

        return "<ul>" + 
        
        "<li>Nombre del director del equipo: " + this.nombreDirector  + "</li>"+ 
        "<li>Categoría: " + this.categoriaEquipo + "</li>"+
        
        "</ul>"

    }

    datosBasicos(){

        return this.nombreEquipo + " (" + this.UCIcode + ")";

    }

    getPaginaWeb(){

        let seccion = document.querySelector("main section");

        let parrafo = document.createElement("p");

        let enlace = document.createElement("a");

        enlace.href = this.direccionWeb;
        enlace.textContent = this.direccionWeb;

        parrafo.appendChild(enlace);

        seccion.insertAdjacentElement("beforebegin", parrafo);

    }

    async leerEquipo() {

        try {

            let respuesta = await fetch("js/recursos/lavuelta.json");
            let datos = await respuesta.json();
            let equipoJSON = datos.equipos.find(
                equipo => equipo.codigo_uci === this.UCIcode
            );

            if (equipoJSON) {
                this.alinearCiclistas(equipoJSON.corredores);
            }

        } catch (error) {
            console.error("Error al leer el fichero JSON:", error);
        }
    }

    alinearCiclistas(corredores) {

        corredores.forEach(corredor => {

            let ciclista = new Ciclista(
                corredor.dorsal,
                corredor.nacionalidad,
                corredor.nacionalidad_codigo,
                corredor.nombre,
                corredor.apellidos,
                corredor.fecha_nacimiento
            );

            this.alineacion.push(ciclista);

        });

    }

    mostrarAlineacion() {

        let seccion = document.querySelector("main section");

        // Ordenar los ciclistas por dorsal
        this.alineacion.sort((a, b) => a.getDorsal() - b.getDorsal());

        this.alineacion.forEach(ciclista => {

            let articulo = document.createElement("article");

            let nombre = document.createElement("h3");
            nombre.textContent = ciclista.getNombreCompleto();

            let imagen = document.createElement("img");
            imagen.src = "multimedia/icono.png";
            imagen.alt = "Imagen del ciclista";

            let dorsal = document.createElement("p");
            dorsal.textContent = "Dorsal: " + ciclista.getDorsal();

            let informacion = document.createElement("p");
            informacion.textContent = ciclista.getInformacionAdicional();

            articulo.appendChild(nombre);
            articulo.appendChild(imagen);
            articulo.appendChild(dorsal);
            articulo.appendChild(informacion);

            seccion.appendChild(articulo);

        });

    }

}

//CHECK CODE

const equipo = new Equipo("ALPECIN-PREMIER TECH", "APC", "Bélgica");

equipo.rellenarAtributos(
    "WILLEMS Frederik / KEUKELEIRE Jens",
    "UCI WorldTeam",
    "https://www.lavuelta.es/es/equipo/APT/alpecin-premier-tech"
);

const seccion = document.querySelector("main section");

// Crear los datos básicos del equipo
const encabezado = document.createElement("h3");
encabezado.textContent = equipo.datosBasicos();

const parrafoPais = document.createElement("p");
parrafoPais.textContent = "País: " + equipo.getPais();

seccion.insertAdjacentElement("beforebegin", encabezado);
seccion.insertAdjacentElement("beforebegin", parrafoPais);

seccion.insertAdjacentHTML(
    "beforebegin",
    equipo.getInformacionSecundaria()
);

async function iniciar() {

    equipo.getPaginaWeb();
    await equipo.leerEquipo();
    equipo.mostrarAlineacion();

}

iniciar();
