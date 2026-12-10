<?php
/*
 * Clase GestorBaseDatos - Capa de Modelo y Persistencia (LaVuelta2026)
 * 
 * Gestiona la conexión con el servidor MySQL, la creación y mantenimiento de la
 * base de datos en Tercera Forma Normal (3FN), la importación de datos desde
 * ficheros heterogéneos (SQL, CSV, JSON y XML), la extracción web mediante scraping
 * y las consultas SQL necesarias para generar las clasificaciones oficiales de LaVuelta 2026.
 *
 * v1 - Jaime Solís Martínez 
 * v2 - B. Cristina Pelayo García-Bustelo
 */

declare(strict_types=1);
require_once 'scraper.php';

class GestorBaseDatos
{
    /* URL base que contiene las clasificaciones para usar en el scraper */
    private string $urlBaseEtapa = "https://www.lavuelta.es/es/clasificaciones/etapa-";

    /* Atributos de conexión a la base de datos */
    private string $server;
    private string $username;
    private string $password;
    private string $database;

    public function __construct()
    {
        $this->server   = "localhost";
        $this->username = "DBUSERSEW";
        $this->password = "DBPSWDSEW";
        $this->database = "lavuelta2026";
    }
    
    /* Establece una conexión con el servidor de bases de datos MySQL */
    private function conectarServidor(): mysqli
    {
        try {
            return new mysqli($this->server, $this->username, $this->password);
        } catch (mysqli_sql_exception $e) {
            throw new Exception("No se pudo conectar con el servidor de base de datos: " . $e->getMessage());
        }
    }   

    /* Establece una conexión con la base de datos */
    private function conectarBaseDatos(): mysqli
    {
        try {
            $conexion = new mysqli($this->server, $this->username, $this->password, $this->database);
            $conexion->set_charset("utf8mb4"); /* Codificación de caracteres para nombres con tildes */
            return $conexion;
        } catch (mysqli_sql_exception $e) {
            throw new Exception("No se pudo conectar con la base de datos '{$this->database}': " . $e->getMessage());
        }
    }

    /* Lee y valida el contenido de un archivo .sql ubicado en la carpeta scripts-SQL */
    private function leerScriptSQL(string $nombreScript): string
    {
        $ruta = dirname(__DIR__) . "/phpscripts-SQL/" . $nombreScript;

        if (!file_exists($ruta)) {
            throw new Exception("No se encuentra el archivo '$ruta'.");
        }

        $contenido = file_get_contents($ruta);
        if ($contenido === false) {
            throw new Exception("No se pudo leer el contenido de '$ruta'.");
        }

        return $contenido;
    }

