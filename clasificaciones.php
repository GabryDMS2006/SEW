<?php
declare(strict_types=1);
require_once 'php/controladorClasificaciones.php';

$controlador = new ControladorClasificaciones();
$contenidoMain = $controlador->obtenerContenidoMain();
?>

<!DOCTYPE HTML>

<html lang="es">

<head>
    <!-- Datos que describen el documento -->
    <meta charset="UTF-8" />
    <title>LaVuelta2026: Clasificaciones</title>

    <meta name="author" content="Gabriela Dayana Montañez Suárez" />
    <meta name="description" content="Documento clasificaciones.php del proyecto LaVuelta2026" />

    <meta name="viewport" content="width=device-width, initial-scale=1.0" />

    <!--Enlace a las hojas de estilo-->
    <link rel="stylesheet" type="text/css" href="estilo/estilo.css" />
    <link rel="stylesheet" type="text/css" href="estilo/layout.css" />
    <link rel="icon" type="image/jpg" href="multimedia/iconoWeb.jpg" />

    <script src="js/menu.js" defer></script>
    <script src="js/buscador.js" defer></script>
    
</head>

<body>
    <!-- contenido de clasificaciones.php  -->

    <header>
        <h1>
            LaVuelta2026
        </h1>

        <button type="button" aria-label="Abrir menú de navegación" aria-expanded="false">☰</button>

        <nav>

            <a href="index.html" title="Página incial de la web">Inicio</a>
            <a href="ciclista.html" title="Muestra información sobre un ciclista concreto">Ciclista</a>
            <a href="equipo.html" title="Muestra información sobre un equipo completo">Equipo</a>
            <a href="etapa.html" title="Muestra información sobre una etapa concreta">Etapa</a>
            <a href="meteorologia.html" title="Información sobre el clima">Meteorología</a>
            <a href="clasificaciones.php" title="Muestra las clasificaciones" aria-current="page">Clasificaciones</a>
            <a href="juegos.html" title="Muestra los juegos">Juegos</a>
            <a href="ayuda.html" title="Muestra el panel de ayuda al usuario para un mayor entendimiento">Ayuda</a>

        </nav>
    </header>

    <!-- Herramientas -->
    <div>
        <search aria-label="Buscador">
            <label for="busqueda"><img src="multimedia/buscador.png" width="16" height="16" alt="icono lupa" /></label>
            <input type="search" id="busqueda" aria-label="Buscar" placeholder="Buscar…" />
        </search>

        <a href="php/admin.php" title="Acceso a la administracion">
            <img src="multimedia/admin.png" alt="icono admin" width="16" height="16" />
            Admin
        </a>
    </div>


    <nav>
        <ol>

            <li><a href="index.html">Inicio</a></li>
            <li aria-hidden="true">&gt;&gt;</li>
            <li>Clasificaciones</li>

        </ol>

    </nav>

    <main>

        <?= $contenidoMain ?>
        
    </main>

    <footer>
        <p>Gabriela Dayana Montañez Suárez</p>

        <address>
            <a href="mailto:UO306625@uniovi.es">UO306625@uniovi.es</a>
        </address>

    </footer>

</body>

</html>