@echo off
cd /d D:\proyectos\video-funny
ffprobe -v error -show_entries format=duration,size,bit_rate -show_entries stream=codec_type,codec_name,width,height,r_frame_rate,sample_rate,channels -of default=noprint_wrappers=1 renders\hija\hija.mp4
ffmpeg -hide_banner -i renders\hija\hija.mp4 -af loudnorm=print_format=summary -f null - 2> apps\studio\out\hija-loudness.txt
type apps\studio\out\hija-loudness.txt | findstr /i "Input Integrated Input True Peak Input LRA"
ffmpeg -y -ss 10 -i renders\hija\hija.mp4 -frames:v 1 renders\hija\check-10.jpg
ffmpeg -y -ss 300 -i renders\hija\hija.mp4 -frames:v 1 renders\hija\check-300.jpg
ffmpeg -y -ss 430 -i renders\hija\hija.mp4 -frames:v 1 renders\hija\check-430.jpg
