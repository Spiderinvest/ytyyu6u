# Count unique frame hashes per 30-frame scene block.
{ b = int((NR - 1) / 30); seen[b "," $0] = 1 }
END {
  for (k in seen) { split(k, a, ","); c[a[1]]++ }
  for (b in c) {
    if (c[b] == 30) {
      nb++
      if (mn == "" || c[b] < mn) mn = c[b]
      if (c[b] > mx) mx = c[b]
    } else {
      pc = c[b]
    }
  }
  printf "full 30-frame blocks: %d  min: %d  max: %d\n", nb, mn, mx
  printf "partial last block: %d unique of %d frames\n", pc, NR - nb * 30
}
