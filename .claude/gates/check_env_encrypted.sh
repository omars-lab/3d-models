#!/usr/bin/env sh
# check_env_encrypted.sh — no plaintext secret may enter this repo's history.
#
# Ported from bikar `scripts/check-env-encrypted.sh` (bikar PR #198's env loader
# work), where it guards a tracked .env. It transfers because the premise is
# the same here: `.gitignore` deliberately does NOT ignore `.env` — dotenvx
# encrypts every value (`encrypted:BB…`, readable only with `.env.keys`, which
# IS ignored) so the file is commit-safe and a second machine bootstraps from
# one LastPass entry. What that design gives up is the one protection everyone
# relies on: a plaintext `.env` written by `dotenvx decrypt`, an editor
# "save as" or a half-finished rotation is one `git add` away from committing
# every credential in it, and the ignore file cannot tell the two apart. This
# reads shape, not content, and can.
#
# Usage:
#   check_env_encrypted.sh --staged        # what is about to be committed (hook)
#   check_env_encrypted.sh                 # what is tracked right now (make)
#   check_env_encrypted.sh --file <path>   # one file, before it is staged
#   check_env_encrypted.sh --self-test     # the by-design failures must fire
#
# Exit 0 clean / 1 a violation or an unreadable line / 2 misuse. Needs no
# secrets, no network, and not even dotenvx.

set -u

MODE="${1:-tracked}"

# .env.example is exempt: it is the key list a new machine reads before it has
# any keys, and its values are placeholders. gitleaks still scans it.
ENV_PATTERN='(^|/)\.env($|\.)'
EXEMPT='(^|/)\.env\.example$'
# The private key under another name: a file named .env.keys or <anything>.env.keys (as
# `dotenvx -fk prod.env.keys` writes), or (in git's modes) a staged or tracked file holding a line
# in the shape dotenvx writes to .env.keys. Not any name ending in .keys: docs/api.keys is no key
# file, and the line check still catches a key inside it. The same name pattern and line shape are
# in .githooks/pre-commit.d/11-env-encrypted, which decides whether to run this check at all.
KEYS_PATTERN='\.env\.keys$'
KEY_RE="DOTENV_PRIVATE_KEY[A-Z0-9_]*[ ]*=[ ]*[\"']?[0-9a-f]{64}"
# KEYLINE_RE: a whole key line as dotenvx writes one (commented out or not), nothing else on it.
# Only such a line is skipped when the rest of an env file holding a key is read: KEY_RE is
# unanchored, so a plaintext value merely holding a key-shaped piece must still be named.
KEYLINE_RE="^[[:blank:]]*(#[[:blank:]]*)?(export[[:blank:]]+)?DOTENV_PRIVATE_KEY[A-Z0-9_]*[ ]*=[ ]*[\"']?[0-9a-f]{64}[\"']?[[:blank:]]*\$"

# The one rule for a value line, mirrored in tools/bambu/src/config.ts (CIPHER_LINE,
# PUBKEY_LINE) and held to the same cases by .claude/gates/env-line-cases.tsv, which both
# test suites read. A value is dotenvx ciphertext (base64 only after `encrypted:`, which
# may be empty) or empty, in matching quotes or none, and only a ` # comment` may follow.
# A $(command) or a backtick after `encrypted:` is refused: dotenvx would run it after
# decrypting (docs/issues/dotenvx-command-substitution.md). Spaces and tabs only, as in
# config.ts: [[:space:]] would also take a form feed, which bambu refuses.
TAB=$(printf '\t')
ASSIGN_RE="^[ $TAB]*(export[ $TAB]+)?[A-Za-z_][A-Za-z0-9_]*[ $TAB]*=[ $TAB]*"
TAIL_RE="([ $TAB]+#.*)?[ $TAB]*\$"
CIPHER_RE="${ASSIGN_RE}(\"encrypted:[A-Za-z0-9+/=]+\"|'encrypted:[A-Za-z0-9+/=]+'|encrypted:[A-Za-z0-9+/=]+|\"\"|'')?${TAIL_RE}"
# A public key: the exact name dotenvx writes for this file, and 02 or 03 plus 64
# lowercase hex, which is the only thing dotenvx ever puts there.
PUB_RE="${ASSIGN_RE}(\"0[23][0-9a-f]{64}\"|'0[23][0-9a-f]{64}'|0[23][0-9a-f]{64})${TAIL_RE}"
# `encrypted:` with an empty body, bare or quoted, then only a ` # comment`: the one shape
# called "no ciphertext". Anything else after `encrypted:` (a planted `"encrypted:"$(…)`) is
# "not plain ciphertext". The same split as singleQuotedSource in tools/bambu/src/config.ts.
EMPTY_CIPHER_RE="${ASSIGN_RE}(\"encrypted:\"|'encrypted:'|encrypted:)${TAIL_RE}"

# pubkey_name <file> — the public key's name dotenvx writes in a new <file>, as dotenvx
# 2.30.0 works it out (src/lib/conventions/keynames.js, environment.js,
# helpers/canonicalEnvFilename.js): the name lowercased, a `.txt` after `.env…` dropped;
# `.env` gives DOTENV_PUBLIC_KEY; otherwise the parts after `.env.` (the first two, joined
# by `_`; `.env1` reads as `development1`), uppercased. Mirrored by pubkeyName in
# tools/bambu/src/config.ts.
# One awk on a here-doc, no pipe: its status is the function's, and a failure gives no name, which
# never matches a key line, so it refuses.
pubkey_name() {
  awk '{ f = tolower($0); sub(/.*\//, "", f)
         if (f ~ /^\.env.*\.txt$/) sub(/\.txt$/, "", f)
         if (f == ".env") { print "DOTENV_PUBLIC_KEY"; exit }
         n = split(f, p, "[.]")
         if (n <= 2) { sub(/\.env/, "development", f); pe = f } else if (n == 3) pe = p[3]; else pe = p[3] "_" p[4]
         print "DOTENV_PUBLIC_KEY_" toupper(pe) }' <<EOF
$1
EOF
}

# fix_hint <file> <line> — what to do about a refused line. Never "run dotenvx on this file"
# straight away: dotenvx set, encrypt, get and run all re-read every value in it and run a
# $(command) hidden in any of them, and another encrypted line could still decrypt to one.
# So: delete the line by hand, check what is left with bambu's safe reader (`setup
# check-env`), and only then set the value again. One wording, mirrored by fixHint in
# tools/bambu/src/config.ts. With --staged the line number is the staged copy's.
fix_hint() {
  if [ "$mode" = "--staged" ]; then
    # The line number only, never a command that prints the line: it may be a secret.
    printf '%s\n' "Fix: open $(qpath "$1") (a path from the repo's top folder) in an editor and delete the line that was line $2 when you staged it (if you have edited the file since, the number may have moved), then stage it again. $(check_then_set "$1")"
  elif [ "$mode" = tracked ]; then
    # Tracked mode reads the copy git holds (staged or committed), so an edit on disk alone
    # does not clear it.
    printf '%s\n' "Fix: open $(qpath "$1") (a path from the repo's top folder) in an editor and delete the line that is line $2 in the copy git holds (staged or committed; the file on disk may differ), then stage it again (${CDTOP:-}git add $(qpath "$1")). $(check_then_set "$1")"
  else
    # TOPPATHS: set while tracked mode scans the copies on disk, whose paths are from the top
    # folder. (Not ${TOPPATHS:+…}: an apostrophe inside it is a quote to some shells.)
    tp=""
    [ -z "${TOPPATHS:-}" ] || tp=" (a path from the repo's top folder)"
    printf '%s\n' "Fix: open $(qpath "$1")$tp in an editor and delete line $2. $(check_then_set "$1")"
  fi
}

# fix_hint_char <file> <line> — the same, for a stray line-break character rather than a whole
# line. One wording, mirrored by fixHintChar in tools/bambu/src/config.ts. With --staged it
# carries fix_hint's "when you staged it" note (bambu never reads a staged copy, so it has none).
# config.test.ts renders both functions and holds them to bambu's words.
fix_hint_char() {
  if [ "$mode" = "--staged" ]; then
    printf '%s\n' "Fix: open $(qpath "$1") (a path from the repo's top folder) in an editor that shows invisible characters and remove the stray character from the line that was line $2 when you staged it (if you have edited the file since, the number may have moved), then stage it again. $(check_then_set "$1")"
  elif [ "$mode" = tracked ]; then
    printf '%s\n' "Fix: open $(qpath "$1") (a path from the repo's top folder) in an editor that shows invisible characters and remove the stray character from the line that is line $2 in the copy git holds (staged or committed; the file on disk may differ), then stage it again (${CDTOP:-}git add $(qpath "$1")). $(check_then_set "$1")"
  else
    tp=""
    [ -z "${TOPPATHS:-}" ] || tp=" (a path from the repo's top folder)"
    printf '%s\n' "Fix: open $(qpath "$1")$tp in an editor that shows invisible characters and remove the stray character from line $2. $(check_then_set "$1")"
  fi
}

# CDTOP: in git's modes, the start of every printed command, `cd "$(git rev-parse
# --show-toplevel)" && `, set once below: git's paths are from the top folder, and the check may
# have been run from a subfolder. Held in single quotes, so it is printed, never run. Empty for
# --file, whose path is the caller's own.
check_then_set() {
  printf '%s\n' "Then check the rest of the file with \`${CDTOP:-}tools/bambu/bin/bambu setup check-env $(qpath "$1")\`, which decrypts every value safely and refuses one holding \$(. Only when it passes, set the value again, typed at a hidden prompt rather than on the command line: \`${CDTOP:-}read -rs v && dotenvx set KEY \"\$v\" -f $(qpath "$1"); unset v\`. That keeps it out of your shell history; dotenvx set takes no value on stdin, so it is in dotenvx's arguments while it runs (docs/issues/dotenvx-command-substitution.md)."
}

# A bare carriage return, U+2028 or U+2029 is a line break to dotenvx (JavaScript) but not
# to `read`, so a line that looks whole here would hide a second, unchecked line. Refused
# anywhere in a file, as tools/bambu/src/config.ts refuses them.
CR=$(printf '\r')
LS=$(printf '\342\200\250')
PS=$(printf '\342\200\251')

# qpath <path> — the path in single quotes, a ' inside written as '\'', so it can be pasted into a
# shell whatever it holds. One way in every shell (bash and dash alike), and the same as quotePath
# in tools/bambu/src/config.ts, so the two say a path in the same words. (A path holding a line
# break or another control character is refused before it gets here.)
# sed reads a here-doc, no pipe; when it fails the path is not shown rather than shown wrongly.
qpath() {
  qp=$(LC_ALL=C sed "s/'/'\\\\''/g" <<EOF
$1
EOF
) || { printf '%s' "(a path not shown: sed failed)"; return 1; }
  printf "'%s'" "$qp"
}

# Every path given to git here is a path, never a pattern: a folder named a*[b] is that folder.
GIT_LITERAL_PATHSPECS=1; export GIT_LITERAL_PATHSPECS

