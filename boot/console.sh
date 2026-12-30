# SPDX-License-Identifier: MIT
# Based on Alexander Radke's vera-os/init (5b830cd).
# Keep console actions testable independently of mounts and power management.
orbit() {
  local step="$1" i=600 length=0
  case "$step" in 36|37) ;; *) return 1 ;; esac
  while :; do
    i=$(( (i + step) % 1200 ))
    length=$((length + 1))
    [ "$i" != 600 ] || break
  done
  echo "SINGULARITY_ORBIT step=$step reached=$length cycles=$((1200 / length))"
}

console() {
  local task
  printf '\n   P R O M E T H E U S   /   L I V E    0.2\n'
  echo '   RAM only | No installer | No persistence'
  echo "SINGULARITY_READY $firmware $kernel"
  while :; do
    printf '\n[36/37] Orbit  [p] Profil  [i] System  [0] Power off\nsingularity> '
    IFS= read -r task || return 1
    case "$task" in
      36|37) orbit "$task" ;;
      p) show_profile ;;
      i) show_system ;;
      0) echo SINGULARITY_HALT; return 0 ;;
      *) echo '36 / 37 / p / i / 0' ;;
    esac
  done
}
