@echo off
echo ========================================
echo    Starting Mock Test Platform
echo ========================================
echo.

echo Starting Backend Server...
start "Backend Server" cmd /k "cd backend && npm run dev"

echo Waiting 5 seconds for backend to start...
timeout /t 5 /nobreak >nul

echo Starting Frontend Server...
start "Frontend Server" cmd /k "cd frontend && npm start"

echo.
echo ========================================
echo    Servers Starting...
echo ========================================
echo.
echo Backend: http://localhost:5000
echo Frontend: http://localhost:3000
echo.
echo Opening frontend in browser...
timeout /t 3 /nobreak >nul
start http://localhost:3000
echo.
echo ========================================
echo    Happy Testing! 🎉
echo ========================================
pause 