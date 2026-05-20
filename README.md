# Asientos contables (Perú)

Aplicación web estática (HTML, CSS y JavaScript) para registrar productos y generar asientos contables de referencia según el **PCGE** (Plan Contable General Empresarial de Perú).

## Uso

Abra `index.html` en el navegador (doble clic o servidor local):

```bash
# Opcional: servidor local
python3 -m http.server 8080
```

Luego visite `http://localhost:8080`.

## Datos que ingresa

| Campo | Descripción |
|-------|-------------|
| Nombre del producto | Texto libre |
| Costo / precio base | Monto en soles **sin IGV** |
| Tipo | **Venta** o **Compra** |

## Asientos generados (hardcodeados)

- **IGV:** 18% sobre la base imponible.
- **Venta:** Debe 121 · Haber 701 y 40111.
- **Compra:** Debe 601 y 40111 · Haber 421.

> Solo fines educativos. En producción conviene validar con un contador y adaptar cuentas según el giro del negocio (servicios, inventario, etc.).

## Estructura

```
Asientos/
├── index.html
├── css/estilos.css
├── js/app.js
└── README.md
```

## Git y GitHub Pages

Repositorio: [Rolf-droid/asientos-contables](https://github.com/Rolf-droid/asientos-contables)

Sitio publicado (tras activar Pages): **https://rolf-droid.github.io/asientos-contables/**

### Subir cambios (con token en la URL)

```bash
cd "/Volumes/rolando - Datos/Asientos"
git push https://TU_TOKEN@github.com/Rolf-droid/asientos-contables.git main
```

### Activar GitHub Pages

En GitHub: **Settings → Pages → Build and deployment → Deploy from branch** → rama `main`, carpeta `/ (root)` → Save.
