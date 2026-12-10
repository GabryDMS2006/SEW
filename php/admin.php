<?php
//Declarar el uso estricto de tipos
declare(strict_types=1);
//Cargar controladorAdmin.php
require_once 'controladorAdmin.php';
//Crear instancia de la clase ControladorAdmin
$controlador = new ControladorAdmin();
//Invocar al método para obtener el contenido completo que se incorpora a <main> de Admin
$contenidoMain = $controlador->obtenerContenidoMain();
?>
<!DOCTYPE HTML>

<html lang="es">

<head>
    <meta charset="UTF-8" />
    <title>LaVuelta2026: Administración</title>

    <meta name="author" content="Gabriela Dayana Montañez Suárez" />
    <meta name="description" content="Documento admin.php del proyecto LaVuelta2026" />

    <meta name="viewport" content="width=device-width, initial-scale=1.0" />

    <!--Enlace a las hojas de estilo-->
    <link rel="stylesheet" type="text/css" href="../estilo/estilo.css" />
    <link rel="stylesheet" type="text/css" href="../estilo/layout.css" />
    <link rel="icon" type="image/jpg" href="../multimedia/iconoWeb.jpg" />

    <script src="../js/menu.js" defer></script>
    <script src="../js/buscador.js" defer></script>
</head>

<body>

    <header>
        <h1>
            LaVuelta2026
        </h1>

        <button type="button" aria-label="Abrir menú de navegación" aria-expanded="false">☰</button>

        <nav>

            <a href="../index.html" title="Página inicial de la web">Inicio</a>
            <a href="../ciclista.html" title="Muestra información sobre un ciclista concreto">Ciclista</a>
            <a href="../equipo.html" title="Muestra información sobre un equipo completo">Equipo</a>
            <a href="../etapa.html" title="Muestra información sobre una etapa concreta">Etapa</a>
            <a href="../meteorologia.html" title="Información sobre el clima">Meteorología</a>
            <a href="../clasificaciones.php" title="Muestra las clasificaciones">Clasificaciones</a>
            <a href="../juegos.html" title="Muestra los juegos">Juegos</a>
            <a href="../ayuda.html" title="Muestra el panel de ayuda al usuario para un mayor entendimiento">Ayuda</a>

        </nav>
    </header>

    <div>
        <search aria-label="Buscador">
            <label for="busqueda"><img src="../multimedia/buscador.png" alt="icono lupa" width="16" height="16" /></label>
            <input type="search" id="busqueda" aria-label="Buscar" placeholder="Buscar…" />
        </search>

        <a href="admin.php" title="Acceso a la administracion" aria-current="page">
            <img src="../multimedia/admin.png" alt="icono admin" width="16" height="16" />
            Admin
        </a>
    </div>

    <nav aria-label="migas">
        <ol>

            <li><a href="../index.html">Inicio</a></li>
            <li aria-hidden="true">&gt;&gt;</li>
            <li>Admin</li>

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