# filt <text> <grep args…> — the lines of <text> grep selects. grep reads a here-doc, never a pipe,
# and any exit but 0 (lines) or 1 (none) returns 2: a helper that died must not pass for "no
# matches". This check must fail closed on a crash. macOS's /bin/dash crashes a forked child now
# and then (SIGSEGV, about 1 run in 100 here), and an empty file list read as "nothing to check"
# let a plaintext line through. Callers write `x=$(filt …) || <refuse>`, so a crash of the
# $(…) itself refuses too.
# Bytes, never characters (LC_ALL=C, -a), here and in fmatch: a path list can hold a name that is
# not valid UTF-8 (a Latin-1 é), and GNU grep in a UTF-8 locale then reads the list as binary
# and prints "binary file matches" in place of the lines, so a staged plaintext .env beside such
# a name was never scanned. Every pattern given here is ASCII.
filt() {
  ft=$1; shift
  fo=$(LC_ALL=C grep -a "$@" <<EOF
$ft
EOF
)
  fr=$?
  [ "$fr" -le 1 ] || return 2
  printf '%s' "$fo"
}

# fmatch <text> <grep args…> — grep -q on a here-doc, no pipe: 0 a match, 1 none, above 1 grep
# failed. Callers act only on 0 (`fmatch … && continue`), so a failed grep reads as "no match",
# which refuses: a helper that dies can only turn a pass into a BLOCK, never the reverse.
fmatch() {
  fm=$1; shift
  LC_ALL=C grep -a -q "$@" <<EOF
$fm
EOF
}

# key_committed <path> — true when the bytes git holds for the key at <path> (its blob) were
# committed under any path in HEAD's history (a detached HEAD included), on a branch, a remote
# branch or a tag, as a renamed or copied key's were. The blob, not the path: a new key staged
# over an old one at the same path is not out yet. Never --all, which also reads refs/stash: a
# key that was only ever stashed was never committed. An empty file holds no key, so its blob
# never counts.
# SHA-1 only: this is the empty blob's id in a SHA-1 repository. A SHA-256 repository (git init
# --object-format=sha256) has another, so an empty key file there would read as "committed"
# (rotate): a refusal, never a pass.
EMPTY_BLOB=e69de29bb2d1d6434b8b29ae775ad8c2e48c5391
# Returns 0 committed, 1 not committed, 2 can't tell (git failed, or a shallow clone whose
# missing history could hold it): the caller then says to rotate, to be safe.
# First the blob itself, among every object reachable from those refs (git rev-list --objects),
# matched by exact id: a blob that arrived only in a merge commit's tree is found too, which
# `git log --find-object` (no -m) misses. Then the keys in it, by their text (below).
key_committed() {
  blob=$(git rev-parse -q --verify ":$1" 2>/dev/null) || return 2
  [ "$blob" != "$EMPTY_BLOB" ] || return 1
  [ "$(git rev-parse --is-shallow-repository 2>/dev/null)" = false ] || return 2
  kobjs=$(mktemp) || return 2
  # HEAD only when there is one: on an unborn branch it names nothing and rev-list fails.
  if git rev-parse -q --verify HEAD >/dev/null 2>&1; then
    git rev-list --objects HEAD --branches --remotes --tags >"$kobjs" 2>/dev/null
  else
    git rev-list --objects --branches --remotes --tags >"$kobjs" 2>/dev/null
  fi || { rm -f "$kobjs"; return 2; }
  # A line is "<id>" or "<id> <path>": the id is the first field.
  LC_ALL=C awk -v b="$blob" '$1 == b { f = 1; exit } END { exit f ? 0 : 1 }' "$kobjs"
  kr=$?
  [ "$kr" -le 1 ] || { rm -f "$kobjs"; return 2; }
  rm -f "$kobjs"
  [ "$kr" -eq 1 ] || return 0
  # A new blob can still hold a committed key: a second key added to a .env.keys already in
  # history, the same key copied under another path or into another file, under another name.
  # rev-list --objects names each blob once, with the first path it was seen under, so neither
  # a path nor a blob can settle it. Each key's 64 hex digits are looked for in every change on
  # those refs (git log -S; -m reads merges too, --text binary files); found anywhere means
  # committed (rotate). Only a key found nowhere is "not committed". A git that fails, or a key
  # line this cannot read, is "can't tell" (rotate to be safe), never "not out".
  kd=$(mktemp -d) || return 2
  git show ":$1" >"$kd/staged" 2>/dev/null || { rm -rf "$kd"; return 2; }
  # Bytes (LC_ALL=C, -a): a key file holding a stray non-UTF-8 byte must still give its lines.
  LC_ALL=C grep -a -oE "$KEY_RE" "$kd/staged" >"$kd/keys"
  kr=$?
  if [ "$kr" -ne 0 ]; then rm -rf "$kd"; [ "$kr" -eq 1 ] && return 1; return 2; fi
  LC_ALL=C grep -a -oE '[0-9a-f]{64}$' "$kd/keys" >"$kd/hex" || { rm -rf "$kd"; return 2; }
  kr=1
  while IFS= read -r hex; do
    if git rev-parse -q --verify HEAD >/dev/null 2>&1; then
      hit=$(LC_ALL=C git log -m --text --format=%H -1 -S"$hex" HEAD --branches --remotes --tags 2>/dev/null)
    else
      hit=$(LC_ALL=C git log -m --text --format=%H -1 -S"$hex" --branches --remotes --tags 2>/dev/null)
    fi || { kr=2; break; }
    [ -z "$hit" ] || { kr=0; break; }
  done <"$kd/hex"
  rm -rf "$kd"
  return "$kr"
}

# scan <mode> <paths> [<key paths>] — <key paths>: files whose content holds a private key line
# (found by the caller with git), checked as a private key whatever their name.
scan() {
  mode="$1"; files="$2"; keyfiles="${3:-}"
  work=$(mktemp) || return 2
  list=$(mktemp) || { rm -f "$work"; return 2; }
  # One path a line, read line by line: a path holding a space or a tab is one path, never split
  # into words. The callers turn git's NUL-separated list into lines (one_a_line) and keep out
  # any path holding a line break: such an env path is refused by name before the scan.
  envs=$(filt "$files" -E -e "$ENV_PATTERN" -e "$KEYS_PATTERN") && envs=$(filt "$envs" -vE "$EXEMPT") || {
    echo "  BLOCK — could not list the files to check (a helper process failed); refusing rather than checking nothing. Fix: run the check again." >&2
    rm -f "$work" "$list"; return 1; }
  # Each path once: a .env* file holding a key line is in both lists.
  # awk reads a here-doc, no pipe, so its status is the one checked.
  LC_ALL=C awk 'NF && !seen[$0]++' >"$list" <<EOF || {
$envs
$keyfiles
EOF
    echo "  BLOCK — could not list the files to check (a helper process failed); refusing rather than checking nothing. Fix: run the check again." >&2
    rm -f "$work" "$list"; return 1; }
  violations=0

  while IFS= read -r f <&3 || [ -n "$f" ]; do
    [ -n "$f" ] || continue
    qf=$(qpath "$f")
    # The private key. Never committed, under any name — this is the one file
    # whose leak makes every encrypted value in the repo readable: a .env.keys path (KEYS_PATTERN),
    # or a file the caller found holding a key line.
    # kfile: the file is a key file by its own name. haskey: it is one, or the caller found a key
    # line in it. (Not one test on "$f.keys", which never equals "$f": a real .env.keys holding a
    # key line got the advice for an ordinary file.)
    # .env.<name>.keys too (#1072 run 16, 14): it matches ENV_PATTERN, so it would get an env file's check.
    case "$f" in *.env.keys|*.env.keys.*|*.env.*.keys) kfile=1 ;; *) kfile=0 ;; esac
    haskey=$kfile
    case "
