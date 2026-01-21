@echo off
echo ========================================
echo    CORPSLINK BACKEND - WINDOWS PG      
echo ========================================
echo.

echo [1/4] Checking PostgreSQL service...
sc query postgresql-x64-16 | find "RUNNING" > nul
if errorlevel 1 (
    echo ❌ PostgreSQL service not running. Starting...
    net start postgresql-x64-16
    timeout /t 5 /nobreak
) else (
    echo ✅ PostgreSQL service is running
)

echo.
echo [2/4] Setting up database...
call node src/config/createDatabase.js

echo.
if errorlevel 1 (
    echo ❌ Database setup failed. Creating manually...
    echo.
    echo Please run these commands in psql:
    echo   CREATE DATABASE corpslink_db;
    echo   \c corpslink_db
    echo.
    echo Then restart this script.
    pause
    exit /b 1
)

echo [3/4] Starting server...
echo.
echo ✅ Server: http://localhost:5000
echo ✅ Socket: http://localhost:5001
echo ✅ Health: http://localhost:5000/health
echo ✅ API: http://localhost:5000/api
echo.
echo Press Ctrl+C to stop
echo.

call npm run dev