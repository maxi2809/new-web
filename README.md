# Portal Web — Sistema Integral de Gestión

Aplicación web estática (HTML, CSS y JavaScript puro) para la gestión de auditorías y ensayos de Druida S.A.

## Estructura

```
index.html          Páginas: login, panel, auditorías, ingreso de ensayos y ejecución de auditoría
css/styles.css      Estilos y diseño-responsive
js/app.js           Lógica, validaciones, estados y persistencia en localStorage/sessionStorage
assets/icons/       Iconos SVG (Druida) y logo
docs/               Referencia de estilo de barra lateral (sidebar-dark-reference.html)
```

## Acceso

Usuarios de demostración:

| Usuario | Contraseña |
|---|---|
| `admin` | `admin123` |
| `auditor` | `auditor123` |

Según el origen seleccionado al ingresar (Planta, Conexión o Proveedor), el panel muestra los módulos permitidos.

## Funcionalidades principales

- Login con validación y selección de Planta/Conexión/Proveedor.
- Panel con cuadrícula de módulos y menú lateral estándar.
- Ver ETs con búsqueda y descarga de PDF.
- Ingreso de ensayos en 3 pasos (búsqueda de producto, resultados y resumen).
- Ver ensayos con búsqueda, rango de fechas y presets.
- No conformes con gráfico de tendencia, pendientes, acciones correctivas y NC tratadas.
- Auditorías divididas en Programadas / Parcial / Realizadas, con ejecución por categorías y preguntas, evidencia fotográfica, revisión e informe final.
- Exportación e impresión de informes.

## Ejecución local

Abrir `index.html` en un navegador o servir la carpeta con:

```
python -m http.server 8080 --directory .
```

Luego visitar `http://localhost:8080`.