$keyfiles
" in *"
$f
"*) haskey=1 ;; esac
    skipkeys=0
    case "$haskey" in
      1)
        violations=$((violations + 1))
        # What to do with the file: a key file comes out of git whole; any other file holding a
        # key line (a .env, notes.txt, tracked or not) keeps its other lines, so only the key
        # line goes. Unstaging or ignoring the whole file would be wrong for it.
        if [ "$kfile" = 1 ]; then
          kact="${CDTOP:-}git rm --cached $qf and add it to .gitignore"
          kwhat="this is the dotenvx PRIVATE KEY"
        else
          kact="delete the key line from $qf (a key belongs only in .env.keys, which stays out of git) and stage it again (${CDTOP:-}git add $qf)"
          kwhat="it holds a dotenvx PRIVATE KEY line"
        fi
        case "$mode" in
          # Already committed (HEAD has this path, or its bytes are in history under another
          # path: a renamed or copied key): every value it opens is out, so rotate. A key that
          # is only staged is not out yet: unstage it.
          --staged|tracked)
            key_committed "$f"
            kc=$?
            if [ "$kc" -eq 0 ]; then
              keyfix="It is already committed, so every value it opens is exposed: rotate it (a new keypair, every value set again), then $kact."
            elif [ "$kc" -ne 1 ]; then
              # Never "unstage it" when history could not be read: it may be out already.
              keyfix="This check can't tell whether this key was committed (git could not read the history, or this is a shallow clone): rotate it to be safe (a new keypair, every value set again), then $kact."
            elif [ "$kfile" = 0 ]; then
              keyfix="It is staged but not committed yet, so it is not out: $kact."
            elif [ "$mode" = tracked ]; then
              keyfix="It is staged but not committed yet: unstage it (${CDTOP:-}git rm --cached $qf) and add it to .gitignore."
            else
              keyfix="Fix: unstage it (${CDTOP:-}git rm --cached $qf) and add it to .gitignore."
            fi ;;
          *) if [ "$kfile" = 1 ]; then keyfix="Keep it out of git: add it to .gitignore."
             else keyfix="Fix: delete the key line from $qf (a key belongs only in .env.keys, which stays out of git)."; fi ;;
        esac
        printf '%s\n' "  BLOCK $qf — $kwhat. It must never be committed. $keyfix" >&2
        # A key file is refused whole. An env file holding a key line still has its other lines
        # read (a plaintext value beside the key would otherwise go unreported until the key
        # line is gone), with the key lines skipped: they are refused above. Any other file
        # (notes) is not an env file, so its other lines are not settings.
        [ "$kfile" = 0 ] || continue
        fmatch "$f" -E "$ENV_PATTERN" || continue
        fmatch "$f" -E "$EXEMPT"; [ $? -eq 1 ] || continue
        skipkeys=1
        ;;
    esac

    # A symlink: git stores the path it points to, not the file, and dotenvx follows it.
    # Refused with its own fix; the line advice below would point at the link's text. In git's
    # modes the index says so (mode 120000), whatever is on disk. git's status is checked (no
    # `git … | cut`): a git that failed must not read as "not a link".
    islink=0
    if [ "$mode" = "--file" ]; then
      [ -L "$f" ] && islink=1
    else
      lsm=$(git ls-files -s -- "$f") || {
        violations=$((violations + 1))
        printf '%s\n' "  BLOCK $qf — could not read git's entry for it (git failed), so it cannot be checked. Fix: run the check again." >&2
        continue
      }
      case "$lsm" in "120000 "*) islink=1 ;; esac
    fi
    if [ "$islink" = 1 ]; then
      violations=$((violations + 1))
      printf '%s\n' "  BLOCK $qf — a symlinked .env isn't allowed (git stores where it points, not the file). Fix: replace it with a real file." >&2
      continue
    fi

    # In git's modes read the bytes git holds (the index: what is staged, or what was
    # committed), never the worktree file: they differ exactly when someone edits after
    # `git add`, and a tracked file missing from disk is still in the history.
    if [ "$mode" != "--file" ]; then
      git show ":$f" >"$work" 2>/dev/null || {
        violations=$((violations + 1))
        if [ "$mode" = tracked ]; then
          printf '%s\n' "  BLOCK $qf — cannot read the copy git holds for it (staged or committed), so it cannot be checked. Fix: stage it again (${CDTOP:-}git add $qf), or run git fsck if that fails." >&2
        else
          printf '%s\n' "  BLOCK $qf — cannot read the staged blob, so it cannot be checked. Fix: stage it again (${CDTOP:-}git add $qf) and commit again." >&2
        fi
        continue
      }
    else
      [ -f "$f" ] || {
        violations=$((violations + 1))
        printf '%s\n' "  BLOCK $qf — no such file (or not a regular file), so it cannot be checked. Fix: check the path." >&2
        continue
      }
      cat "$f" >"$work" || {
        violations=$((violations + 1))
        printf '%s\n' "  BLOCK $qf — could not read it (a helper process failed), so it cannot be checked. Fix: run the check again." >&2
        continue
      }
    fi

    # "$CR." finds a CR inside a line; the last byte catches one ending a file that has
    # no newline after it. A grep or tail that dies refuses the file (see filt).
    LC_ALL=C grep -q -e "$CR." -e "$LS" -e "$PS" "$work"; sep=$?
    last=$(tail -c 1 "$work") || sep=2
    if [ "$sep" -gt 1 ]; then
      violations=$((violations + 1))
      printf '%s\n' "  BLOCK $qf — could not read it (a helper process failed), so it cannot be checked. Fix: run the check again." >&2
      continue
    fi
    if [ "$sep" -eq 0 ] || [ "$last" = "$CR" ]; then
      violations=$((violations + 1))
      # The first line holding one (a CR that ends a file with no newline: the last line).
      # One grep (-m 1), no pipe: a grep that failed gives "?" for the line, never a wrong one.
      cline=$(LC_ALL=C grep -n -m 1 -e "$CR." -e "$LS" -e "$PS" "$work")
      case $? in
        0) cline_no=${cline%%:*} ;;
        1) cline_no=$(( $(wc -l < "$work") + 1 )) ;;
        *) cline_no="?" ;;
      esac
      printf '%s\n' "  BLOCK $qf:$cline_no — holds a bare carriage return, U+2028 or U+2029, which dotenvx reads as a line break. Look at who added line $cline_no. $(fix_hint_char "$f" "$cline_no")" >&2
      continue
    fi

    line_no=0
    seen_keys=" "
    # Redirected, not piped: a `while` on the right of a pipe runs in a subshell
    # and its count of what it found dies with it.
    while IFS= read -r line || [ -n "$line" ]; do
      line_no=$((line_no + 1))
      line=${line%"$CR"}                  # a CRLF line ends in CR here; bambu splits on \r?\n
      # A key line in an env file was refused above, by name; the rest of the file is read.
      if [ "$skipkeys" = 1 ] && fmatch "$line" -E "$KEYLINE_RE"; then continue; fi
      # Leading spaces and tabs dropped, as bambu trims them: a blank or whitespace-only
      # line and an indented comment read the same in both.
      trimmed=${line#"${line%%[! $TAB]*}"}
      case "$trimmed" in
        '') continue ;;                   # blank or whitespace-only
        '#'*)
          # A commented-out KEY=value is where a plaintext secret hides in plain
          # sight: dotenvx leaves comments untouched when it encrypts. Any comment,
          # indented or starting `#/` like dotenvx's banner, that un-comments to
          # KEY=<plaintext> is blocked, any KEY a setting could have (lowercase too, as an
          # uncommented line is read), so `# word = text` is blocked as well: write prose
          # without ` = `. The banner has no KEY= and passes. Spaces around `=` allowed.
          # A different character straight after the `#` is not chased: only someone
          # hiding a value on purpose writes one (the global rule "A check catches honest
          # mistakes, not someone set on getting past it", in ~/.claude/CLAUDE.md).
          # An empty name means "no setting here, skip the line", so a helper that died must not
          # pass for one: sed reads a here-doc, not a pipe (a crashed left-hand side would hand it
          # nothing and exit 0), and a non-zero exit refuses the line. macOS's /bin/dash crashes a
          # forked child now and then (SIGSEGV); this let a commented plaintext line through.
          ckey=$(LC_ALL=C sed -n 's/^[[:space:]]*#\/\{0,1\}[[:space:]]*\(export[[:space:]]\{1,\}\)\{0,1\}\([A-Za-z_][A-Za-z0-9_]*\)[[:space:]]*=.*$/\2/p' <<EOF
$line
EOF
) || {
            rc=$?
            violations=$((violations + 1))
            printf '%s\n' "  BLOCK $qf:$line_no — could not read this comment line (a helper process failed, exit $rc), so it cannot be shown to hold no setting. Fix: run the check again; if it fails again, see who added line $line_no." >&2
            continue
          }
          [ -z "$ckey" ] && continue
          cline=$(LC_ALL=C sed 's/^[[:space:]]*#\/\{0,1\}[[:space:]]*//' <<EOF
$line
EOF
) || {
            rc=$?
            violations=$((violations + 1))
            printf '%s\n' "  BLOCK $qf:$line_no — could not read this comment line (a helper process failed, exit $rc), so it cannot be shown to hold no setting. Fix: run the check again; if it fails again, see who added line $line_no." >&2
            continue
          }
          # An old public key is commented out, not deleted, when a file's key changes:
          # its value is held to the public-key shape (any DOTENV_PUBLIC_KEY* name),
          # so a plaintext secret cannot sit under that name either.
          case "$ckey" in
            DOTENV_PUBLIC_KEY*)
              fmatch "$cline" -E "$PUB_RE" && continue
              violations=$((violations + 1))
              printf '%s\n' "  BLOCK $qf:$line_no — commented-out \`$ckey\` does not hold a public key (02 or 03 and 64 lowercase hex). dotenvx does not encrypt comments. $(fix_hint "$f" "$line_no")" >&2
              continue
              ;;
          esac
          # The un-commented line is judged by the same rule as any other: ciphertext
          # or empty, then only a ` # comment` (so `#KEY= # note` and `# OLD=encrypted:BBy
          # # was the token` pass, as they would uncommented).
          fmatch "$cline" -E "$CIPHER_RE" && continue
          violations=$((violations + 1))
          printf '%s\n' "  BLOCK $qf:$line_no — commented-out \`$ckey\` carries a PLAINTEXT value. dotenvx does not encrypt comments. $(fix_hint "$f" "$line_no")" >&2
          continue
          ;;
      esac

      # Bytes (LC_ALL=C), as every sed, grep and awk here that reads a line or a path: in a UTF-8
      # locale `.*` does not match a byte that is not valid UTF-8 (macOS's sed stops with
      # "illegal byte sequence"), so a plaintext value holding one was refused as "not
      # KEY=value", not named as plaintext.
      key=$(LC_ALL=C sed -n 's/^[[:space:]]*\(export[[:space:]]\{1,\}\)\{0,1\}\([A-Za-z_][A-Za-z0-9_]*\)[[:space:]]*=.*$/\2/p' <<EOF
$line
EOF
) || {
        rc=$?
        violations=$((violations + 1))
        printf '%s\n' "  BLOCK $qf:$line_no — could not read this line (a helper process failed, exit $rc), so it cannot be checked. Fix: run the check again." >&2
        continue
      }

      # A line this reader cannot classify is an error, not a skip. A checker
      # that silently ignores what it does not understand waves through the
      # one file it existed to stop.
      if [ -z "$key" ]; then
        violations=$((violations + 1))
        printf '%s\n' "  BLOCK $qf:$line_no — not a comment and not KEY=value; cannot verify it is encrypted. $(fix_hint "$f" "$line_no")" >&2
        continue
      fi

      # A key set twice: dotenvx keeps the last, so a second line can quietly replace a
      # reviewed one. Refused, as bambu's reader refuses it.
      case "$seen_keys" in
        *" $key "*)
          violations=$((violations + 1))
          printf '%s\n' "  BLOCK $qf:$line_no — sets \`$key\` again (a line above set it first); dotenvx would keep the later one. Look at who added line $line_no. $(fix_hint "$f" "$line_no")" >&2
          continue
          ;;
      esac
      seen_keys="$seen_keys$key "
      case "$key" in
        DOTENV_PUBLIC_KEY*)
          # The public half; publishing it is the point. But only the exact line dotenvx
          # writes: any other value under this name is read by dotenvx too.
          if [ "$key" = "$(pubkey_name "$f")" ] && fmatch "$line" -E "$PUB_RE"; then
            continue
          fi
          violations=$((violations + 1))
          printf '%s\n' "  BLOCK $qf:$line_no — \`$key\` is not the public key dotenvx writes here ($(pubkey_name "$f"), 02 or 03 and 64 lowercase hex). $(fix_hint "$f" "$line_no")" >&2
          continue
          ;;
      esac

      fmatch "$line" -E "$CIPHER_RE" && continue   # ciphertext, or empty
      # Only the wording of the refusal below hangs on it: a failed sed gives an empty value.
      value=$(LC_ALL=C sed 's/^[^=]*=[[:space:]]*//; s/^["'\'']//' <<EOF
$line
EOF
) || value=""
      violations=$((violations + 1))
      # A flag, not a sentinel value: a plaintext value could itself be any word.
      empty_cipher=0
      fmatch "$line" -E "$EMPTY_CIPHER_RE" && empty_cipher=1
      if [ "$empty_cipher" = 1 ]; then
        printf '%s\n' "  BLOCK $qf:$line_no — \`$key\` is \`encrypted:\` with no ciphertext after it, which dotenvx never writes. $(fix_hint "$f" "$line_no")" >&2
        continue
      fi
      case "$value" in
        encrypted:*) printf '%s\n' "  BLOCK $qf:$line_no — \`$key\` is not plain dotenvx ciphertext: something other than base64 or a \` # comment\` follows \`encrypted:\`. Look at who added line $line_no. $(fix_hint "$f" "$line_no")" >&2 ;;
        *) printf '%s\n' "  BLOCK $qf:$line_no — \`$key\` is PLAINTEXT. $(fix_hint "$f" "$line_no")" >&2 ;;
      esac
    done <"$work"
  done 3<"$list"

  rm -f "$work" "$list"
  [ "$violations" -eq 0 ]
}

