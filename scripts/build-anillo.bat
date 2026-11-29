@echo off
cd /d D:\proyectos\video-funny
call pnpm schema:build
if errorlevel 1 exit /b 1
node scripts\tts.mjs --text-file=projects/anillo/script.txt --out-dir=projects/anillo/audio --project=anillo --voice=es-MX-DaliaNeural --rate=+22%%
if errorlevel 1 exit /b 1
node scripts\analyze-audio.mjs --dir=projects/anillo/audio
if errorlevel 1 exit /b 1
node scripts\plan-story.mjs --project=anillo
if errorlevel 1 exit /b 1
node scripts\sync-project.mjs --project=anillo
