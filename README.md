# Gestión · Volumen Sur

Sistema del estudio: clientes, seguimientos, trabajos, tareas, presupuestos, facturas y remitos, análisis climático y tablero. Es una página estática (HTML, CSS y JavaScript, sin compilar) servida con GitHub Pages.

**Este repositorio es público y no contiene datos de clientes en claro.**

- Los datos y adjuntos se guardan en otro repositorio, **privado** (`gestion-datos`): `datos.json` y la carpeta `adjuntos/`.
- La clave de acceso de GitHub queda cifrada en cada dispositivo (AES-GCM, PBKDF2) y se abre con la clave personal.
- `obra/` es la página que ve cada cliente. `obra/datos/` guarda archivos cifrados; la clave de cada uno viaja solo en el link, después del `#`.

## Poner en marcha

1. Crear el repositorio privado `gestion-datos`.
2. Crear una clave de acceso (fine-grained token) con **Contents: Read and write** solo para `gestion-datos` y `gestion`.
3. Abrir la página, pegarla y elegir una clave personal. Se repite una vez por dispositivo.

## Archivos

| Archivo | Qué hace |
|---|---|
| `js/app.js` | Pantallas y formularios |
| `js/store.js` | Guardado en GitHub, copia sin conexión, adjuntos |
| `js/clima.js`, `js/smn.js` | Análisis climático y normales SMN 1991–2020 |
| `js/codigo.js` | Códigos urbanos de Trelew, Rawson, Puerto Madryn y Trevelin |
| `js/crono.js`, `js/tramites.js` | Cronograma en días hábiles y trámites por tipo de intervención |
| `js/doc.js` | Formato del presupuesto |
| `js/core.js` | Datos del estudio (`ESTUDIO`), formatos y cifrado |
| `obra/`, `js/obra.js` | Página del cliente |

Datos climáticos: Servicio Meteorológico Nacional, Estadísticas Climatológicas Normales 1991–2020.
