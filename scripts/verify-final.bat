@echo off
cd /d D:\proyectos\video-funny
ffprobe -v error -show_entries format=duration,size,bit_rate -show_entries stream=codec_type,codec_name,width,height,r_frame_rate,sample_rate,channels -of default=noprint_wrappers=1 renders\herencia\herencia.mp4
ffmpeg -hide_banner -i renders\herencia\herencia.mp4 -af loudnorm=print_format=summary -f null - 2> apps\studio\out\loudness-final.txt
type apps\studio\out\loudness-final.txt | findstr /i "Input Integrated Input True Peak Input LRA"
ffmpeg -y -ss 20 -i renders\herencia\herencia.mp4 -frames:v 1 renders\herencia\check-20.jpg
ffmpeg -y -ss 80 -i renders\herencia\herencia.mp4 -frames:v 1 renders\herencia\check-80.jpg
ffmpeg -y -ss 150 -i renders\herencia\herencia.mp4 -frames:v 1 renders\herencia\check-150.jpg
ffmpeg -y -ss 166 -i renders\herencia\herencia.mp4 -frames:v 1 renders\herencia\check-166.jpg
