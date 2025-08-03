@echo off
echo ========================================
echo    Mock Test Platform Setup Script
echo ========================================
echo.

echo [1/4] Checking Node.js installation...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed!
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)
echo ✓ Node.js is installed

echo.
echo [2/4] Installing backend dependencies...
cd backend
npm install
if %errorlevel% neq 0 (
    echo ERROR: Failed to install backend dependencies!
    pause
    exit /b 1
)
echo ✓ Backend dependencies installed

echo.
echo [3/4] Installing frontend dependencies...
cd ../frontend
npm install
if %errorlevel% neq 0 (
    echo ERROR: Failed to install frontend dependencies!
    pause
    exit /b 1
)
echo ✓ Frontend dependencies installed

echo.
echo [4/4] Setup complete!
echo.
echo ========================================
echo    Next Steps:
echo ========================================
echo.
echo 1. Install MongoDB (if not already installed)
echo    - Download from: https://www.mongodb.com/try/download/community
echo    - OR use MongoDB Atlas (cloud): https://www.mongodb.com/atlas
echo.
echo 2. Configure .env file in backend directory:
echo    - Copy the example from SETUP_GUIDE.md
echo    - Update MONGODB_URI with your connection string
echo.
echo 3. Start the backend server:
echo    cd backend
echo    npm run dev
echo.
echo 4. Start the frontend server (in a new terminal):
echo    cd frontend
echo    npm start
echo.
echo 5. Open http://localhost:3000 in your browser
echo.
echo ========================================
echo    Happy Testing! 🎉
echo ========================================
pause 