@echo off
REM Wrapper for Vicky's scheduled jobs. Called by Task Scheduler.
REM
REM Everything is absolute on purpose: a scheduler-launched process does not
REM inherit the interactive shell's PATH, so a bare `python` fails silently
REM while the task still reports exit 0.
REM
REM Keep CRLF line endings. cmd.exe mis-parses LF and starts complaining
REM about its own REM lines.
REM
REM Output goes to a private file first and is appended to the shared log at
REM the end. When the laptop wakes after 07:30, Task Scheduler starts the
REM missed jobs at the same second; with both redirecting straight into
REM schedule.log, the second could not open it, never ran, and still reported
REM exit 0 (seo-daily on 2026-12-03).
REM
REM   run_job.cmd daily | health | weekly | backfill
setlocal
set "ROOT=C:\Users\gardo\Vicky_organized\Vicky"
set "PY=C:\Users\gardo\AppData\Local\Python\pythoncore-3.14-64\python.exe"
set "LOGDIR=%ROOT%\vicky_data\state\logs"
set "LOG=%LOGDIR%\schedule.log"
set "OUT=%LOGDIR%\run-%1-%RANDOM%%RANDOM%.tmp"
set "STARTED=%date% %time%"
cd /d "%ROOT%"
"%PY%" -m agents.seo %* > "%OUT%" 2>&1
set "RC=%errorlevel%"
set /a TRIES=0
:append
(echo [%STARTED%] --- %* --- & type "%OUT%" & echo [%date% %time%] exit=%RC%) >> "%LOG%" 2>nul && goto appended
set /a TRIES+=1
if %TRIES% GEQ 60 goto appended
ping -n 2 127.0.0.1 >nul
goto append
:appended
del "%OUT%" 2>nul
REM Hand python's exit code to Task Scheduler. Without this the task
REM reported 0 every morning, including the ones that failed.
endlocal & exit /b %RC%
