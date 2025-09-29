@echo off
echo ========================================
echo Todo App - Local Setup for Windows
echo ========================================
echo.

REM Check if Go is installed
go version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Go is not installed or not in PATH
    echo Please install Go from https://golang.org/dl/
    pause
    exit /b 1
)
echo ✅ Go is installed

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)
echo ✅ Node.js is installed

echo.
echo Setting up Backend...
cd backend

REM Setup Go modules
echo Installing Go dependencies...

REM Fix Go modules access issues
echo Configuring Git for GitHub access...
git config --global url."https://github.com/".insteadOf "git@github.com:" >nul 2>&1
git config --global http.sslverify false >nul 2>&1

echo Configuring Go proxy...
go env -w GOPROXY=https://proxy.golang.org,direct >nul 2>&1
go env -w GOSUMDB=sum.golang.org >nul 2>&1

echo Downloading Go modules...
go mod download
if %errorlevel% neq 0 (
    echo ❌ Failed to download Go modules
    echo Please check your internet connection and try again
    pause
    exit /b 1
)

echo Tidying Go modules...
go mod tidy
if %errorlevel% neq 0 (
    echo ❌ Failed to tidy Go modules
    echo Please check GO_MODULES_FIX.md for troubleshooting
    pause
    exit /b 1
)

REM Create .env file if it doesn't exist
if not exist .env (
    echo Creating backend environment file...
    copy env.example .env
    echo ✅ Backend .env file created
    echo.
    echo ⚠️  IMPORTANT: Please edit backend\.env file with your MongoDB URI
    echo    - For local MongoDB: mongodb://localhost:27017
    echo    - For MongoDB Atlas: mongodb+srv://username:password@cluster.mongodb.net/todoapp
    echo.
)

echo ✅ Backend setup complete
echo.

echo Setting up Frontend...
cd ..\frontend

REM Install npm dependencies
echo Installing Node.js dependencies...
npm install
if %errorlevel% neq 0 (
    echo ❌ Failed to install Node.js dependencies
    pause
    exit /b 1
)

REM Create .env.local file if it doesn't exist
if not exist .env.local (
    echo Creating frontend environment file...
    echo NEXT_PUBLIC_API_URL=http://localhost:8080 > .env.local
    echo ✅ Frontend .env.local file created
)

echo ✅ Frontend setup complete
echo.

echo ========================================
echo Setup Complete!
echo ========================================
echo.
echo Next steps:
echo 1. Edit backend\.env with your MongoDB URI
echo 2. Start MongoDB (if using local installation)
echo 3. Run the backend: cd backend ^&^& go run main.go
echo 4. Run the frontend: cd frontend ^&^& npm run dev
echo 5. Open http://localhost:3000 in your browser
echo.
echo For detailed instructions, see LOCAL_SETUP_WINDOWS.md
echo.
pause
