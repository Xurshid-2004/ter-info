@echo off
setlocal
set "ROOT=%~dp0"
npm --prefix "%ROOT%frontend" run dev
if errorlevel 1 pause
