@echo off
cd /d D:\proyectos\video-funny
ffmpeg -hide_banner -i renders\herencia\preview.mp4 -af loudnorm=print_format=summary -f null - 2> apps\studio\out\loudness.txt
type apps\studio\out\loudness.txt
