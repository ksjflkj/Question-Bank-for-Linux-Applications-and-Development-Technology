@echo off
setlocal
cd /d "%~dp0"
git submodule update --init --recursive || goto :fail
if not exist ".venv\Scripts\python.exe" python -m venv .venv || goto :fail
".venv\Scripts\python.exe" -m pip install -r requirements.txt || goto :fail
call npm ci --prefix tools --ignore-scripts --no-audit --no-fund || goto :fail
".venv\Scripts\python.exe" -X utf8 tools\build.py || goto :fail
echo Build complete. Open the HTML file in this folder.
pause
exit /b 0
:fail
echo Build failed. See the error above and README.md.
pause
exit /b 1
