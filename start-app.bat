@echo off
echo ========================================
echo Starting Todo App Services
echo ========================================
echo.

REM Check if backend .env exists
if not exist backend\.env (
    echo ❌ Backend .env file not found!
    echo Please run setup-local.bat first
    pause
    exit /b 1
)

REM Check if frontend .env.local exists
if not exist frontend\.env.local (
    echo ❌ Frontend .env.local file not found!
    echo Please run setup-local.bat first
    pause
    exit /b 1
)

echo Starting Backend Server...
start "Todo Backend" cmd /k "cd backend && echo Starting backend server... && go run main.go"

echo Waiting for backend to start...
timeout /t 3 /nobreak >nul

echo Starting Frontend Server...
start "Todo Frontend" cmd /k "cd frontend && echo Starting frontend server... && npm run dev"

echo.
echo ========================================
echo Services Starting!
echo ========================================
echo.
echo Backend: http://localhost:8080
echo Frontend: http://localhost:3000
echo.
echo Both terminals will open automatically.
echo Close the terminals to stop the services.
echo.
echo Press any key to open the application in your browser...
pause >nul

start http://localhost:3000
