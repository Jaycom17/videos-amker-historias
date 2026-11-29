@echo off
cd /d D:\proyectos\video-funny
call pnpm check
if errorlevel 1 exit /b 1
node scripts\check-story.mjs --project=herencia
