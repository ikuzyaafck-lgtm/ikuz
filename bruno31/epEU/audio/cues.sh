#!/bin/bash
# bundle sfxdump.ts with a document stub and write cues.json
cd /home/user/bruno31/epEU/audio && /home/user/bruno31/node_modules/.bin/esbuild sfxdump.ts --bundle --platform=node --log-level=error --inject:stub_doc.js --outfile=/tmp/claude-0/s/918908105701/scratchpad/sfxdumpEU.js && node /tmp/claude-0/s/918908105701/scratchpad/sfxdumpEU.js > cues.json && python3 -c "import json;d=json.load(open('cues.json'));print(len(d['segs']),'segs',len(d['cues']),'cues')"
