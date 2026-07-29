# Inventario de Equipos Escolares - Ignacio Manuel Altamirano

## Instalación rápida

1. Descomprime la carpeta del archivo inventario.zip
2. Abre el archivo index.html con tu navegador (Chrome, Edge, Firefox)
3. La aplicación funciona completamente offline

## Primer uso

- **Usuario inicial**: admin
- **Contraseña inicial**: admin123
- **Acción recomendada**: cambia la contraseña después de acceder

## Funciones principales

- **Inventario por categorías**: COMPUTADORAS, MOUSE, ROUTERS, IMPRESORAS, TECLADOS, MONITORES
- **Agregar/Editar/Eliminar** equipos (solo admin puede eliminar)
- **Subir fotos** de equipos y visualizarlas
- **Exportar datos** en JSON (para backup/transferencia entre PCs)
- **Importar datos** desde JSON previamente exportado
- **Exportar CSV** por categoría para reportes
- **Dashboard** con contadores de equipos por categoría

## Uso

1. Inicia sesión con admin/admin123
2. Elige una categoría en el panel lateral
3. Haz clic en "+ AGREGAR EQUIPO" para añadir nuevos equipos
4. Sube foto haciendo clic en el área de imagen
5. Edita equipos con el botón ✏️ o cambia la foto con el botón 🖼️
6. Elimina equipos con el botón 🗑️ (solo disponible para admin)
7. Exporta datos regularmente usando "EXPORTAR JSON" para backup

## Transferir datos entre PCs

1. En PC A: abre la app → "EXPORTAR JSON" → guardará archivo inventario.json
2. En PC B: abre la app → "IMPORTAR JSON" → selecciona el archivo descargado
3. Los datos se moverán entre equipos sin perder información

## Características de seguridad

- Base de datos local (IndexedDB) — no se envía a servidores
- Contraseñas almacenadas localmente
- Solo admin puede eliminar registros
- Registros de usuarios independientes por navegador/equipo

## Requisitos mínimos

- Windows 7+ (o Mac, Linux)
- Navegador moderno: Chrome, Edge, Firefox o Safari
- 50 MB de espacio libre (la app ocupa ~100 KB)

## Notas

- Los datos se guardan automáticamente en el navegador
- Si limpias el caché del navegador, se borra la Base de datos; usa "EXPORTAR JSON" para hacer backup
- Compatible con 2 GB RAM o menos
- Funciona totalmente offline sin conexión a Internet

---
Versión 1.0 — Julio 2026