# Every by-design failure must fire and every legitimate shape must pass. A
# gate that has only ever seen green is untested; the load-bearing case is the
# first one, a plaintext value under a filename that says otherwise.
self_test() {
  tmp=$(mktemp -d) || exit 2
  failures=0
  # A scratch HOME whose global config ignores .env and .env.keys, so a case passes only if the
  # repo's own config wins.
  hhome="$tmp/home"; mkdir -p "$hhome"
  printf '.env\n.env.keys\n' > "$hhome/ignore"
  printf '[core]\n\texcludesFile = %s\n' "$hhome/ignore" > "$hhome/.gitconfig"
  # iso_env: in a subshell, git sees only the scratch HOME's config (no user or system config, no
  # outer repo). iso_repo <dir>: a scratch repo there, cd'd into, that commits without signing or
  # hooks. Every self-test that runs git uses both.
  iso_env() {
    unset GIT_DIR GIT_INDEX_FILE GIT_WORK_TREE ENV_ENCRYPTED_OK GIT_CONFIG_GLOBAL
    HOME="$hhome"; XDG_CONFIG_HOME="$hhome/.config"; GIT_CONFIG_NOSYSTEM=1
    export HOME XDG_CONFIG_HOME GIT_CONFIG_NOSYSTEM
  }
  iso_repo() {
    git init -q "$1" && cd "$1" && git config commit.gpgsign false && git config core.hooksPath /dev/null \
      && git config core.excludesFile /dev/null && git config user.name t && git config user.email t@example.com
  }
  run_case() {
    label="$1"; name="$2"; body="$3"; must_fail="$4"
    d="$tmp/$(printf '%s' "$label" | tr -c 'A-Za-z0-9' '-')"; mkdir -p "$d"
    printf '%s' "$body" > "$d/$name"
    if scan --file "$d/$name" 2>/dev/null; then fired=0; else fired=1; fi
    if [ "$fired" -eq "$must_fail" ]; then ok='ok  '; else ok='FAIL'; failures=$((failures + 1)); fi
    echo "  $ok  $label: $([ "$fired" -eq 1 ] && echo fires || echo passes)"
  }
  run_case "a plaintext value in .env"                 .env      'TOKEN=abc123
'  1
  run_case "the private key under any name"           .env.keys 'DOTENV_PRIVATE_KEY=encrypted:looks-fine
'  1
  run_case "the private key as .env.<name>.keys"      .env.prod.keys 'DOTENV_PRIVATE_KEY=encrypted:looks-fine
'  1
  run_case "a commented-out plaintext value"          .env      '# TOKEN=abc123
'  1
  run_case "a commented-out value with spaces round =" .env     '# TOKEN = abc123
'  1
  run_case "the same, exported and quoted"            .env      '#   export TOKEN = "abc123"
'  1
  run_case "commented ciphertext with spaces round =" .env      '# OLD = encrypted:BBy
'  0
  run_case "a commented-out value after #/"           .env      '#/TOKEN=abc123
'  1
  run_case "an indented #/ commented-out value"       .env      '   #/ export TOKEN = abc123
'  1
  run_case "dotenvx's own #/ banner"                  .env      '#/-------------------[DOTENV_PUBLIC_KEY]--------------------/
#/            public-key encryption for .env files          /
#/       [how it works](https://dotenvx.com/encryption)     /
#/----------------------------------------------------------/
'  0
  run_case "a commented empty value with a # note"    .env      '#KEY= # note
'  0
  run_case "a line that is neither comment nor KEY=v" .env      'export
'  1
  run_case "a plaintext value in .env.production"     .env.production 'A=1
'  1
  run_case "an encrypted .env with the public key"    .env      '#/---[DOTENV_PUBLIC_KEY]---/
DOTENV_PUBLIC_KEY="02abababababababababababababababababababababababababababababababab"
# .env
BAMBU_TOKEN="encrypted:BBx"
EMPTY=
'  0
  run_case "a prose comment and commented ciphertext" .env      '# printer config
# OLD=encrypted:BBy
'  0
  run_case ".env.example placeholders are exempt"     .env.example 'BAMBU_TOKEN=your-token-here
'  0
  run_case "a commented lowercase key, as uncommented" .env      '# token = abc123
'  1
  run_case "prose without a KEY= passes"              .env      '# the token: see LastPass
'  0
  run_case "a key set twice"                          .env      'A="encrypted:QUJD"
A="encrypted:RUZH"
'  1
  run_case "the public key set twice"                 .env      'DOTENV_PUBLIC_KEY="02abababababababababababababababababababababababababababababababab"
DOTENV_PUBLIC_KEY="02abababababababababababababababababababababababababababababababab"
'  1
  run_case "commented ciphertext with a trailing note" .env     '# OLD=encrypted:BBy # was the token
'  0
  run_case "a commented-out old public key"           .env      '# DOTENV_PUBLIC_KEY_OLD="02abababababababababababababababababababababababababababababababab" # retired
'  0
  run_case "plaintext under a commented public-key name" .env   '# DOTENV_PUBLIC_KEY=abc123
'  1
  # Which BLOCK a line gets, and what the fix tells you to type.
  msg_case() {
    label="$1"; body="$2"; want="$3"; unwanted="${4:-}"
    d="$tmp/msg-$(printf '%s' "$label" | tr -c 'A-Za-z0-9' '-')"; mkdir -p "$d"
    printf '%s\n' "$body" > "$d/.env"
    out=$(scan --file "$d/.env" 2>&1 >/dev/null)
    if printf '%s' "$out" | grep -qF -- "$want" && { [ -z "$unwanted" ] || ! printf '%s' "$out" | grep -qF -- "$unwanted"; }; then
      echo "  ok    $label"
    else
      echo "  FAIL  $label: wanted \"$want\"${unwanted:+, not \"$unwanted\"}"; failures=$((failures + 1))
    fi
  }
  msg_case "a value planted after encrypted:\" is not called empty" 'A="encrypted:"$(touch pwned)' \
    'is not plain dotenvx ciphertext' 'with no ciphertext'
  msg_case "an empty encrypted: body is called empty" 'A="encrypted:"' 'with no ciphertext after it'
  msg_case "the fix has the value typed at a hidden prompt" 'A=abc123' \
    'read -rs v && dotenvx set KEY "$v"' 'dotenvx set KEY <value>'
  # --staged names the line number only: a hint that prints the line could print a secret.
  # Run from the hook, git's own GIT_DIR, GIT_INDEX_FILE and GIT_WORK_TREE point at the real
  # repo: unset, so the scratch repo's index is the one read. -f: a global ignore may hold .env.
  ( iso_env
    iso_repo "$tmp/st" && printf 'TOKEN=made-up-secret-1\n' > .env && git add -f .env \
      && scan --staged .env >/dev/null 2>"$tmp/staged.out"
    printf 'A=\nB=x\342\200\250y\n' > .env && git add -f .env && scan --staged .env >/dev/null 2>"$tmp/staged-char.out" )
  if grep -q 'line 1 when you staged it' "$tmp/staged.out" && ! grep -q 'made-up-secret-1' "$tmp/staged.out" \
     && ! grep -q 'git show' "$tmp/staged.out"; then
    echo "  ok    the --staged hint names the line number, never the line"
  else
    echo "  FAIL  the --staged hint printed the line or a command that prints it"; failures=$((failures + 1))
  fi
  if grep -q 'stray character from the line that was line 2 when you staged it' "$tmp/staged-char.out"; then
    echo "  ok    the --staged stray-character hint carries the same note"
  else
    echo "  FAIL  the --staged stray-character hint has no \"when you staged it\" note"; failures=$((failures + 1))
  fi
  # The commit hook on staged changes, run as a commit runs it: from a scratch repo holding this
  # gate, its own config fixed (no signing, no hooks for the setup commit, renames detected, no
  # ignore file) whatever the user's global git config says. HOME is a scratch folder whose global
  # config ignores .env and .env.keys, so a case passes only if the repo's own config wins. Each
  # case stages a .env in a shape git lists differently; the hook must refuse it with the text in
  # $3 (default: PLAINTEXT) and never the text in $4. $2 runs in the scratch repo. With
  # HC_TRACKED set, the gate runs in tracked mode (make validate-env) instead of the hook.
  gate_src="$(cd "$(dirname "$0")" && pwd)/$(basename "$0")"
  hook_src="$(cd "$(dirname "$0")/../.." && pwd)/.githooks/pre-commit.d/11-env-encrypted"
  hook_case() {
    label="$1"; d="$tmp/hook-$(printf '%s' "$label" | tr -c 'A-Za-z0-9' '-')"
    ( iso_env
      iso_repo "$d" && git config diff.renames true \
        && mkdir -p .claude/gates && cp "$gate_src" .claude/gates/ && git add .claude && git commit -q -m gate \
        && eval "$2" && cd "${HC_SUBDIR:-.}" \
        && if [ -n "${HC_TRACKED:-}" ]; then ! sh "$d/.claude/gates/check_env_encrypted.sh" >/dev/null 2>"$d.out"
                        else ! sh "$hook_src" >/dev/null 2>"$d.out"; fi ) \
      && LC_ALL=C grep -aqF -- "${3:-is PLAINTEXT}" "$d.out" && { [ -z "${4:-}" ] || ! LC_ALL=C grep -aqF -- "$4" "$d.out"; }
    if [ $? -eq 0 ]; then
      echo "  ok    the commit hook refuses $label"
    else
      echo "  FAIL  the commit hook let through $label: $(grep BLOCK "$d.out" 2>/dev/null | head -1)"; failures=$((failures + 1))
    fi
  }
  plain='TOKEN=made-up-secret-2'
  # Every command git's modes print starts here, printed as written (never run).
  # shellcheck disable=SC2016
  cdtop='cd "$(git rev-parse --show-toplevel)" && '
  hook_case "a plaintext file renamed to .env (git mv)" \
    "printf '%s\n' '$plain' > notes.txt && git add notes.txt && git commit -q -m n && git mv notes.txt .env && git diff --cached --name-status | grep -q '^R'"
  hook_case "a .env symlink turned into a plaintext file" \
    "printf 'x\n' > target && ln -s target .env && git add .env target && git commit -q -m l && rm .env && printf '%s\n' '$plain' > .env && git add .env && git diff --cached --name-status | grep -q '^T'"
  hook_case "a .env under a folder with a non-ASCII name" \
    "mkdir -p 'caf$(printf '\303\251')' && printf '%s\n' '$plain' > 'caf$(printf '\303\251')/.env' && git add -A"
  hook_case "a .env under a folder with a quote in its name" \
    "mkdir -p 'q\"x' && printf '%s\n' '$plain' > 'q\"x/.env' && git add -A"
  # A path is printed in single quotes, the same in every shell and in bambu (quotePath).
  ctrl="holds a line break or another control character, so it cannot be checked or printed as it is"
  hook_case "a .env under a folder with a tab in its name, by name" \
    "mkdir -p 't$(printf '\t')x' && printf '%s\n' '$plain' > 't$(printf '\t')x/.env' && git add -A" \
    "BLOCK \"t\\tx/.env\" — this path $ctrl"
  hook_case "a .env under a folder with an escape character in its name, by name" \
    "mkdir -p 'e$(printf '\033')x' && printf '%s\n' '$plain' > 'e$(printf '\033')x/.env' && git add -A" \
    "BLOCK \"e?x/.env\" — this path $ctrl"
  hook_case "a .env under a folder with a space in its name, printing the path quoted" \
    "mkdir -p 's x' && printf '%s\n' '$plain' > 's x/.env' && git add -A" "BLOCK 's x/.env':1"
  hook_case "a staged path holding a line break, by name" \
    "nl=\$(printf 'n\nx') && mkdir -p \"\$nl\" && printf '%s\n' '$plain' > \"\$nl/.env\" && git add -A" \
    "BLOCK \"n\\nx/.env\" — this path $ctrl"
  hook_case "a .env under a folder with a backslash and an n in its name, printing them intact" \
    "mkdir -p 'b\\nx' && printf '%s\n' '$plain' > 'b\\nx/.env' && git add -A" "BLOCK 'b\\nx/.env':1"
  # a!b matches the pattern a*[b]: read as a pattern, the symlink check on a*[b]/.env would see
  # a!b's file too and miss that a*[b]/.env is a symlink.
  hook_case "a symlinked .env under a folder named a*[b], read as that path, not a pattern" \
    "mkdir -p 'a*[b]' 'a!b' && printf 'A=\n' > 'a!b/.env' && printf 'x\n' > t && ln -s ../t 'a*[b]/.env' && git add -A" \
    "BLOCK 'a*[b]/.env' — a symlinked .env isn't allowed" "BLOCK 'a*[b]/.env':1"
  # A line break in a path that is not an env file, and a backslash and an n in a name (two plain
  # characters, which git quotes as "foo\\new.txt" without -z), both commit. So does a file merely
  # ending in .keys with no key line in it (an API's key list in the docs is no dotenvx key file).
  for shape in 'foo\new.txt' "$(printf 'a\nb.txt')" 'notes.keys'; do
    label=$(printf '%s' "$shape" | tr '\n' '|')
    d="$tmp/hook-pass-$(printf '%s' "$shape" | tr -c 'A-Za-z0-9' '-')"
    ( iso_env
      iso_repo "$d" \
        && mkdir -p .claude/gates && cp "$gate_src" .claude/gates/ \
        && printf 'x\n' > "$shape" && git add -A && sh "$hook_src" >/dev/null 2>"$d.out" \
        && sh .claude/gates/check_env_encrypted.sh --staged >/dev/null 2>>"$d.out" )
    if [ $? -eq 0 ]; then
      printf '%s\n' "  ok    a commit of $label (no env file; | marks a line break) passes"
    else
      printf '%s\n' "  FAIL  a commit of $label was refused: $(grep BLOCK "$d.out" | head -1)"; failures=$((failures + 1))
    fi
  done
  hook_case "a symlinked .env, without the line advice" \
    "printf 'x\n' > target && ln -s target .env && git add .env target" \
    "a symlinked .env isn't allowed" 'delete line'
  # The blob, not the path: a new key staged over a committed one is not out yet.
  hook_case "a new private key staged over a committed one, saying to unstage it" \
    "printf 'K=a\n' > .env.keys && git add .env.keys && git commit -q -m k && printf 'K=b\n' > .env.keys && git add .env.keys" \
    "unstage it (${cdtop}git rm --cached '.env.keys')" 'rotate'
  hook_case "the same private key staged again after a commit, saying to rotate it" \
    "printf 'K=a\n' > .env.keys && git add .env.keys && git commit -q -m k && git rm -q --cached .env.keys && git commit -q -m rm && git add .env.keys" \
    'already committed, so every value it opens is exposed: rotate it' 'unstage'
  # History is HEAD's (a detached HEAD included), every branch, remote branch and tag.
  hook_case "a private key committed only on a detached HEAD, saying to rotate it" \
    "printf 'K=a\n' > .env.keys && git checkout -q --detach && git add .env.keys && git commit -q -m k && git rm -q --cached .env.keys && git commit -q -m rm && git add .env.keys" \
    'already committed, so every value it opens is exposed: rotate it' 'unstage'
  hook_case "a private key committed only under a tag, saying to rotate it" \
    "printf 'K=a\n' > .env.keys && git add .env.keys && git commit -q -m k && git tag t && git reset -q --hard HEAD~1 && printf 'K=a\n' > .env.keys && git add .env.keys && ! git branch --contains t | grep -q ." \
    'already committed, so every value it opens is exposed: rotate it' 'unstage'
  # A key that arrived only in a merge commit's tree (added while resolving the merge) is in
  # history too: git log --find-object without -m never looks at a merge's changes.
  hook_case "a private key that arrived only on a merge commit, saying to rotate it" \
    "git checkout -q -b side && printf 'x\n' > s && git add s && git commit -q -m s && git checkout -q - && git merge -q --no-ff --no-commit side >/dev/null 2>&1 && printf 'K=a\n' > .env.keys && git add .env.keys && git commit -q -m merge && mkdir -p k && cp .env.keys k/.env.keys && git add k/.env.keys" \
    'already committed, so every value it opens is exposed: rotate it' 'unstage'
  # History that can't be read never gives "unstage it": a git that fails reading it, or a
  # shallow clone, says to rotate to be safe.
  kfake="$tmp/kfakegit"; mkdir -p "$kfake"
  printf '#!/bin/sh\ncase "$*" in *"rev-list --objects"*) exit 128 ;; esac\nexec %s "$@"\n' "$(command -v git)" > "$kfake/git"
  chmod +x "$kfake/git"
  hook_case "a new private key when git fails to read the history, saying to rotate it to be safe" \
    "printf 'K=a\n' > .env.keys && git add .env.keys && PATH=\"$kfake:\$PATH\" && export PATH" \
    "can't tell whether this key was committed (git could not read the history, or this is a shallow clone): rotate it to be safe" 'unstage'
  ( iso_env
    iso_repo "$tmp/deep" && printf 'a\n' > a && git add a && git commit -q -m a \
      && printf 'b\n' > a && git commit -q -am b \
      && git clone -q --depth 1 "file://$tmp/deep" "$tmp/shallow" 2>/dev/null && cd "$tmp/shallow" \
      && git config core.excludesFile /dev/null \
      && [ "$(git rev-parse --is-shallow-repository)" = true ] \
      && printf 'K=a\n' > .env.keys && git add .env.keys && ! sh "$gate_src" --staged 2>"$tmp/shallow.out" ) \
    && grep -q "can't tell whether this key was committed" "$tmp/shallow.out" && ! grep -q 'unstage' "$tmp/shallow.out"
  if [ $? -eq 0 ]; then
    echo "  ok    a new private key in a shallow clone says to rotate it to be safe"
  else
    echo "  FAIL  a new private key in a shallow clone: $(grep BLOCK "$tmp/shallow.out" 2>/dev/null | head -1)"; failures=$((failures + 1))
  fi
  # The hook refuses, saying why, when it cannot make its temp file.
  mkfake="$tmp/mkfake"; mkdir -p "$mkfake" && printf '#!/bin/sh\nexit 1\n' > "$mkfake/mktemp" && chmod +x "$mkfake/mktemp"
  hook_case "a staged .env when mktemp fails" \
    "printf 'A=\n' > .env && git add .env && PATH=\"$mkfake:\$PATH\" && export PATH" \
    'could not make a temp file to list the staged files (mktemp failed)'
  # From a subfolder, every printed command starts with the cd to the top folder, printed as
  # written: the advice is exact, and running it from the subfolder works.
  HC_SUBDIR=sub
  hook_case "a staged private key from a subfolder, printing the cd to the top folder" \
    "mkdir -p sub && printf 'x\n' > sub/f && printf 'K=a\n' > .env.keys && git add sub .env.keys" \
    "unstage it (${cdtop}git rm --cached '.env.keys') and add it to .gitignore"
  HC_TRACKED=1
  hook_case "a committed plaintext .env from a subfolder, printing exact commands (tracked mode)" \
    "mkdir -p sub && printf 'x\n' > sub/f && printf '%s\n' '$plain' > .env && git add sub .env && git commit -q -m e" \
    "check the rest of the file with \`${cdtop}tools/bambu/bin/bambu setup check-env '.env'\`"
  HC_TRACKED=""
  HC_SUBDIR=""
  ( iso_env
    iso_repo "$tmp/cdrun" && mkdir -p sub && printf 'K=a\n' > .env.keys && git add .env.keys \
      && cd sub && ! sh "$gate_src" --staged 2>"$tmp/cdrun.out" \
      && cmd=$(sed -n "s/.*unstage it (\(cd .*\)) and add it.*/\1/p" "$tmp/cdrun.out") && [ -n "$cmd" ] \
      && eval "$cmd" >/dev/null && [ -z "$(git diff --cached --name-only)" ] )
  if [ $? -eq 0 ]; then
    echo "  ok    the printed git rm --cached, run as printed from a subfolder, unstages the key"
  else
    echo "  FAIL  the printed command did not work from a subfolder: $(grep BLOCK "$tmp/cdrun.out" | head -1)"; failures=$((failures + 1))
  fi
  # An empty file holds no key: an empty blob anywhere in history does not make it "committed".
  hook_case "an empty .env.keys, with an empty file in history, saying to unstage it" \
    ": > empty.txt && git add empty.txt && git commit -q -m e && : > .env.keys && git add .env.keys" \
    "unstage it (${cdtop}git rm --cached '.env.keys')" 'rotate'
  # A git that fails while listing the staged files refuses, in the hook and in the gate: in
  # `git … | tr` the status was tr's, and the empty list passed. A stand-in git fails on
  # `diff --cached`.
  fakegit="$tmp/fakegit"; mkdir -p "$fakegit"
  printf '#!/bin/sh\ncase "$*" in *"diff --cached"*) exit 128 ;; esac\nexec %s "$@"\n' "$(command -v git)" > "$fakegit/git"
  chmod +x "$fakegit/git"
  hook_case "a staged plaintext .env when git fails to list the staged files" \
    "printf '%s\n' '$plain' > .env && git add .env && PATH=\"$fakegit:\$PATH\" && export PATH" \
    'could not list the staged files (git failed)'
  ( iso_env
    iso_repo "$tmp/gfail" && printf '%s\n' "$plain" > .env && git add .env \
      && PATH="$fakegit:$PATH" && export PATH && ! sh "$gate_src" --staged 2>"$tmp/gfail.out" ) \
    && grep -q 'could not list the staged files (git or a helper process failed)' "$tmp/gfail.out"
  if [ $? -eq 0 ]; then
    echo "  ok    the gate refuses when git fails to list the staged files"
  else
    echo "  FAIL  the gate passed when git failed to list the staged files"; failures=$((failures + 1))
  fi
  # No pipe hides a failed left-hand side. The hook's tr: in `tr | grep` a tr that failed handed
  # grep nothing, read as "no env path", and the commit went through unchecked.
  trfake="$tmp/trfake"; mkdir -p "$trfake" && printf '#!/bin/sh\nexit 1\n' > "$trfake/tr" && chmod +x "$trfake/tr"
  hook_case "a staged plaintext .env when tr fails" \
    "printf '%s\n' '$plain' > .env && git add .env && PATH=\"$trfake:\$PATH\" && export PATH" \
    'could not read the list of staged files (tr failed)'
  # The symlink check's git: a git that failed is not "not a link".
  lsfake="$tmp/lsfake"; mkdir -p "$lsfake"
  printf '#!/bin/sh\ncase "$*" in *"ls-files -s"*) exit 128 ;; esac\nexec %s "$@"\n' "$(command -v git)" > "$lsfake/git"
  chmod +x "$lsfake/git"
  hook_case "a staged .env when git fails to read its entry" \
    "printf 'x\n' > target && ln -s target .env && git add .env target && PATH=\"$lsfake:\$PATH\" && export PATH" \
    "could not read git's entry for it (git failed)"
  # The readers of one line: a sed that dies refuses that line by name.
  mkdir -p "$tmp/sedcrash" && printf '# A=encrypted:abc\n' > "$tmp/sedcrash/.env" && printf 'A=encrypted:abc\n' > "$tmp/sedcrash/.env.b"
  ( sed() { case "$*" in *'[[:space:]]*//'*) return 139 ;; esac; command sed "$@"; }
    ! scan --file "$tmp/sedcrash/.env" 2>"$tmp/sedcrash1.out" ) \
    && grep -q 'could not read this comment line (a helper process failed' "$tmp/sedcrash1.out" \
    && ( sed() { case "$*" in *'\([A-Za-z_][A-Za-z0-9_]*\)[[:space:]]*=.*$/\2/p'*) return 139 ;; esac; command sed "$@"; }
         ! scan --file "$tmp/sedcrash/.env.b" 2>"$tmp/sedcrash2.out" ) \
    && grep -q 'could not read this line (a helper process failed' "$tmp/sedcrash2.out"
  if [ $? -eq 0 ]; then
    echo "  ok    a sed that dies on a line refuses that line, saying so"
  else
    echo "  FAIL  a sed that died on a line: $(cat "$tmp/sedcrash1.out" "$tmp/sedcrash2.out" 2>/dev/null | head -1)"; failures=$((failures + 1))
  fi
  # The list of files to check: an awk that dies refuses, never "nothing to check".
  ( awk() { case "$*" in *'seen[$0]'*) return 139 ;; esac; command awk "$@"; }
    ! scan --file "$tmp/sedcrash/.env.b" 2>"$tmp/awkcrash.out" ) && grep -q 'could not list the files' "$tmp/awkcrash.out"
  if [ $? -eq 0 ]; then
    echo "  ok    an awk that dies while listing the files refuses"
  else
    echo "  FAIL  an awk that died while listing the files did not refuse"; failures=$((failures + 1))
  fi
  # --file: a grep that fails while telling what kind of file it is refuses on its own line.
  gfake="$tmp/grepfake"; mkdir -p "$gfake"
  printf '#!/bin/sh\ncase "$*" in *example*) exit 2 ;; esac\nexec %s "$@"\n' "$(command -v grep)" > "$gfake/grep"
  chmod +x "$gfake/grep"
  ( PATH="$gfake:$PATH"; export PATH; ! sh "$gate_src" --file "$tmp/sedcrash/.env.b" 2>"$tmp/fgrep.out" ) \
    && grep -q 'could not tell what kind of file this is (grep failed)' "$tmp/fgrep.out"
  if [ $? -eq 0 ]; then
    echo "  ok    --file refuses, saying so, when grep fails on the file's name"
  else
    echo "  FAIL  --file when grep failed on the file's name: $(head -1 "$tmp/fgrep.out")"; failures=$((failures + 1))
  fi
  # Tracked mode: a disk copy with unstaged changes is labeled as the disk copy.
  HC_TRACKED=1
  hook_case "a committed plaintext .env with unstaged plaintext edits, labeling the disk copy" \
    "printf '%s\n' '$plain' > .env && git add .env && git commit -q -m e && printf '%s\n' '$plain' 'B=two' > .env" \
    "The copies on disk (changes not staged yet, or not tracked"
  HC_TRACKED=""
  # Key lines in the shape dotenvx writes, made here (never written out in this file, which
  # would then hold one): 64 hex digits each.
  k1="DOTENV_PRIVATE_KEY=$(printf '%064d' 1)"; k2="DOTENV_PRIVATE_KEY_CI=$(printf '%064d' 2)"
  # A second key added to a .env.keys already in history keeps the first, which is out: rotate.
  hook_case "a second private key added to a committed .env.keys, saying to rotate it" \
    "printf '%s\n' '$k1' > .env.keys && git add .env.keys && git commit -q -m k && printf '%s\n' '$k1' '$k2' > .env.keys && git add .env.keys" \
    'already committed, so every value it opens is exposed: rotate it' 'unstage'
  # The same key committed under another path, or in another file under another name, is out:
  # rotate. (rev-list --objects names a blob once, by its first path, so a path never settles it.)
  hook_case "a key already committed under another path, saying to rotate it" \
    "mkdir -p backup && printf '%s\n' '# old' '$k1' > backup/old.keys && git add backup && git commit -q -m b && printf '%s\n' '$k1' > .env.keys && git add .env.keys" \
    'already committed, so every value it opens is exposed: rotate it' 'not committed yet'
  hook_case "a key already committed in another file under another name, saying to rotate it" \
    "printf '%s\n' 'DOTENV_PRIVATE_KEY_OLD=$(printf '%064d' 1)' > notes.txt && git add notes.txt && git commit -q -m n && printf '%s\n' '$k1' > .env.keys && git add .env.keys" \
    'already committed, so every value it opens is exposed: rotate it' 'not committed yet'
  # A real .env.keys holding a key line is a key file: out of git whole, not "delete the line".
  hook_case "a new .env.keys holding a key line, saying to unstage it" \
    "printf '%s\n' '$k1' > .env.keys && git add .env.keys" \
    "BLOCK '.env.keys' — this is the dotenvx PRIVATE KEY. It must never be committed. Fix: unstage it" \
    'delete the key line'
  # A .env holding a key line still has its other lines read; the key line is not named twice.
  hook_case "a .env holding a key line and a plaintext value, naming both" \
    "printf '%s\n' '$k1' '$plain' > .env && git add .env" \
    "\`TOKEN\` is PLAINTEXT" "\`DOTENV_PRIVATE_KEY\` is PLAINTEXT"
  # Only a whole key line is skipped: a plaintext value holding a key-shaped piece is named.
  hook_case "a plaintext value holding a key-shaped piece beside a key line, naming it" \
    "printf '%s\n' '$k1' 'API_TOKEN=plain-DOTENV_PRIVATE_KEY_X=$(printf '%064d' 3)' > .env && git add .env" \
    "\`API_TOKEN\` is PLAINTEXT"
  # Bytes, not characters: a key line or a plaintext value holding a byte that is not valid
  # UTF-8 (a Latin-1 é) is still seen (in a UTF-8 locale grep and sed stopped at it).
  hook_case "a key line after a Latin-1 byte in notes.txt" \
    "printf '\351 %s\n' '$k1' > notes.txt && git add notes.txt" \
    "BLOCK 'notes.txt' — it holds a dotenvx PRIVATE KEY line"
  hook_case "a plaintext value holding a Latin-1 byte, named as plaintext" \
    "printf 'TOKEN=caf\351\n' > .env && git add .env"
  # Tracked mode: an env file on disk under a name holding a control character is refused by
  # name, never left unread with OK printed.
  HC_TRACKED=1
  hook_case "an untracked plaintext .env under a folder name holding a tab (tracked mode)" \
    "mkdir \"\$(printf 'a\tb')\" && printf '%s\n' '$plain' > \"\$(printf 'a\tb')/.env\"" \
    'holds a line break or another control character'
  HC_TRACKED=""
  # Only an added key line counts: a commit that removes one (in a worktree with no gate, as
  # gh-pages is) passes, and one that adds one is still refused there.
  ( iso_env
    iso_repo "$tmp/nogate" && printf '%s\n' 'notes' "$k1" > notes.txt && git add notes.txt && git commit -q -m n \
      && printf 'notes\n' > notes.txt && git add notes.txt && sh "$hook_src" >/dev/null 2>"$tmp/nogate-rm.out" \
      && printf '%s\n' 'notes' "$k2" > notes.txt && git add notes.txt && ! sh "$hook_src" >/dev/null 2>"$tmp/nogate-add.out" ) \
    && grep -q 'is staged but this worktree has no' "$tmp/nogate-add.out"
  if [ $? -eq 0 ]; then
    echo "  ok    a removed key line passes the hook with no gate; an added one is refused"
  else
    echo "  FAIL  the hook with no gate: $(cat "$tmp/nogate-rm.out" "$tmp/nogate-add.out" 2>/dev/null | head -1)"; failures=$((failures + 1))
  fi
  hook_case "a new private key, saying to add it to .gitignore" \
    "printf 'K=a\n' > .env.keys && git add .env.keys" \
    "unstage it (${cdtop}git rm --cached '.env.keys') and add it to .gitignore" 'rotate'
  hook_case "a committed private key renamed (git mv), saying to rotate it" \
    "printf 'K=a\n' > .env.keys && git add .env.keys && git commit -q -m k && mkdir -p k && git mv .env.keys k/.env.keys" \
    'already committed, so every value it opens is exposed: rotate it' 'unstage'
  hook_case "a committed private key copied to a new name, saying to rotate it" \
    "printf 'K=a\n' > .env.keys && git add .env.keys && git commit -q -m k && mkdir -p k2 && cp .env.keys k2/.env.keys && git add k2/.env.keys" \
    'already committed, so every value it opens is exposed: rotate it' 'unstage'
  # Only real history counts as committed: a key that was only ever stashed (refs/stash) was not.
  hook_case "a private key once stashed, saying to unstage it, not to rotate it" \
    "printf 'K=a\n' > .env.keys && git add .env.keys && git stash -q && printf 'K=a\n' > .env.keys && git add .env.keys && git rev-parse -q --verify refs/stash >/dev/null" \
    "unstage it (${cdtop}git rm --cached '.env.keys')" 'rotate'
  # The private key under another name: a <name>.env.keys path, or a key line in any staged file.
  # The key is built at run time, so this file never holds the shape it looks for.
  hook_case "a private key renamed to prod.env.keys" \
    "printf 'K=a\n' > prod.env.keys && git add prod.env.keys" "this is the dotenvx PRIVATE KEY"
  hook_case "a private key line in a file with another name" \
    "printf 'DOTENV_PRIVATE_KEY=\"%s\"\n' \"\$(printf '%064d' 0)\" > notes.txt && git add notes.txt" \
    "BLOCK 'notes.txt' — it holds a dotenvx PRIVATE KEY line. It must never be committed. It is staged but not committed yet, so it is not out: delete the key line from 'notes.txt'" \
    'git rm --cached'
  # A key line added to a file already committed: only the line goes, the file stays tracked.
  hook_case "a private key line added to a committed notes.txt, saying to delete the line" \
    "printf 'notes\n' > notes.txt && git add notes.txt && git commit -q -m n && printf 'DOTENV_PRIVATE_KEY=\"%s\"\n' \"\$(printf '%064d' 0)\" >> notes.txt && git add notes.txt" \
    "delete the key line from 'notes.txt' (a key belongs only in .env.keys, which stays out of git) and stage it again" \
    'git rm --cached'
  # A path list holding a name that is not valid UTF-8 (a Latin-1 é): GNU grep in a UTF-8
  # locale read it as binary and left the plaintext .env out of the scan. Beside such a name,
  # and under such a folder. Staged straight into the index (macOS's APFS refuses such a name on
  # disk; git does not), which is the list the hook reads. Before the fix grep in a UTF-8 locale
  # (GNU's and macOS's alike) did not match a line holding the bad byte, so the .env under the
  # folder was left out of the scan; on macOS tr failed on the name first, so such a commit was
  # refused for the wrong reason ("tr failed"), never scanned.
  hook_case "a plaintext .env staged beside a Latin-1 file name" \
    "printf '%s\n' '$plain' > .env && git add .env && printf 'x\n' > b && git update-index --add --cacheinfo \"100644,\$(git hash-object -w b),\$(printf 'caf\351.txt')\" && rm b"
  hook_case "a plaintext .env staged under a Latin-1 folder name" \
    "printf '%s\n' '$plain' > p && git update-index --add --cacheinfo \"100644,\$(git hash-object -w p),\$(printf 'caf\351')/.env\" && rm p"
  # git's modes work from any folder: the paths git prints are read from the top folder.
  HC_SUBDIR=sub
  hook_case "a symlinked .env, run from a subfolder" \
    "mkdir -p sub && printf 'x\n' > sub/target && ln -s target sub/.env && git add sub" \
    "a symlinked .env isn't allowed"
  HC_SUBDIR=""
  # Tracked mode (make validate-env): the bytes git holds, whatever is on disk.
  HC_TRACKED=1
  hook_case "a committed plaintext .env missing from disk (tracked mode)" \
    "printf '%s\n' '$plain' > .env && git add .env && git commit -q -m e && rm .env"
  hook_case "a committed plaintext .env with ciphertext on disk, saying to stage the fix (tracked mode)" \
    "printf '%s\n' '$plain' > .env && git add .env && git commit -q -m e && printf 'TOKEN=encrypted:QUJD\n' > .env" \
    "delete the line that is line 1 in the copy git holds (staged or committed; the file on disk may differ), then stage it again (${cdtop}git add '.env')"
  # The files on disk git would take next: changed and not staged, or new and not ignored.
  hook_case "an unstaged plaintext edit of a committed .env (tracked mode)" \
    "printf 'TOKEN=encrypted:QUJD\n' > .env && git add .env && git commit -q -m e && printf '%s\n' '$plain' > .env" \
    "BLOCK '.env':1 — \`TOKEN\` is PLAINTEXT"
  hook_case "a new plaintext .env not yet added (tracked mode)" \
    "mkdir -p n && printf '%s\n' '$plain' > n/.env" "BLOCK 'n/.env':1 — \`TOKEN\` is PLAINTEXT"
  hook_case "a private key line in a tracked file with another name (tracked mode)" \
    "printf 'DOTENV_PRIVATE_KEY=\"%s\"\n' \"\$(printf '%064d' 0)\" > notes.txt && git add notes.txt && git commit -q -m n" \
    "BLOCK 'notes.txt' — it holds a dotenvx PRIVATE KEY line. It must never be committed. It is already committed, so every value it opens is exposed: rotate it (a new keypair, every value set again), then delete the key line from 'notes.txt'" \
    'git rm --cached'
  # The copies on disk are named from the top folder, and the fix says so.
  hook_case "an unstaged plaintext edit, its fix naming a path from the top folder (tracked mode)" \
    "printf 'TOKEN=encrypted:QUJD\n' > .env && git add .env && git commit -q -m e && printf '%s\n' '$plain' > .env" \
    "Fix: open '.env' (a path from the repo's top folder) in an editor and delete line 1."
  HC_SUBDIR=sub
  hook_case "a committed plaintext .env in the top folder, run from a subfolder (tracked mode)" \
    "printf '%s\n' '$plain' > .env && mkdir -p sub && printf 'x\n' > sub/f && git add .env sub && git commit -q -m e"
  HC_SUBDIR=""
  hook_case "a private key only staged, saying to unstage it (tracked mode)" \
    "printf 'K=a\n' > .env.keys && git add .env.keys" \
    "unstage it (${cdtop}git rm --cached '.env.keys')" 'rotate'
  hook_case "a committed private key, saying to rotate it (tracked mode)" \
    "printf 'K=a\n' > .env.keys && git add .env.keys && git commit -q -m k" \
    'already committed, so every value it opens is exposed: rotate it' 'unstage'
  HC_TRACKED=""
  # A failed second mktemp leaves no first temp file behind.
  ( count="$tmp/mk.count"; : > "$count"; made="$tmp/mk.made"; : > "$made"
    mktemp() { echo x >> "$count"; [ "$(wc -l < "$count")" -ge 2 ] && return 1; command mktemp "$@" | tee -a "$made"; }
    scan --file "$tmp/none/.env"; [ $? -eq 2 ] && ! [ -e "$(head -1 "$made")" ] ) 2>/dev/null
  if [ $? -eq 0 ]; then
    echo "  ok    a failed second mktemp removes the first temp file"
  else
    echo "  FAIL  a failed second mktemp left the first temp file"; failures=$((failures + 1))
  fi
  ( mkdir -p "$tmp/sl" && cd "$tmp/sl" && printf 'x\n' > target && ln -s target .env && ! scan --file .env 2>"$tmp/sl.out" ) \
    && grep -q "a symlinked .env isn't allowed" "$tmp/sl.out" && ! grep -q 'delete line' "$tmp/sl.out"
  if [ $? -eq 0 ]; then
    echo "  ok    a symlinked .env on disk gets its own message"
  else
    echo "  FAIL  the symlinked .env BLOCK: $(head -1 "$tmp/sl.out")"; failures=$((failures + 1))
  fi
  # --file on a path that is not there refuses: a mistyped path must not read as a clean file.
  if ! sh "$gate_src" --file "$tmp/nowhere/.env" 2>"$tmp/nf.out" && grep -q 'no such file' "$tmp/nf.out" \
     && ! sh "$gate_src" --file "$tmp/nowhere/notes.txt" 2>/dev/null; then
    echo "  ok    --file on a missing path refuses"
  else
    echo "  FAIL  --file on a missing path passed"; failures=$((failures + 1))
  fi
  # --file prints its commands with no prefix, whatever CDTOP the caller's environment holds.
  mkdir -p "$tmp/cdenv" && printf 'TOKEN=made-up-secret-3\n' > "$tmp/cdenv/.env"
  if ! CDTOP='STRAY-PREFIX ' sh "$gate_src" --file "$tmp/cdenv/.env" 2>"$tmp/cdenv.out" \
     && grep -q 'is PLAINTEXT' "$tmp/cdenv.out" && ! grep -q 'STRAY-PREFIX' "$tmp/cdenv.out"; then
    echo "  ok    --file ignores a CDTOP from the environment"
  else
    echo "  FAIL  --file printed a CDTOP from the environment: $(grep -m 1 'STRAY-PREFIX' "$tmp/cdenv.out" | cut -c1-120)"; failures=$((failures + 1))
  fi
  # --file on a file that is not an env file says so and exits 2: it would pass having read nothing.
  mkdir -p "$tmp/notenv" && printf 'TOKEN=made-up-secret-3\n' > "$tmp/notenv/notes.txt"
  sh "$gate_src" --file "$tmp/notenv/notes.txt" >/dev/null 2>"$tmp/notenv.out"
  if [ $? -eq 2 ] && grep -q 'is not an env file' "$tmp/notenv.out"; then
    echo "  ok    --file on a file that is not an env file says so"
  else
    echo "  FAIL  --file on a file that is not an env file passed"; failures=$((failures + 1))
  fi
  # --file on .env.example says it is a template this check does not read, never "OK".
  printf 'BAMBU_TOKEN=your-token-here\n' > "$tmp/notenv/.env.example"
  sh "$gate_src" --file "$tmp/notenv/.env.example" >"$tmp/ex.stdout" 2>"$tmp/ex.out"
  if [ $? -eq 2 ] && grep -q 'is a template' "$tmp/ex.out" && ! grep -q 'OK' "$tmp/ex.stdout"; then
    echo "  ok    --file on .env.example says it is a template it does not check"
  else
    echo "  FAIL  --file on .env.example printed OK"; failures=$((failures + 1))
  fi
  msg_case "a plaintext value that reads EMPTY_CIPHERTEXT is called plaintext" 'A=EMPTY_CIPHERTEXT' \
    'is PLAINTEXT' 'with no ciphertext'
  msg_case "a line that is not KEY=value says which line to delete" 'just some words' 'delete line 1'
  # A helper that dies (exit 139, as a SIGSEGV) while reading a commented line refuses the line,
  # never passes it: macOS's /bin/dash crashes a forked child now and then.
  mkdir -p "$tmp/crash" && printf '#   export TOKEN = "abc123"\n' > "$tmp/crash/.env"
  ( sed() { case "$*" in *'\2/p'*) return 139 ;; esac; command sed "$@"; }
    ! scan --file "$tmp/crash/.env" 2>"$tmp/crash.out" ) && grep -q 'could not read this comment line' "$tmp/crash.out"
  if [ $? -eq 0 ]; then
    echo "  ok    a helper that dies on a commented line refuses it"
  else
    echo "  FAIL  a helper that died on a commented line let it through"; failures=$((failures + 1))
  fi
  # The same for the grep that picks the env files out of the list: dying there must not read as
  # "no env files, nothing to check" (the leak seen under dash).
  ( grep() { case "$*" in *"$ENV_PATTERN"*) return 139 ;; esac; command grep "$@"; }
    ! scan --file "$tmp/crash/.env" 2>"$tmp/crash2.out" ) && grep -q 'could not list the files' "$tmp/crash2.out"
  if [ $? -eq 0 ]; then
    echo "  ok    a helper that dies while listing the files refuses"
  else
    echo "  FAIL  a helper that died while listing the files checked nothing and passed"; failures=$((failures + 1))
  fi
  ( iso_env
    iso_repo "$tmp/blob" && ! scan --staged "sub/.env" 2>"$tmp/blob.out" ) \
    && grep -q 'cannot read the staged blob' "$tmp/blob.out" && grep -qF "git add 'sub/.env'" "$tmp/blob.out"
  if [ $? -eq 0 ]; then
    echo "  ok    a staged copy that cannot be read says to stage it again"
  else
    echo "  FAIL  the unreadable staged copy BLOCK: $(head -1 "$tmp/blob.out")"; failures=$((failures + 1))
  fi
  mkdir -p "$tmp/k" && printf 'DOTENV_PRIVATE_KEY=x\n' > "$tmp/k/.env.keys"
  if ! scan --staged "$tmp/k/.env.keys" 2>"$tmp/k.out" && grep -q 'git rm --cached' "$tmp/k.out" && ! grep -q 'delete line' "$tmp/k.out"; then
    echo "  ok    a staged private key says how to unstage it, not which line to delete"
  else
    echo "  FAIL  the private key BLOCK: $(head -1 "$tmp/k.out")"; failures=$((failures + 1))
  fi
  msg_case "a stray U+2028 is named by its line" "$(printf 'A=\nB=x\342\200\250y')" \
    'remove the stray character from line 2'
  # Shapes a line-per-case file cannot hold; tools/bambu/src/config.test.ts has the same.
  run_case "a CR ending a file with no newline"       .env      "$(printf 'A="encrypted:QUJD"\r')"  1
  run_case "blank, CRLF, whitespace-only, indented #" .env      "$(printf 'A="encrypted:QUJD"\r\n\r\n   \n\t# a note\r\nB=')"  0
  # The shared cases (.claude/gates/env-line-cases.tsv), also read by tools/bambu's tests.
  cases="$(dirname "$0")/env-line-cases.tsv"
  [ -f "$cases" ] || { echo "  FAIL  $cases is missing" >&2; failures=$((failures + 1)); }
  tab=$(printf '\t')
  n=0
  # `|| [ -n … ]`: the last line is read even without a newline after it.
  while IFS="$tab" read -r cname cverdict cline || [ -n "$cname" ]; do
    case "$cname" in ''|'#'*) continue ;; esac
    n=$((n + 1))
    case "$cverdict" in accept) want=0 ;; reject) want=1 ;; *) echo "  FAIL  bad verdict '$cverdict'" >&2; failures=$((failures + 1)); continue ;; esac
    run_case "shared case $n ($cverdict)" "$cname" "$cline
