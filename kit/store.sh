#!/bin/sh
# Stores a finished video on this month's video branch, not on main, and prints its public link.
#   sh kit/store.sh /tmp/<slug>.mp4        (run inside the repository; the last line is URL=<link>)
# Each month has its own branch, videos-YYYY-MM, with no shared history, so main stays small and fast to clone.
set -e
f=$1; n=$(basename "$f"); B=videos-$(TZ=America/Cambridge_Bay date +%Y-%m)
case "$n" in *.mp4) ;; *) echo "not an .mp4: $f"; exit 1 ;; esac
size=$(wc -c < "$f"); [ "$size" -gt 100000 ] && [ "$size" -lt 50000000 ] || { echo "file must be under 50 MB and not empty: $size bytes"; exit 1; }
repo=$(git remote get-url origin | sed -E 's#\.git$##; s#.*[:/]([^/]+/[^/]+)$#\1#')
blob=$(git hash-object -w "$f"); export GIT_INDEX_FILE=$(mktemp -u); trap 'rm -f "$GIT_INDEX_FILE"' EXIT
i=0
while :; do
  rm -f "$GIT_INDEX_FILE"; parent=""
  if [ -n "$(git ls-remote origin "refs/heads/$B")" ]; then
    git fetch -q --depth 1 --filter=blob:none origin "refs/heads/$B"; parent=$(git rev-parse FETCH_HEAD); git read-tree "$parent"
    old=$(git ls-files -s -- "$n" | cut -d' ' -f2)
    [ "$old" != "$blob" ] || break          # already stored
    [ -z "$old" ] || { echo "$n is already stored with other content; use a new slug"; exit 1; }
  fi
  git update-index --add --cacheinfo "100644,$blob,$n"
  c=$(git commit-tree "$(git write-tree --missing-ok)" ${parent:+-p "$parent"} -m "Store $n")
  git push -q origin "$c:refs/heads/$B" && break
  i=$((i+1)); [ $i -lt 4 ] || { echo "push failed 4 times"; exit 1; }; sleep $((i*3))   # another run may have pushed first
done
url=https://raw.githubusercontent.com/$repo/$B/$n
for t in 1 2 3 4 5 6; do
  got=$(curl -sIL "$url" | tr -d '\r' | awk 'tolower($1)=="content-length:"{l=$2} /^HTTP/{s=$2} END{print s, l}')
  [ "$got" = "200 $size" ] && { echo "URL=$url"; exit 0; }; sleep 10
done
echo "stored, but the link did not answer correctly (status and size: $got): $url"; exit 1
