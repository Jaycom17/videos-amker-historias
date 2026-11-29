@echo off
cd /d D:\proyectos\video-funny
node scripts\tts.mjs --text-file=projects/herencia/script.txt --out-dir=projects/herencia/audio --project=herencia --voice=es-MX-DaliaNeural --rate=+22%%
if errorlevel 1 exit /b 1
node scripts\analyze-audio.mjs --dir=projects/herencia/audio
if errorlevel 1 exit /b 1
node scripts\plan-story.mjs --project=herencia
if errorlevel 1 exit /b 1
node scripts\sync-project.mjs
