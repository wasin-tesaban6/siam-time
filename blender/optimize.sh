#!/usr/bin/env bash
# บีบอัด GLB จาก Blender เป็นรุ่นเต็มและรุ่นเบา: blender/optimize.sh <โฟลเดอร์ GLB> <ชื่อโมเดล เช่น mahathat>
set -euo pipefail
src=$1; model=$2; out=public/models/$model; mkdir -p "$out"
gt="npx --yes @gltf-transform/cli@4.5.1"
common="--compress meshopt --texture-compress webp --palette false --join false --flatten false --instance true --instance-min 5"
for file in "$src/$model"-*.glb; do
  name=$(basename "$file" .glb); name=${name#"$model"-}
  $gt optimize "$file" "$out/$name.glb" $common --texture-size 1024 --simplify false
  $gt optimize "$file" "$out/$name-lite.glb" $common --texture-size 512 --simplify true --simplify-ratio 0.4 --simplify-error 0.0008
done