    /* TODO: Crea la base de datos y todas sus tablas ejecutando el script SQL inicial */
    /* Requiere control de excepciones y finally */
    public function crearBaseDatos(): string
    {
        $conexion = null;
        try {
            $conexion = $this->conectarServidor();
            $script = $this->leerScriptSQL("crearBD-Lavuelta2026.sql");

            $conexion->multi_query($script);
            // Hay que recorrer todos los resultados para que se ejecuten todas las sentencias
            do {
                if ($resultado = $conexion->store_result()) {
                    $resultado->free();
                }
            } while ($conexion->more_results() && $conexion->next_result());

            return "Base de datos creada correctamente.";
        } catch (Exception $e) {
            return "Error al crear la base de datos: " . $e->getMessage();
        } finally {
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }

    /* TODO: Elimina por completo la base de datos (estructura y datos) ejecutando el script SQL de borrado */
    /* Requiere control de excepciones y finally */
    public function borrarBaseDatos(): string
    {
        $conexion = null;
        try {
            $conexion = $this->conectarServidor();
            $this->ejecutarScript($conexion, $this->leerScriptSQL("borrarBD-Lavuelta2026.sql"));
            return "Base de datos borrada correctamente.";
        } catch (Exception $e) {
            return "Error al borrar la base de datos: " . $e->getMessage();
        } finally {
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }
    
    /* TODO: Vacía el contenido de todas las tablas ejecutando el script SQL de reinicialización */
    /* Es necesario rereactivar las claves foráneas antes de finalizar el método */ 
    /* Requiere control de excepciones y finally */
    public function inicializarBaseDatos(): string
    {
        $conexion = null;
        try {
            $conexion = $this->conectarServidor();
            $this->ejecutarScript($conexion, $this->leerScriptSQL("reinicializarBD-Lavuelta2026.sql"));
            return "Base de datos inicializada correctamente.";
        } catch (Exception $e) {
            return "Error al inicializar la base de datos: " . $e->getMessage();
        } finally {
            if ($conexion !== null) {
                $conexion->query("SET FOREIGN_KEY_CHECKS = 1"); // reactivar claves foráneas
                $conexion->close();
            }
        }
    }
    
    /* TODO: Carga la información de las 21 etapas de la carrera desde el archivo en formato CSV (etapas.csv) */
    /* Requiere control de excepciones y finally */
    public function cargarCSV(): string
    {
        $conexion = null;
        $sentencia = null;
        $fichero = null;
        try {
            $ruta = __DIR__ . "/etapas.csv";
            if (!file_exists($ruta)) {
                throw new Exception("No se encuentra el archivo '$ruta'.");
            }

            $conexion = $this->conectarBaseDatos();
            $sentencia = $this->prepararSentencia($conexion, "insertarEtapa.sql");

            $fichero = fopen($ruta, "r");
            if ($fichero === false) {
                throw new Exception("No se pudo abrir 'etapas.csv'.");
            }

            fgetcsv($fichero, 0, ";", '"', ""); // cabecera (lleva BOM)
            $insertadas = 0;

            while (($fila = fgetcsv($fichero, 0, ";", '"', "")) !== false) {
                if (count($fila) < 5) {
                    continue; // línea vacía
                }
                $etapa      = (int) $fila[0];
                $fecha      = trim($fila[1]);                          // ya viene aaaa-mm-dd
                $salida     = trim($fila[2]);
                $llegada    = trim($fila[3]);
                $kilometros = (float) str_replace("km", "", $fila[4]); // "9.4 km" -> 9.4

                $sentencia->bind_param("isssd", $etapa, $fecha, $salida, $llegada, $kilometros);
                $sentencia->execute();
                $insertadas++;
            }
            return "Etapas cargadas correctamente desde CSV: $insertadas.";
        } catch (Exception $e) {
            return "Error al cargar las etapas desde CSV: " . $e->getMessage();
        } finally {
            if ($fichero !== null && $fichero !== false) {
                fclose($fichero);
            }
            if ($sentencia !== null) {
                $sentencia->close();
            }
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }

    /* TODO: Carga los equipos y sus corredores desde el archivo en formato JSON (lavuelta.json) */
    /* Requiere control de excepciones y finally */
    public function cargarJSON(): string
    {
        $conexion = null;
        $stEquipo = null;
        $stCorredor = null;
        try {
            $ruta = __DIR__ . "/../js/lavuelta.json";
            if (!file_exists($ruta)) {
                throw new Exception("No se encuentra el archivo '$ruta'.");
            }
            $datos = json_decode(file_get_contents($ruta), true, 512, JSON_THROW_ON_ERROR);

            $conexion = $this->conectarBaseDatos();
            $stEquipo   = $this->prepararSentencia($conexion, "insertarEquipo.sql");
            $stCorredor = $this->prepararSentencia($conexion, "insertarCorredor.sql");

            $conexion->begin_transaction();
            $numEquipos = 0;
            $numCorredores = 0;

            foreach ($datos["equipos"] as $indice => $equipo) {
                $idEquipo = $indice + 1; // el JSON no trae id: lo generamos
                $codigo   = (string) $equipo["codigo_uci"];
                $nombreEq = (string) $equipo["nombre"];

                $stEquipo->bind_param("iss", $idEquipo, $codigo, $nombreEq);
                $stEquipo->execute();
                $numEquipos++;

                foreach ($equipo["corredores"] as $corredor) {
                    $dorsal       = (int) $corredor["dorsal"];
                    $nombre       = trim($corredor["nombre"] . " " . $corredor["apellidos"]);
                    $nacionalidad = (string) $corredor["nacionalidad_codigo"]; // CHAR(3)

                    $stCorredor->bind_param("issi", $dorsal, $nombre, $nacionalidad, $idEquipo);
                    $stCorredor->execute();
                    $numCorredores++;
                }
            }

            $conexion->commit();
            return "Cargados $numEquipos equipos y $numCorredores corredores desde JSON.";
        } catch (Exception $e) {
            if ($conexion !== null) {
                $conexion->rollback();
            }
            return "Error al cargar los datos desde JSON: " . $e->getMessage();
        } finally {
            if ($stEquipo !== null) {
                $stEquipo->close();
            }
            if ($stCorredor !== null) {
                $stCorredor->close();
            }
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }

    /* TODO: Carga los abandonos de la carrera desde el archivo en formato XML (abandonos.xml) */
    /* Requiere control de excepciones y finally */
    public function cargarXML(): string
    {
        $conexion = null;
        $sentencia = null;
        try {
            $ruta = __DIR__ . "/abandonos.xml";
            if (!file_exists($ruta)) {
                throw new Exception("No se encuentra el archivo '$ruta'.");
            }
            $xml = new SimpleXMLElement(file_get_contents($ruta));

            $conexion = $this->conectarBaseDatos();
            $sentencia = $this->prepararSentencia($conexion, "insertarAbandono.sql");

            $total = 0;
            foreach ($xml->etapa as $etapa) {
                $numEtapa = (int) $etapa["numero"];
                foreach ($etapa->abandono as $abandono) {
                    $dorsal = (int) $abandono["dorsal"];
                    $motivo = trim((string) $abandono);

                    $sentencia->bind_param("iis", $dorsal, $numEtapa, $motivo);
                    $sentencia->execute();
                    $total++;
                }
            }
            return "Abandonos cargados correctamente desde XML: $total.";
        } catch (Exception $e) {
            return "Error al cargar los abandonos desde XML: " . $e->getMessage();
        } finally {
            if ($sentencia !== null) {
                $sentencia->close();
            }
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }

    /* TODO */
    /* Llama al scraper para obtener los corredores clasificados en una etapa concreta */
    /* Para la etapa 21 los datos se leen de etapa21.csv */
    /* Requiere control de excepciones y finally en la lectura del fichero csv */
    private function descargarDatosEtapa(int $numEtapa): array
    {
        if ($numEtapa === 21) {
            $corredores = [];
            $fichero = null;
            try {
                $ruta = __DIR__ . "/etapa21.csv";
                if (!file_exists($ruta)) {
                    throw new Exception("No se encuentra el archivo '$ruta'.");
                }
                $fichero = fopen($ruta, "r");
                if ($fichero === false) {
                    throw new Exception("No se pudo abrir 'etapa21.csv'.");
                }
                fgetcsv($fichero, 0, ";", '"', ""); // cabecera

                while (($fila = fgetcsv($fichero, 0, ";", '"', "")) !== false) {
                    if (count($fila) < 8) {
                        continue;
                    }
                    $corredores[] = new Corredor(...array_map('trim', $fila));
                }
            } finally {
                if ($fichero !== null && $fichero !== false) {
                    fclose($fichero);
                }
            }
            return $corredores;
        }

        $scraper = new ScraperVuelta($this->urlBaseEtapa . $numEtapa);
        return $scraper->procesar();
    }
    
    /* TODO: Vacía las clasificaciones previas y carga desde la etapa 1 hasta la etapa indicada utilizando el método descargarDatosEtapa */
    /* Se debe configurar el tiempo limite con set_time_limit para evitar el limite de tiempo de PHP para operaciones largas */
    /* Requiere control de excepciones y finally */
    public function obtenerClasificacionEtapas(int $etapa): string
    {
        set_time_limit(300);
        $conexion = null;
        $sentencia = null;
        try {
            if ($etapa < 1 || $etapa > 21) {
                throw new Exception("La etapa debe estar entre 1 y 21.");
            }

            $conexion = $this->conectarBaseDatos();
            $conexion->query($this->leerScriptSQL("vaciarClasificacionEtapa.sql"));
            $sentencia = $this->prepararSentencia($conexion, "insertarClasificacionEtapa.sql");

            $total = 0;
            for ($n = 1; $n <= $etapa; $n++) {
                foreach ($this->descargarDatosEtapa($n) as $c) {
                    $dorsal = (int) $c->dorsal;
                    if ($dorsal <= 0) {
                        continue;
                    }
                    $posicion = (int) $c->puesto;
                    $tiempo   = $this->tiempoEnSegundos($c->tiempo);
                    $bonif    = $this->tiempoEnSegundos($c->bonificacion);
                    $penal    = $this->tiempoEnSegundos($c->penalizacion);

                    $sentencia->bind_param("iiiiii", $n, $dorsal, $posicion, $tiempo, $bonif, $penal);
                    $sentencia->execute();
                    $total++;
                }
            }
            return "Clasificaciones cargadas hasta la etapa $etapa: $total registros.";
        } catch (Exception $e) {
            return "Error al obtener las clasificaciones: " . $e->getMessage();
        } finally {
            if ($sentencia !== null) {
                $sentencia->close();
            }
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }
    
    /* TODO: Método que abre una única conexión, detecta cual es la última etapa y devuelve todos los datos de las clasificaciones */
    /* Requiere control de excepciones y finally */
    public function obtenerDatosClasificaciones(): array
    {
         $conexion = null;
        try {
            $conexion = $this->conectarBaseDatos();

            $filas = $this->consultar($conexion, "consultarUltimaEtapa.sql", "", []);
            $etapa = (int) ($filas[0]["ultima"] ?? 0); // MAX() devuelve NULL si no hay datos

            if ($etapa === 0) {
                return [
                    'etapaActual' => 0,
                    'infoEtapa'   => "",
                    'etapa'       => [],
                    'general'     => [],
                    'equipos'     => []
                ];
            }

            return [
                'etapaActual' => $etapa,
                'infoEtapa'   => $this->obtenerInfoEtapa($conexion, $etapa),
                'etapa'       => $this->obtenerClasificacionEtapaIndividual($conexion, $etapa),
                'general'     => $this->obtenerClasificacionGeneral($conexion, $etapa),
                'equipos'     => $this->obtenerClasificacionEquipos($conexion, $etapa)
            ];
        } catch (Exception $e) {
            // El controlador muestra este mensaje en la vista
            throw new Exception("Error al consultar las clasificaciones: " . $e->getMessage());
        } finally {
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }

    /* TODO: Devuelve el texto ("Salida > Llegada - dd/mm/aaaa") de una etapa concreta */
    private function obtenerInfoEtapa(mysqli $conexion, int $etapa): string
    {
         $filas = $this->consultar($conexion, "consultarInfoEtapa.sql", "i", [$etapa]);
        if (empty($filas)) {
            return "";
        }
        $fecha = (new DateTime($filas[0]["fecha"]))->format("d/m/Y");
        return $filas[0]["salida"] . " > " . $filas[0]["llegada"] . " – " . $fecha;
    
    }

    /* TODO: Clasificación individual de una etapa concreta */
    private function obtenerClasificacionEtapaIndividual(mysqli $conexion, int $etapa): array
    {
        return $this->consultar($conexion, "consultarClasificacionEtapa.sql", "i", [$etapa]);
    }

    /* TODO: Clasificación general individual acumulada hasta $hastaEtapa */
    private function obtenerClasificacionGeneral(mysqli $conexion, int $hastaEtapa): array
    {
        $filas = $this->consultar($conexion, "consultarClasificacionGeneral.sql", "ii", [$hastaEtapa, $hastaEtapa]);

        $resultado = [];
        foreach ($filas as $indice => $fila) {
            $resultado[] = [
                "posicion"     => $indice + 1,
                "dorsal"       => $fila["dorsal"],
                "ciclista"     => $fila["ciclista"],
                "nacionalidad" => $fila["nacionalidad"],
                "equipo"       => $fila["equipo"],
                "tiempo"       => $fila["tiempo_total"]
            ];
        }
        return $resultado;
    }

    /* TODO: Clasificación general por equipos hasta $hastaEtapa (suma de los 3 mejores tiempos por etapa) */
    private function obtenerClasificacionEquipos(mysqli $conexion, int $hastaEtapa): array
    {
        $filas = $this->consultar($conexion, "consultarClasificacionEquipos.sql", "i", [$hastaEtapa]);

        $totales = [];
        $contados = [];
        foreach ($filas as $fila) {
            $id    = $fila["id_equipo"];
            $clave = $fila["etapa"] . "-" . $id;

            if (!isset($totales[$id])) {
                $totales[$id] = [
                    "codigo_uci" => $fila["codigo_uci"],
                    "equipo"     => $fila["equipo"],
                    "segundos"   => 0
                ];
            }
            $contados[$clave] = $contados[$clave] ?? 0;

            // Solo cuentan los 3 mejores tiempos del equipo en cada etapa
            if ($contados[$clave] < 3) {
                $totales[$id]["segundos"] += (int) $fila["tiempo_segundos"];
                $contados[$clave]++;
            }
        }

        uasort($totales, fn(array $a, array $b): int => $a["segundos"] <=> $b["segundos"]);

        $resultado = [];
        $posicion = 1;
        foreach ($totales as $equipo) {
            $s = $equipo["segundos"];
            $resultado[] = [
                "posicion"   => $posicion++,
                "codigo_uci" => $equipo["codigo_uci"],
                "equipo"     => $equipo["equipo"],
                "tiempo"     => sprintf("%02d:%02d:%02d", intdiv($s, 3600), intdiv($s % 3600, 60), $s % 60)
            ];
        }
        return $resultado;
    }


    /* Convierte cadenas de tiempo ("04h 58' 01''", "B : 10''") a segundos enteros */
    private function tiempoEnSegundos(string $tiempo): int
    {
        $limpio = trim(str_replace(['B :', 'P :', '+', 'h', "''", "'"], ' ', $tiempo));

        if ($limpio === '' || $limpio === '-') {
            return 0;
        }

        $partes = array_map('intval', preg_split('/\s+/', $limpio));

        if (count($partes) === 3) {
            return ($partes[0] * 3600) + ($partes[1] * 60) + $partes[2];
        }
        if (count($partes) === 2) {
            return ($partes[0] * 60) + $partes[1];
        }

        return $partes[0] ?? 0;
    }

    /* Ejecuta todas las sentencias de un script (varias consultas) */
    private function ejecutarScript(mysqli $conexion, string $script): void
    {
        $conexion->multi_query($script);
        do {
            if ($resultado = $conexion->store_result()) {
                $resultado->free();
            }
        } while ($conexion->more_results() && $conexion->next_result());
    }

    /* Prepara una sentencia a partir de un script con marcadores ? */
    private function prepararSentencia(mysqli $conexion, string $nombreScript): mysqli_stmt
    {
        $sql = rtrim($this->leerScriptSQL($nombreScript), " \t\r\n;");
        return $conexion->prepare($sql);
    }

    /* Ejecuta una consulta preparada de un script y devuelve todas las filas */
    private function consultar(mysqli $conexion, string $script, string $tipos, array $parametros): array
    {
        $sentencia = $this->prepararSentencia($conexion, $script);
        try {
            if ($tipos !== "") {
                $sentencia->bind_param($tipos, ...$parametros);
            }
            $sentencia->execute();
            return $sentencia->get_result()->fetch_all(MYSQLI_ASSOC);
        } finally {
            $sentencia->close();
        }
    }

} // Fin de la clase GestorBaseDatos
