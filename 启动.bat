@echo off
chcp 65001 >nul
title DS · 数学查缺补漏
cd /d "%~dp0"

echo.
echo   DS · 数学查缺补漏
echo   ————————————————
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo   没找到 Node.js。请先安装 https://nodejs.org/ ^(选 LTS^)，再双击本文件。
  echo.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo   第一次运行，正在安装依赖，可能要几分钟...
  call npm install --no-audit --no-fund
  if errorlevel 1 (
    echo   依赖安装失败，请检查网络后重试。
    pause
    exit /b 1
  )
)

echo   正在打包...
call npm run build
if errorlevel 1 (
  echo   打包失败，请把上面的报错发给我。
  pause
  exit /b 1
)

echo.
echo   已经打开浏览器。关掉这个黑窗口就会停止服务。
echo   想把本站装成桌面 App：在浏览器地址栏右侧点「安装」。
echo.
start "" http://localhost:4173/
call npm run preview -- --port 4173 --strictPort