" "$want"
  done < "$cases"
  rm -rf "$tmp"
  if [ "$failures" -gt 0 ]; then
    echo "check_env_encrypted --self-test: $failures case(s) behaved wrongly" >&2
    return 1
  fi
  echo "check_env_encrypted --self-test: all cases behaved as designed"
}

# one_a_line — git's -z list (NUL-separated, unquoted) as one path a line. A real line break
# inside a path becomes SOH (\001) first, so that path stays one line and can be told apart; a
# backslash and an n in a name (foo\new.txt) are two plain characters and stay as they are.
SOH=$(printf '\001')
# Bytes (LC_ALL=C): macOS's tr in a UTF-8 locale fails on a name that is not valid UTF-8 (a
# Latin-1 é), which refused every commit staging one. The same holds for each tool below that
# reads a path (qpath's sed, the awks over path lists).
one_a_line() { LC_ALL=C tr '\n\0' '\001\n'; }

# gitz <highest ok status> <git args…> — git's -z list as one path a line (one_a_line). git
# writes to a file first and its own exit status is checked: in `git … | tr` the status is tr's,
# and sh has no pipefail, so a git that failed would read as an empty list. Any status above the
# one given (0, or 1 for git grep's "no match") returns 2.
gitz() {
  gmax=$1; shift
  gz=$(mktemp) || return 2
  # Bytes (LC_ALL=C): git's own regex (diff -G, git grep -E) follows the locale too, and in a
  # UTF-8 one it does not match a line holding a byte that is not valid UTF-8.
  LC_ALL=C git "$@" >"$gz"
  gr=$?
  if [ "$gr" -gt "$gmax" ]; then rm -f "$gz"; return 2; fi
  one_a_line <"$gz"
  gr=$?
  rm -f "$gz"
  return "$gr"
}

