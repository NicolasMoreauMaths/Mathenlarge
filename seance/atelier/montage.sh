# bash montage2.sh <épisode> <plans…> : un mp4 par plan, le film entier, les affiches et la pellicule
cd "$(dirname "$0")"; e=$1; shift; O=$(cd .. && pwd)
G="hue=s=0,eq=contrast=1.28:brightness=0.03:gamma=1.12,vignette=PI/5,noise=alls=8:allf=t,eq=brightness='0.018*sin(n*2.3)':eval=frame,format=yuv420p"
X="-c:v libx264 -crf 31 -preset slow -r 12 -movflags +faststart -an"; Y="hue=s=0,eq=contrast=1.28:brightness=0.03:gamma=1.12"; k=0; n=$#
c(){ ffmpeg -v error -y -loop 1 -framerate 12 -t 2 -i r/c$e-$1.png -vf "$G" $X r/c$e-$1.mp4; }
c t; c f; echo "file '$PWD/r/c$e-t.mp4'" > r/l$e.txt
for p in $@; do k=$((k+1)); T=0; [ $k = $n ] && T=1.2; c $k
 ffmpeg -v error -y -framerate 12 -i film/p$p-%03d.png -vf "tpad=stop_mode=clone:stop_duration=$T,$G" $X $O/plan$e-$k.mp4
 f=020; [ $k = $n ] && f=034; ffmpeg -v error -y -i film/p$p-$f.png -vf "$Y,scale=456:-1" -c:v libwebp -quality 78 $O/plan$e-$k.webp
 printf "file '%s'\nfile '%s'\n" $PWD/r/c$e-$k.mp4 $O/plan$e-$k.mp4 >> r/l$e.txt; done
echo "file '$PWD/r/c$e-f.mp4'" >> r/l$e.txt
ffmpeg -v error -y -f concat -safe 0 -i r/l$e.txt -c copy -movflags +faststart $O/film$e.mp4
ffmpeg -v error -y -i r/c$e-t.png -c:v libwebp -quality 80 $O/film$e.webp
