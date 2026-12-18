#!/bin/bash
exec /tmp/chromium --disable-gpu --disable-accelerated-2d-canvas "$@"
