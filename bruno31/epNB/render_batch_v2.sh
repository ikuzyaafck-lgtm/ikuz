#!/bin/bash
# V2/V3 batch (31.12): Nachbar 1–3 V2 + Fußball V3, one after another; keeps the previous lights as *_V1/_V2_Light.mp4
cd /home/user/bruno31
run(){ EP=$1; ID=$2; NAME=$3; OLD=$4
  [ -e $EP/out/${NAME}_Light.mp4 ] && [ ! -e $EP/out/${NAME}_${OLD}_Light.mp4 ] && mv $EP/out/${NAME}_Light.mp4 $EP/out/${NAME}_${OLD}_Light.mp4
  if [ ! -e $EP/out/.batchv2_$ID ]; then rm -f $EP/out/chunks/*.mp4 $EP/out/chunks/*.done $EP/out/video.mp4; touch $EP/out/.batchv2_$ID; fi
  bash epNB/render_long.sh $EP $ID $NAME || exit 1; }
run epNB/e1 LongN1 Bruno_Nachbar1 V1
run epNB/e2 LongN2 Bruno_Nachbar2 V1
run epNB/e3 LongN3 Bruno_Nachbar3 V1
run epFB/full LongFB Bruno_Fussball V2
echo BATCH DONE $(date +%T)
