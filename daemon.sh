#!/bin/bash
#
# Runs on the HOST, not in the sandbox. Start it with ./daemon.sh, stop with Ctrl+C.
#
# Waits for the file .daemon/publish.request and then runs publish-zoo.sh.
# The request is only a signal: its content is never read, and nothing from
# this project can choose the command or pass arguments to it.
#
# Garvin reviews this file. Agents must not change it without prior approval.

set -u

PUBLISH_SCRIPT="/Users/garvin/Code/publish-zoo.sh"
POLL_SECONDS=2

say() { printf '%s  %s\n' "$(date '+%Y-%m-%d %H:%M:%S')" "$*"; }

# Everything lives in main so that bash has read the whole file before it
# starts: later edits only take effect after a restart.
main() {
  local project dir request result code
  project="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd -P)" || exit 1
  dir="$project/.daemon"
  request="$dir/publish.request"
  result="$dir/publish.result"

  cd "$project" || exit 1
  if [ ! -x "$PUBLISH_SCRIPT" ]; then
    say "Not found or not executable: $PUBLISH_SCRIPT"
    exit 1
  fi
  mkdir -p "$dir" || exit 1

  # A request from before the start must not publish by surprise.
  rm -f "$request" "$result"

  trap 'echo; say "Stopped."; exit 0' INT TERM
  say "Waiting for $request"

  while true; do
    # Never follow a link out of the project.
    if [ -L "$dir" ]; then
      say "$dir is a symlink, stopping."
      exit 1
    fi
    # Removing the request claims it, so each one runs exactly once.
    if [ -e "$request" ] && rm "$request"; then
      rm -f "$result"
      say "Publishing ..."
      "$PUBLISH_SCRIPT" </dev/null
      code=$?
      say "Finished with exit code $code"
      # noclobber refuses to write through a file or link that appeared meanwhile.
      (set -C; echo "exit $code" >"$result") || say "Could not write $result"
    fi
    sleep "$POLL_SECONDS"
  done
}

main "$@"
