@echo off
cd /d D:\proyectos\video-funny
ffprobe -v error -show_entries format=duration,size,bit_rate -show_entries stream=codec_type,codec_name,width,height,r_frame_rate,sample_rate,channels -of default=noprint_wrappers=1 renders\anillo\anillo.mp4
ffmpeg -hide_banner -i renders\anillo\anillo.mp4 -af loudnorm=print_format=summary -f null - 2> apps\studio\out\anillo-loudness.txt
type apps\studio\out\anillo-loudness.txt | findstr /i "Input Integrated Input True Peak Input LRA"
ffmpeg -y -ss 10 -i renders\anillo\anillo.mp4 -frames:v 1 renders\anillo\check-10.jpg
ffmpeg -y -ss 300 -i renders\anillo\anillo.mp4 -frames:v 1 renders\anillo\check-300.jpg
ffmpeg -y -ss 430 -i renders\anillo\anillo.mp4 -frames:v 1 renders\anillo\check-430.jpg
