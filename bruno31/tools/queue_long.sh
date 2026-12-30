#!/bin/bash
# render queue: each long that has no *_Light.mp4 yet (resume-safe through the chunk .done markers)
cd /home/user/bruno31
run(){ [ -s $1/out/$3_Light.mp4 ] && return; epNB/render_long.sh $1 $2 $3 >> $1/out/render.log 2>&1; }
run epNB/e1 LongN1 Bruno_Nachbar1
run epNB/e2 LongN2 Bruno_Nachbar2
run epNB/e3 LongN3 Bruno_Nachbar3
[ -f epFB/full/READY ] && run epFB/full LongFB Bruno_Fussball
echo QUEUE DONE $(date +%T) > tools/queue_long.done
