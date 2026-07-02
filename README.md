# Smart Coworking - Sistema de Reservas (Prototipo)

Requisitos básicos:

- Python 3.8+
- Instalar dependencias: `pip install -r requirements.txt`

Ejecutar localmente:

```bash
cd "c:\Users\USUARIO\Desktop\examen Sistema de Reserva de Espacios de Coworking"
python app.py
```

Acceder en el navegador en `http://127.0.0.1:5000/`.

Funcionalidades implementadas:
- Registrar, buscar, actualizar y eliminar reservas.
- Validaciones: campos obligatorios, formato de fecha/hora, inicio < fin, prevención de solapamientos.

Versiones y ejecución rápida

- Versión Flask (requiere Python): ejecutar `run_windows.ps1` en PowerShell (crea venv, instala dependencias y lanza la app).
- Versión estática (sin instalar nada): abrir `static_site\index.html` en tu navegador o ejecutar `run_static.bat`.

Entregables:
- Código fuente Flask: `app.py`, `templates/`, `static/`.
- Versión estática listo para entregar: `static_site/`.

