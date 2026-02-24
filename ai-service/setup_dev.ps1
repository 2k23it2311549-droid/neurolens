<script>
# PowerShell helper to bootstrap a Python virtual environment for the AI service
$venv = "venv"
if (-Not (Test-Path $venv)) {
  python -m venv $venv
}
& $venv\Scripts\Activate.ps1
pip install -r requirements.txt
Write-Host "Dev environment ready. Run: uvicorn app:app --reload --port 8000 --host 0.0.0.0"
</script>
