@echo off
chcp 65001 >nul
title STREET WALL — Sync New Artworks from D:\WorkingModelmage
echo =======================================================================
echo   STREET WALL 3D PORTFOLIO — AUTO-SYNC FROM D:\WorkingModelmage
echo =======================================================================
echo.
echo Mode options:
echo   - Default (no args): Sync verified works + scan for new files
echo   - --scan           : Scan D:\WorkingModelmage only (no changes)
echo   - --auto-inbox     : Auto-import any brand-new images/MP4s found
echo.
cd /d "%~dp0"
node scripts\sync-drive-works.js %*
echo.
pause
