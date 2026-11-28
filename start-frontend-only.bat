@echo off
chcp 65001 >nul
title 🟢 Frontend Next.js

echo.
echo ╔═══════════════════════════════════════════════════════════╗
echo ║          🟢 Starting Frontend Next.js Web Only            ║
echo ╚═══════════════════════════════════════════════════════════╝
echo.

cd /d D:\Dev\nextJs\keuangan-web

echo 🌐 Starting Next.js Development Server...
echo 🌐 Web will be available at: http://localhost:3000
echo.
echo 💡 Press Ctrl+C to stop the server
echo.

npm run dev
