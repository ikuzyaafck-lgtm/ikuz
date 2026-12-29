#!/bin/bash
# wait for the running e1 render (pid $1), then: re-render e1 chunks 0-3 (face fix), e2, e3, FB (if its full.tsx exists)
cd /home/user/bruno31
while kill -0 $1 2>/dev/null; do sleep 20; done
rm -f epNB/e1/out/chunks/c[0-3].mp4.done
epNB/render_long.sh epNB/e1 LongN1 Bruno_Nachbar1 >> epNB/e1/out/render.log 2>&1
epNB/render_long.sh epNB/e2 LongN2 Bruno_Nachbar2 > epNB/e2/out/render.log 2>&1
epNB/render_long.sh epNB/e3 LongN3 Bruno_Nachbar3 > epNB/e3/out/render.log 2>&1
[ -f epFB/full/full.tsx ] && [ -f epFB/full/READY ] && epNB/render_long.sh epFB/full LongFB Bruno_Fussball > epFB/full/out/render.log 2>&1
echo QUEUE DONE $(date +%T) > tools/queue_long.done
