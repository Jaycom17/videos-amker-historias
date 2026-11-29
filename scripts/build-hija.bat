@echo off
cd /d D:\proyectos\video-funny
call pnpm schema:build
if errorlevel 1 exit /b 1
node scripts\tts.mjs --text-file=projects/hija/script.txt --out-dir=projects/hija/audio --project=hija --voice=es-MX-JorgeNeural --rate=+22%%
if errorlevel 1 exit /b 1
node scripts\analyze-audio.mjs --dir=projects/hija/audio
if errorlevel 1 exit /b 1
node scripts\plan-story.mjs --project=hija
if errorlevel 1 exit /b 1
node scripts\sync-project.mjs --project=hija
