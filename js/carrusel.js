class Carrusel {
   constructor() {
        this.busqueda = "lavuelta2026";
        this.actual = 0;
        this.maximo = 4;
        this.fotos = [];
        this.getFotografias();
    }
    getFotografias() {
        const flickrAPI = "https://api.flickr.com/services/feeds/photos_public.gne?jsoncallback=?";
        
        $.getJSON(flickrAPI, {
            tags: this.busqueda,
            tagmode: "any",
            format: "json"
        }).done((datos) => {
            this.procesarJSONFotografias(datos);
        });
    }

    procesarJSONFotografias(datos) {
        this.fotos = [];
        let items = datos.items;
        for (let i = 0; i < 5 && i < items.length; i++) {
            let foto = {
                url: items[i].media.m.replace("_m.jpg", "_z.jpg"),
                titulo: items[i].title
            };
            this.fotos.push(foto);
        }
        this.mostrarFotografias();
    }
    mostrarFotografias() {

        let articulo = $("<article></article>");
        let h2 = $("<h2>Instantáneas de LaVuelta</h2>");
        let img = $("<img>").attr({
            src: this.fotos[0].url,
            alt: this.fotos[0].titulo
        });
        articulo.append(h2);
        articulo.append(img);
        
         document.querySelector("main").insertAdjacentElement("afterbegin", articulo[0]);

        setInterval(this.cambiarFotografia.bind(this), 3000);
    }
    cambiarFotografia() {
        if (this.actual >= this.maximo) {
            this.actual = 0;
        } else {
            this.actual++;
        }
        $("article h2 + img").attr({
            src: this.fotos[this.actual].url,
            alt: this.fotos[this.actual].titulo
        });
    }
}
const carrusel = new Carrusel();
