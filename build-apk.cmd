@echo off
setlocal
set "JAVA_HOME=C:\Program Files\Microsoft\jdk-17.0.20.101-hotspot"
set "ANDROID_HOME=C:\Android"

echo ========================================================
echo  Building BillWave Android APK...
echo ========================================================
echo [1/3] Building Web Distribution...
cd /d "%~dp0client"
call npm run build
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Web build failed!
    exit /b %ERRORLEVEL%
)

echo [2/3] Syncing Capacitor Assets...
call npx cap sync android
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Capacitor sync failed!
    exit /b %ERRORLEVEL%
)

echo [3/3] Compiling Android APK with Gradle...
cd /d "%~dp0client\android"
call gradlew.bat assembleDebug
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Gradle build failed!
    exit /b %ERRORLEVEL%
)

echo.
echo ========================================================
echo  BUILD SUCCESSFUL!
echo ========================================================
copy /Y "%~dp0client\android\app\build\outputs\apk\debug\app-debug.apk" "%~dp0BillWave.apk" >nul
if exist "%USERPROFILE%\Downloads" (
    copy /Y "%~dp0client\android\app\build\outputs\apk\debug\app-debug.apk" "%USERPROFILE%\Downloads\BillWave.apk" >nul
)

echo  APK Generated at: %~dp0BillWave.apk
echo  APK Copied to Downloads: %USERPROFILE%\Downloads\BillWave.apk
echo ========================================================
endlocal
