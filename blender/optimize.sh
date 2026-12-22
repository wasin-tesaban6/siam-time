#!/usr/bin/env bash
# บีบอัด GLB จาก Blender เป็นรุ่นเต็มและรุ่นเบา: blender/optimize.sh <โฟลเดอร์ GLB> public/models/mahathat
set -euo pipefail
src=$1; out=$2; mkdir -p "$out"
gt="npx --yes @gltf-transform/cli@4.5.1"
common="--compress meshopt --texture-compress webp --palette false --join false --flatten false --instance true --instance-min 5"
for name in site current original restored; do
  $gt optimize "$src/mahathat-$name.glb" "$out/$name.glb" $common --texture-size 1024 --simplify false
  $gt optimize "$src/mahathat-$name.glb" "$out/$name-lite.glb" $common --texture-size 512 --simplify true --simplify-ratio 0.4 --simplify-error 0.0008
done