all=""
TOPPATHS=""   # never taken from the caller's environment (see fix_hint)
CDTOP=""      # nor this: set below for git's modes only, so --file prints no stray prefix
keyfiles=""
disk=""
# git's modes work from the top folder: git ls-files lists only what is under the current folder,
# and every path below is read as from the top (git show ":$f", git ls-files -s).
case "$MODE" in
  --staged|tracked)
    top=$(git rev-parse --show-toplevel) && cd "$top" \
      || { echo "  BLOCK — could not find this repo's top folder. Fix: run the check inside the repo." >&2; exit 1; }
    # Single quotes: printed as written, never run here (see check_then_set).
    # shellcheck disable=SC2016
    CDTOP='cd "$(git rev-parse --show-toplevel)" && ' ;;
esac
case "$MODE" in
  --self-test) self_test; exit $? ;;
  # -z: git's list NUL-separated and unquoted. Without it git writes a path holding a non-ASCII
  # character, a quote or a tab in "C quotes", which ENV_PATTERN does not match.
  # R: a file renamed to .env (git mv). T: a .env symlink turned into a file. Both are new
  # content here.
  # git or a helper that fails refuses (gitz).
  # A private key under any name: a staged file whose change holds a key line (-G), kept when the
  # staged copy still holds one (a removed key line is fine); in tracked mode, any tracked file.
  # --no-textconv: -G reads the raw blob, as the commit hook's own diff does, never a textconv
  # driver's rendering of it.
  --staged) all=$(gitz 0 diff --cached --name-only -z --diff-filter=ACMRT) \
              && keyfiles=$(gitz 0 diff --cached --name-only -z --no-ext-diff --no-textconv --diff-filter=ACMRT -G"$KEY_RE") \
              || { echo "  BLOCK — could not list the staged files (git or a helper process failed). Fix: run the check again." >&2; exit 1; } ;;
  # Tracked mode also reads env files on disk that git would take next: changed and not staged,
  # or new and not ignored. The commit hook reads only what is staged; this is the one look at them.
  tracked)  all=$(gitz 0 ls-files -z) \
              && changed=$(gitz 0 diff --name-only -z --diff-filter=d) \
              && untracked=$(gitz 0 ls-files -z -o --exclude-standard) \
              || { echo "  BLOCK — could not list the tracked files (git or a helper process failed). Fix: run the check again." >&2; exit 1; }
            disk="$changed
