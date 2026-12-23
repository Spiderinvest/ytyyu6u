#!/usr/bin/env bash
B=/workspace/chats/1ff437d6e7d95057e0dcae11/renders/bloxtales-v42/project
C=/workspace/chats/1ff437d6e7d95057e0dcae11/renders/all-channels-2026-12-22/bloxtales/_chunks
R=/workspace/chats/1ff437d6e7d95057e0dcae11
export LD_LIBRARY_PATH="$R/.chrome-root/usr/lib/x86_64-linux-gnu:$R/.chrome-root/lib/x86_64-linux-gnu:$LD_LIBRARY_PATH:$LD_LIBRARY_PATH"
cd $B
a=$1
while [ "$a" -lt 627 ]; do
  [ -f $B/out/chunks/STOP ] && break
  b=$((a+20)); [ $b -gt 627 ] && b=627
  f=bt_$(printf %04d $a)_$(printf %04d $b).mp4
  [ -s "$C/$f" ] && { echo "skip $f"; a=$b; continue; }
  echo "=== START $f $(date +%T)"
  node bt_chunks.mjs $a $b > out/chunks/log_$f.txt 2>&1
  echo "=== END $f exit $? $(date +%T) $(tail -1 out/chunks/log_$f.txt)"
  [ -s "$B/out/chunks/$f" ] && cp "$B/out/chunks/$f" "$C/$f"
  a=$b
done
echo "LOOP DONE at $a $(date +%T)"
