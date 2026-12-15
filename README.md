# Hola Mundo PaaS — Vercel

Proyecto mínimo (sin dependencias) para la tarea **GPWP-139 (PaaS)**.

- **Estudiante:** Ioshua Rosero (`igabrielrm`)
- **Proyecto:** ESPACIO
- **Plataforma:** Vercel

## Qué incluye
- Dashboard web moderno (HTML5 + CSS + Vanilla JS).
- **Banner dinámico de ambiente:** detecta `PROD / Production` vs `QA / Preview`.
  - Fuente principal: endpoint `/api/env` (lee `VERCEL_ENV` en Vercel).
  - Fallback: heurística por hostname/subdominio.
- **Calculadora interactiva de costos/cuotas:** compara Vercel Hobby ($0), Vercel Pro ($20) y estimación base de AWS Elastic Beanstalk (EC2).
- **Checklist interactivo** de los 6 criterios de rúbrica (se guarda en `localStorage`).

## Estructura
```text
hola-mundo-vercel/
├── api/
│   └── env.js          # Serverless function: expone VERCEL_ENV
├── app.js              # Lógica UI (ambiente, calculadora, checklist)
├── index.html          # Dashboard
├── styles.css          # Estilos
├── vercel.json         # Config mínima
├── .gitignore
└── README.md
```

## Ejecución local
Es un sitio estático. Puedes abrir `index.html` directamente o usar un servidor local:

```bash
# Opción simple (Python)
python -m http.server 3000
```

Luego abre: `http://localhost:3000`

> Nota: en local, `/api/env` no se ejecuta como función serverless a menos que uses `vercel dev`. El frontend mostrará "Local" por fallback.

## Despliegue en Vercel (resumen)
1. Subir este folder como repositorio en GitHub.
2. Importar el repo en Vercel.
3. Configurar rama `main` como Production.
4. Habilitar Preview para rama `qa`.
5. (Opcional) definir variable `VITE_APP_ENV` si se usa un framework; en este proyecto la detección usa `VERCEL_ENV` vía `/api/env`.

## Variables de entorno relevantes
- `VERCEL_ENV` (provista por Vercel): `production`, `preview`, `development`.
- `VERCEL_GIT_COMMIT_REF` (provista por Vercel): rama del despliegue.

## URL
- Producción (main): _pendiente_
- QA/Preview (qa): _pendiente_
