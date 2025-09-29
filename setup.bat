@echo off
REM Todo App Setup Script for Windows

echo 🚀 Setting up Todo App...

REM Check if Docker is installed
docker --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker is not installed. Please install Docker Desktop first.
    pause
    exit /b 1
)

docker-compose --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker Compose is not installed. Please install Docker Desktop first.
    pause
    exit /b 1
)

echo ✅ Docker and Docker Compose are installed

REM Create environment files if they don't exist
if not exist backend\.env (
    echo 📝 Creating backend environment file...
    copy backend\env.example backend\.env
    echo ✅ Backend environment file created
)

if not exist frontend\.env.local (
    echo 📝 Creating frontend environment file...
    echo NEXT_PUBLIC_API_URL=http://localhost:8080 > frontend\.env.local
    echo ✅ Frontend environment file created
)

REM Start services with Docker Compose
echo 🐳 Starting services with Docker Compose...
docker-compose up -d

echo ⏳ Waiting for services to start...
timeout /t 10 /nobreak >nul

REM Check if services are running
docker-compose ps | findstr "Up" >nul
if %errorlevel% equ 0 (
    echo ✅ Services are running!
    echo.
    echo 🌐 Access your application:
    echo    Frontend: http://localhost:3000
    echo    Backend API: http://localhost:8080
    echo    MongoDB: localhost:27017
    echo.
    echo 📚 To stop the services, run: docker-compose down
    echo 📚 To view logs, run: docker-compose logs -f
) else (
    echo ❌ Failed to start services. Check the logs with: docker-compose logs
    pause
    exit /b 1
)

pause