$untracked" ;;
  # One file, which must be there and must be an env file (or a .keys file): any other path would
  # pass having checked nothing.
  --file)   files="${2:-}"; [ -n "$files" ] || { echo "usage: $0 --file <path>" >&2; exit 2; }
            [ -f "$files" ] || [ -L "$files" ] \
              || { printf '%s\n' "  BLOCK $(qpath "$files") — no such file, so it cannot be checked. Fix: check the path." >&2; exit 1; }
            # A grep that failed (above 1) refuses on its own line: never read as "not an env
            # file" or, worse, as "not the template" (which would scan nothing and print OK).
            fmatch "$files" -E -e "$ENV_PATTERN" -e "$KEYS_PATTERN"; fr=$?
            [ "$fr" -le 1 ] || { echo "  BLOCK — could not tell what kind of file this is (grep failed). Fix: run the check again." >&2; exit 1; }
            [ "$fr" -eq 0 ] \
              || { printf '%s\n' "check_env_encrypted: $(qpath "$files") is not an env file (.env, .env.<name> or a .keys file), so this check has nothing to read in it." >&2; exit 2; }
            # .env.example is a template of placeholders, exempt by design: say so, never "OK".
            fmatch "$files" -E "$EXEMPT"; fr=$?
            [ "$fr" -le 1 ] || { echo "  BLOCK — could not tell what kind of file this is (grep failed). Fix: run the check again." >&2; exit 1; }
            [ "$fr" -eq 1 ] \
              || { printf '%s\n' "check_env_encrypted: $(qpath "$files") is a template (.env.example: placeholders, gitleaks still scans it); this check does not read it, so nothing was checked." >&2; exit 2; } ;;
  *) echo "usage: $0 [--staged | --file <path> | --self-test]" >&2; exit 2 ;;
