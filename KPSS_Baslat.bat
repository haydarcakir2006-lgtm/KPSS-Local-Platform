@echo off
title KPSS Web Baslatici

:: 1. XAMPP'i arka planda baslat
start "" "C:\xampp\xampp_start.exe"

:: 2. Node.js API'sini arka planda (pencereyi gizleyerek) calistir
cd /d "%USERPROFILE%\Desktop\kpss-api"
start /B node server.js > nul 2>&1

:: 3. Tarayicida KPSS panelini otomatik ac
start "" "%USERPROFILE%\Desktop\index.html"

exit