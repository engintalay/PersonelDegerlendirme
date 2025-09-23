@echo off
setlocal

set "PHP_DIR=php"
set "PHP_EXE=%PHP_DIR%\php.exe"
set "HOST=localhost"
set "PORT=8000"

if not exist "%PHP_EXE%" (
    echo PHP executable not found at %PHP_EXE%
    echo Please run firstrun.cmd first to download and extract PHP.
    pause
    exit /b 1
)

echo Starting PHP built-in server on %HOST%:%PORT% ...
start http://%HOST%:%PORT%
"%PHP_EXE%" -S %HOST%:%PORT%

endlocal