esac

# A path holding a line break or any other control character (a tab, an escape, ...) is refused
# by name when it is an env path (ENV_PATTERN first, so such a character in any other file's
# name passes): it cannot be printed or pasted as it is, and a line break splits it. Every other
# path goes to the scan.
# In tracked mode the copies on disk (changed, or untracked) are in the same list, deduplicated:
# the disk scan below drops any path holding such a character, so one left out here was never
# read at all, and a plaintext .env on disk under such a name passed as OK.
nlpaths=""
if [ "$MODE" != "--file" ]; then
  { nlsrc=$(LC_ALL=C awk 'NF && !seen[$0]++' <<EOF
$all
$disk
EOF
) && nlpaths=$(LC_ALL=C filt "$nlsrc" '[[:cntrl:]]') && nlpaths=$(filt "$nlpaths" -E "$ENV_PATTERN") \
    && nlpaths=$(filt "$nlpaths" -vE "$EXEMPT") && files=$(LC_ALL=C filt "$all" -v '[[:cntrl:]]'); } || {
    echo "  BLOCK — could not list the files to check (a helper process failed); refusing rather than checking nothing. Fix: run the check again." >&2
    exit 1; }
fi
if [ -n "$nlpaths" ]; then
  # Here-docs, no pipes. Whatever happens here, a path in nlpaths means the check refuses below.
  while IFS= read -r p; do
    # Printed on one line, as git prints it without -z: in double quotes, a line break as \n, a
    # tab as \t, any other control character as ?. One sed; if it fails the path is not shown.
    shown=$(LC_ALL=C sed -e 's/\\/\\\\/g' -e 's/"/\\"/g' -e "s/$SOH/\\\\n/g" -e "s/$TAB/\\\\t/g" -e 's/[[:cntrl:]]/?/g' <<EOF
$p
EOF
) || shown="(a path not shown: sed failed)"
    printf '%s\n' "  BLOCK \"$shown\" — this path holds a line break or another control character, so it cannot be checked or printed as it is. Fix: rename it (git mv) to a name without one." >&2
  done <<EOF
$nlpaths
EOF
fi
# Key lines by content: staged, the files whose change touched one, kept only when the staged
# copy still holds one; tracked, every tracked text file that holds one (git grep on the index).
case "$MODE" in
  --staged)
    kept=""
    while IFS= read -r k; do
      [ -n "$k" ] || continue
      # Kept unless grep says "no key line" (1) about a copy git did give: a git show or a grep
      # that failed keeps it, so it is refused.
      if kb=$(git show ":$k" 2>/dev/null); then
        LC_ALL=C grep -a -Eq "$KEY_RE" <<KB
$kb
KB
        [ $? -eq 1 ] || kept="$kept$k
"
      else
        kept="$kept$k
"
      fi
    done <<EOF
$keyfiles
EOF
    keyfiles=$kept ;;
  tracked)
    keyfiles=$(gitz 1 grep --cached -lzIE "$KEY_RE") \
      || { echo "  BLOCK — could not search the tracked files for a private key (git or a helper process failed). Fix: run the check again." >&2; exit 1; } ;;
esac
if [ -n "$keyfiles" ]; then
  keyfiles=$(LC_ALL=C filt "$keyfiles" -v '[[:cntrl:]]') \
    || { echo "  BLOCK — could not list the files to check (a helper process failed); refusing rather than checking nothing. Fix: run the check again." >&2; exit 1; }
fi
ok=1
scan "$MODE" "$files" "$keyfiles" || ok=0
if [ -n "$disk" ]; then
  disk=$(LC_ALL=C filt "$disk" -v '[[:cntrl:]]') \
    || { echo "  BLOCK — could not list the files on disk (a helper process failed). Fix: run the check again." >&2; exit 1; }
  # The files on disk with changes not staged yet, and untracked ones. For a tracked file git's
  # copy was scanned above, so a second refusal for the same path is the disk copy: say so.
  dout=$(mktemp) || { echo "  BLOCK — could not make a temp file (mktemp failed). Fix: run the check again." >&2; exit 1; }
  TOPPATHS=1
  scan --file "$disk" 2>"$dout" || ok=0
  TOPPATHS=""
  if [ -s "$dout" ]; then
    echo "  The copies on disk (changes not staged yet, or not tracked; for a tracked file git's copy is above):" >&2
    cat "$dout" >&2
  fi
  rm -f "$dout"
fi
if [ "$ok" = 1 ] && [ -z "$nlpaths" ]; then
  echo "check_env_encrypted: OK (every checked env value is encrypted)."
  exit 0
fi
echo "" >&2
echo "check_env_encrypted: refusing." >&2
echo "  This repo's .env is committed ENCRYPTED (dotenvx; .env.keys stays ignored)." >&2
echo "  A plaintext value here is published to GitHub the moment it is pushed, and" >&2
echo "  a pushed credential is compromised whether or not the commit is removed." >&2
echo "  Fix each one as its BLOCK above says. Never run dotenvx on a file before" >&2
echo "  \`tools/bambu/bin/bambu setup check-env <file>\` passes on it." >&2
exit 1
