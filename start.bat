@echo off
echo ========================================
echo   Blog CMS - AI Multi-Agent Platform
echo ========================================
echo.

cd /d "%~dp0"

echo [1/3] Installing backend dependencies...
cd backend
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Backend install failed!
    pause
    exit /b 1
)
cd ..

echo [2/3] Installing frontend dependencies...
cd frontend
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Frontend install failed!
    pause
    exit /b 1
)
cd ..

echo [3/3] Starting services...
echo.
echo Backend:  http://127.0.0.1:3001
echo Frontend: http://127.0.0.1:5173
echo Login:    admin / admin123
echo.

start "Blog-CMS-Backend" cmd /k "cd /d %~dp0backend && npm run dev"
timeout /t 3 >nul
start "Blog-CMS-Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"

echo.
echo Both services started! Opening frontend...
timeout /t 3 >nul
start http://127.0.0.1:5173

echo.
echo Press any key to stop all services...
pause >nul
taskkill /FI "WINDOWTITLE eq Blog-CMS-Backend*" /T /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq Blog-CMS-Frontend*" /T /F >nul 2>&1
echo Services stopped.
