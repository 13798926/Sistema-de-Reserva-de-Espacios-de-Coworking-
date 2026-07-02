# Run this PowerShell script to create a venv, install requirements and run the Flask app.
Param()
Write-Host "Preparing to run Flask app..."

if (-not (Get-Command python -ErrorAction SilentlyContinue)) {
    Write-Host "Python no está disponible en PATH. Instala Python 3.8+ y marca 'Add to PATH' en el instalador." -ForegroundColor Yellow
    exit 1
}

python -m venv .venv
Write-Host "Activating virtual environment..."
. .\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
Write-Host "Starting Flask app..."
python app.py
