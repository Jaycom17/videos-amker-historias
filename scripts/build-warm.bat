@echo off
cd /d D:\proyectos\video-funny
call pnpm schema:build
if errorlevel 1 exit /b 1
node scripts\plan-story.mjs --project=herencia
if errorlevel 1 exit /b 1
node scripts\sync-project.mjs
if errorlevel 1 exit /b 1
call pnpm --filter @vf/studio typecheck
