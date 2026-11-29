@echo off
cd /d D:\proyectos\video-funny
call pnpm schema:build
if errorlevel 1 exit /b 1
node scripts\tts.mjs --text-file=projects/casa/script.txt --out-dir=projects/casa/audio --project=casa --voice=es-MX-DaliaNeural --rate=+22%%
if errorlevel 1 exit /b 1
node scripts\analyze-audio.mjs --dir=projects/casa/audio
if errorlevel 1 exit /b 1
node scripts\plan-story.mjs --project=casa
if errorlevel 1 exit /b 1
node scripts\sync-project.mjs --project=casa
