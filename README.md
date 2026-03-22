# min8n

CLI interactiva y minimalista para la gestión y generación de flujos de trabajo en n8n mediante IA.

## Instalación

1. Instala las dependencias:
   ```bash
   npm install
   ```

2. Configura las variables de entorno en el archivo `.env`:
   - `GEMINI_API_KEY`: Tu clave de Google AI Studio.
   - `N8N_URL`: URL de tu instancia (ej. `http://localhost:5678`).
   - `MY_N8N_API_KEY`: Tu clave de API de n8n (JWT).

## Uso

### Modo Web (Recomendado)
Inicia la interfaz web en el puerto 3000:
```bash
npm run web
```
Luego abre `http://localhost:3000` en tu navegador.

- <img width="1150" height="819" alt="image" src="https://github.com/user-attachments/assets/3c81998e-5518-4938-845e-7e4f13090cb3" />

### Modo Interactiva (CLI)
Inicia la consola de min8n:
```bash
npm start
```

### Comandos disponibles en CLI:

- `/prompt <descripción>`: Describe en lenguaje natural qué quieres automatizar.
- `/models`: Lista y permite seleccionar entre los modelos de Gemini disponibles (Pro, Flash, etc).
- `/quota`: Verifica el estado de tu cuota de Gemini.
- `/auth <key>`: Actualiza tu clave de Gemini.
- `/exit`: Sale de la aplicación.

<img width="697" height="384" alt="image" src="https://github.com/user-attachments/assets/51a80a8b-2dbd-4240-b80a-ff15cd86fdfc" />


## Desarrollo

Para compilar el proyecto:
```bash
npm run build
```
