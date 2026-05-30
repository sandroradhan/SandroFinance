@echo off
title Servidor de SandroFinance
echo Iniciando servidor local...
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0lanzar.ps1"
pause
