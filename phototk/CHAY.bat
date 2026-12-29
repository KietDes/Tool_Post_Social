@echo off
chcp 65001 >nul
title TKUP Post - PhotoTK
set PYTHONUTF8=1
"%USERPROFILE%\PhotoTK\runtime\python.exe" -s "%~dp0cau_noi.py"
pause
