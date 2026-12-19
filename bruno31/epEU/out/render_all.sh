export CHROME=$(ls -d /opt/pw-browsers/chromium_headless_shell-*/*/chrome-headless-shell|head -1)
cd /home/user/bruno31
N=15469; K=6; S=$(( (N+K-1)/K ))
for i in 0 1 2 3 4 5; do a=$((i*S)); b=$(( (i+1)*S-1 )); [ $b -ge $N ] && b=$((N-1)); [ -f epEU/out/chunks/c$i.mp4 ] && continue; node ep97/render97.cjs epEU/full.tsx LongEU epEU/out/chunks/c$i.part.mp4 $a-$b && mv epEU/out/chunks/c$i.part.mp4 epEU/out/chunks/c$i.mp4 || exit 1; echo chunk $i done; done
echo ALLDONE
