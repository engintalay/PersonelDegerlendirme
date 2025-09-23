@echo off
setlocal

set "URL=https://downloads.php.net/~windows/releases/php-8.4.12-nts-Win32-vs17-x64.zip"
set "OUTFILE=php-8.4.12-nts-Win32-vs17-x64.zip"

echo Downloading %URL% ...
powershell -Command "Invoke-WebRequest -Uri '%URL%' -OutFile '%OUTFILE%'"

if exist "%OUTFILE%" (
    echo Download completed: %OUTFILE%
    echo Extracting to php folder...
    powershell -Command "Expand-Archive -Path '%OUTFILE%' -DestinationPath 'php' -Force"
    if exist "php" (
        echo Extraction completed.
    ) else (
        echo Extraction failed.
    )
) else (
    echo Download failed.
    exit /b 1
)

endlocal