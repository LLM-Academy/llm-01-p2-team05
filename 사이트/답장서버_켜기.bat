@echo off
chcp 65001 >nul
title Sowongil reply server
cd /d "%~dp0"
set "PYEXE="
where py >nul 2>nul && set "PYEXE=py -3"
if not defined PYEXE (python --version >nul 2>nul && set "PYEXE=python")
if not defined PYEXE (
  echo.
  echo [!] Python is not installed on this computer.
  echo     Install it from https://www.python.org/downloads/
  echo     and check "Add python.exe to PATH" during setup.
  echo.
  pause
  exit /b 1
)
%PYEXE% -X utf8 "도구\답장서버_켜기.py"
if errorlevel 1 pause
