@echo off
REM Sevalla Deployment Build Script for Windows
REM This script prepares the application for Sevalla deployment

echo =========================================
echo Building Perfume Inventory Manager
echo for Sevalla Deployment
echo =========================================
echo.

REM Check if node_modules exists
if not exist "node_modules" (
    echo Installing dependencies...
    call npm install
    if errorlevel 1 (
        echo Failed to install dependencies
        exit /b 1
    )
    echo Dependencies installed
    echo.
)

REM Clean previous build
if exist "dist" (
    echo Cleaning previous build...
    rmdir /s /q dist
    echo Cleaned
    echo.
)

REM Build the application
echo Building application...
call npm run build
if errorlevel 1 (
    echo Build failed
    exit /b 1
)
echo Build completed
echo.

REM Copy .htaccess to dist
echo Copying .htaccess to dist...
copy public\.htaccess dist\.htaccess >nul
if %errorlevel% equ 0 (
    echo .htaccess copied successfully
) else (
    echo Warning: .htaccess not found in public folder
    echo Creating default .htaccess in dist...
    (
    echo # Apache configuration for SPA
    echo ^<IfModule mod_rewrite.c^>
    echo   RewriteEngine On
    echo   RewriteBase /
    echo   RewriteCond %%{REQUEST_FILENAME} !-f
    echo   RewriteCond %%{REQUEST_FILENAME} !-d
    echo   RewriteRule ^ index.html [L]
    echo ^</IfModule^>
    ) > dist\.htaccess
    echo Default .htaccess created
)
echo.

REM Create deployment info
echo Creating deployment info...
(
echo Perfume Inventory Manager
echo Deployment Build Information
echo ========================================
echo.
echo Build Date: %date% %time%
echo.
echo Deployment Instructions:
echo 1. Upload all files from this 'dist' folder to your Sevalla web root ^(public_html^)
echo 2. Ensure .htaccess file is present in the root
echo 3. Verify Apache mod_rewrite is enabled
echo 4. Access your domain to test the application
echo.
echo Configuration:
echo - Framework: React + Vite
echo - Backend: Supabase ^(already configured^)
echo - Routing: Client-side ^(React Router^)
) > dist\deployment-info.txt
echo Deployment info created
echo.

REM Display summary
echo =========================================
echo Build Complete!
echo =========================================
echo.
echo Output directory: .\dist
echo.
echo Next Steps:
echo   1. Review files in .\dist directory
echo   2. Upload all files to your Sevalla hosting
echo   3. Ensure .htaccess is in the web root
echo   4. Test your application
echo.
echo For detailed instructions, see DEPLOYMENT.md
echo =========================================
pause