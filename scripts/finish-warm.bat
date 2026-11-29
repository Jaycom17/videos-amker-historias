@echo off
cd /d D:\proyectos\video-funny
node scripts\export-package.mjs
if errorlevel 1 exit /b 1
node scripts\check-story.mjs --project=anillo
