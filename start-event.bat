@echo off
REM Script para iniciar o sistema no dia do evento - Windows
REM CARNAVRAU 2026 - Sistema de Comandas e Caixa

echo ==========================================
echo   CARNAVRAU 2026 - Iniciando Sistemas
echo ==========================================
echo.

REM Pega o IP local
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /c:"IPv4"') do (
    for /f "tokens=1" %%b in ("%%a") do (
        set IP=%%b
        goto :found
    )
)
:found

echo IP Local detectado: %IP%
echo.
echo URLs de Acesso:
echo   Portal:  http://%IP%:3000/sistemas
echo   Garcom:  http://%IP%:3000/garcom/login
echo   Caixa:   http://%IP%:3000/caixa/login
echo.
echo ==========================================
echo.

REM Inicia Backend
echo Iniciando Backend...
start "Backend (API)" cmd /k "cd backend && npm run dev"
timeout /t 3

REM Inicia Frontend
echo Iniciando Frontend...
start "Frontend (Next.js)" cmd /k "cd frontend && npm run dev:local"
timeout /t 5

echo.
echo ==========================================
echo SISTEMAS INICIADOS COM SUCESSO!
echo ==========================================
echo.
echo Configure os tablets/celulares:
echo   1. Conecte no WiFi: [NOME_DO_WIFI]
echo   2. Acesse: http://%IP%:3000/sistemas
echo.
echo NAO FECHE AS JANELAS DOS SERVIDORES!
echo.
echo Pressione qualquer tecla para sair...
pause > nul
