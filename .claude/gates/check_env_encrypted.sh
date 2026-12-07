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

# pubkey_name <file> — the public key's name dotenvx writes in a new <file>, as dotenvx
# 2.30.0 works it out (src/lib/conventions/keynames.js, environment.js,
# helpers/canonicalEnvFilename.js): the name lowercased, a `.txt` after `.env…` dropped;
# `.env` gives DOTENV_PUBLIC_KEY; otherwise the parts after `.env.` (the first two, joined
# by `_`; `.env1` reads as `development1`), uppercased. Mirrored by pubkeyName in
# tools/bambu/src/config.ts.
pubkey_name() {
  fname=$(basename "$1" | tr 'A-Z' 'a-z')
  case "$fname" in .env*.txt) fname=${fname%.txt} ;; esac
  if [ "$fname" = .env ]; then echo DOTENV_PUBLIC_KEY; return; fi
  penv=$(printf '%s\n' "$fname" | awk -F. '{ if (NF <= 2) { sub(/\.env/, "development"); print } else if (NF == 3) print $3; else print $3 "_" $4 }')
  echo "DOTENV_PUBLIC_KEY_$(printf '%s' "$penv" | tr 'a-z' 'A-Z')"
}

# fix_hint <file> <line> <key> — what to do about a refused line. Never "run dotenvx on
# this file", nor on anything first: dotenvx set, encrypt, get and run all re-read every
# value in it and run a $(command) hidden in any of them. Remove the line by hand, in an
# editor, and only then set the value again. Mirrored by fixHint in tools/bambu/src/config.ts.
fix_hint() {
  echo "Fix: open $1 in an editor, delete line $2, then set $3 again (\`dotenvx set $3 <value> -f $1\`)."
}

# A bare carriage return, U+2028 or U+2029 is a line break to dotenvx (JavaScript) but not
# to `read`, so a line that looks whole here would hide a second, unchecked line. Refused
# anywhere in a file, as tools/bambu/src/config.ts refuses them.
CR=$(printf '\r')
LS=$(printf '\342\200\250')
PS=$(printf '\342\200\251')

scan() {
  mode="$1"; files="$2"
  candidates=$(printf '%s\n' "$files" | grep -E "$ENV_PATTERN" | grep -vE "$EXEMPT" || true)

  work=$(mktemp) || return 2
  violations=0

  for f in $candidates; do
    # The private key. Never committed, under any name — this is the one file
    # whose leak makes every encrypted value in the repo readable.
    case "$f" in
      *.keys|*.keys.*)
        violations=$((violations + 1))
        echo "  BLOCK $f — this is the dotenvx PRIVATE KEY. It must never be committed." >&2
        continue
        ;;
    esac

    # In --staged mode read the staged blob, not the worktree file: they differ
    # exactly when someone edits after `git add`, which is the case worth catching.
    if [ "$mode" = "--staged" ]; then
      git show ":$f" >"$work" 2>/dev/null || {
        violations=$((violations + 1))
        echo "  BLOCK $f — cannot read the staged blob." >&2
        continue
      }
    else
      [ -f "$f" ] || continue
      cat "$f" >"$work"
    fi

    # "$CR." finds a CR inside a line; the last byte catches one ending a file that has
    # no newline after it.
    if LC_ALL=C grep -q "$CR." "$work" || LC_ALL=C grep -q "$LS" "$work" || LC_ALL=C grep -q "$PS" "$work" \
       || [ "$(tail -c 1 "$work")" = "$CR" ]; then
      violations=$((violations + 1))
      echo "  BLOCK $f — holds a bare carriage return, U+2028 or U+2029, which dotenvx reads as a line break. Remove it, and look at who added it." >&2
      continue
    fi

    line_no=0
    # Redirected, not piped: a `while` on the right of a pipe runs in a subshell
    # and its count of what it found dies with it.
    while IFS= read -r line || [ -n "$line" ]; do
      line_no=$((line_no + 1))
      line=${line%"$CR"}                  # a CRLF line ends in CR here; bambu splits on \r?\n
      # Leading spaces and tabs dropped, as bambu trims them: a blank or whitespace-only
      # line and an indented comment read the same in both.
      trimmed=${line#"${line%%[! $TAB]*}"}
      case "$trimmed" in
        ''|'#/'*) continue ;;             # blank, or dotenvx's own `#/…` banner
        '#'*)
          # A commented-out KEY=value is where a plaintext secret hides in plain
          # sight: dotenvx leaves comments untouched when it encrypts. Only a
          # comment that un-comments to KEY=<plaintext> is blocked; prose
          # comments and commented ciphertext/empty values pass.
          # Spaces around `=` allowed (`# KEY = value`), as an uncommented line allows them.
          ckey=$(printf '%s' "$line" | sed -n 's/^[[:space:]]*#[[:space:]]*\(export[[:space:]]\{1,\}\)\{0,1\}\([A-Za-z_][A-Za-z0-9_]*\)[[:space:]]*=.*$/\2/p')
          [ -z "$ckey" ] && continue
          case "$ckey" in DOTENV_PUBLIC_KEY*) continue ;; esac
          cval=$(printf '%s' "$line" | sed 's/^[[:space:]]*#[[:space:]]*//; s/^[^=]*=//; s/^[[:space:]]*//; s/[[:space:]]*$//; s/^["'\'']//; s/["'\'']$//')
          case "$cval" in
            encrypted:*|'') continue ;;
            *) violations=$((violations + 1))
               echo "  BLOCK $f:$line_no — commented-out \`$ckey\` carries a PLAINTEXT value. dotenvx does not encrypt comments; delete the line." >&2 ;;
          esac
          continue
          ;;
      esac

      key=$(printf '%s' "$line" | sed -n 's/^[[:space:]]*\(export[[:space:]]\{1,\}\)\{0,1\}\([A-Za-z_][A-Za-z0-9_]*\)[[:space:]]*=.*$/\2/p')

      # A line this reader cannot classify is an error, not a skip. A checker
      # that silently ignores what it does not understand waves through the
      # one file it existed to stop.
      if [ -z "$key" ]; then
        violations=$((violations + 1))
        echo "  BLOCK $f:$line_no — not a comment and not KEY=value; cannot verify it is encrypted." >&2
        continue
      fi

      case "$key" in
        DOTENV_PUBLIC_KEY*)
          # The public half; publishing it is the point. But only the exact line dotenvx
          # writes: any other value under this name is read by dotenvx too.
          if [ "$key" = "$(pubkey_name "$f")" ] && printf '%s\n' "$line" | grep -Eq "$PUB_RE"; then
            continue
          fi
          violations=$((violations + 1))
          echo "  BLOCK $f:$line_no — \`$key\` is not the public key dotenvx writes here ($(pubkey_name "$f"), 02 or 03 and 64 lowercase hex)." >&2
          continue
          ;;
      esac

      printf '%s\n' "$line" | grep -Eq "$CIPHER_RE" && continue   # ciphertext, or empty
      value=$(printf '%s' "$line" | sed 's/^[^=]*=[[:space:]]*//; s/^["'\'']//')
      violations=$((violations + 1))
      case "$value" in
        'encrypted:'|'encrypted:"'*|"encrypted:'"*|'encrypted:'[[:space:]]*) echo "  BLOCK $f:$line_no — \`$key\` is \`encrypted:\` with no ciphertext after it, which dotenvx never writes. $(fix_hint "$f" "$line_no" "$key")" >&2 ;;
        encrypted:*) echo "  BLOCK $f:$line_no — \`$key\` is not plain dotenvx ciphertext: something other than base64 or a \` # comment\` follows \`encrypted:\`. Look at who added line $line_no. $(fix_hint "$f" "$line_no" "$key")" >&2 ;;
        *) echo "  BLOCK $f:$line_no — \`$key\` is PLAINTEXT. $(fix_hint "$f" "$line_no" "$key")" >&2 ;;
      esac
    done <"$work"
  done

  rm -f "$work"
  [ "$violations" -eq 0 ]
}

# Every by-design failure must fire and every legitimate shape must pass. A
# gate that has only ever seen green is untested; the load-bearing case is the
# first one, a plaintext value under a filename that says otherwise.
self_test() {
  tmp=$(mktemp -d) || exit 2
  failures=0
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
  run_case "a commented-out plaintext value"          .env      '# TOKEN=abc123
'  1
  run_case "a commented-out value with spaces round =" .env     '# TOKEN = abc123
'  1
  run_case "the same, exported and quoted"            .env      '#   export TOKEN = "abc123"
'  1
  run_case "commented ciphertext with spaces round =" .env      '# OLD = encrypted:BBy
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

case "$MODE" in
  --self-test) self_test; exit $? ;;
  --staged) files=$(git diff --cached --name-only --diff-filter=ACM) ;;
  tracked)  files=$(git ls-files) ;;
  --file)   files="${2:-}"; [ -n "$files" ] || { echo "usage: $0 --file <path>" >&2; exit 2; } ;;
  *) echo "usage: $0 [--staged | --file <path> | --self-test]" >&2; exit 2 ;;
esac

if scan "$MODE" "$files"; then
  echo "check_env_encrypted: OK (every checked env value is encrypted)."
  exit 0
fi
echo "" >&2
echo "check_env_encrypted: refusing." >&2
echo "  This repo's .env is committed ENCRYPTED (dotenvx; .env.keys stays ignored)." >&2
echo "  A plaintext value here is published to GitHub the moment it is pushed, and" >&2
echo "  a pushed credential is compromised whether or not the commit is removed." >&2
echo "  Fix each line as its BLOCK says: open the file in an editor, delete that line," >&2
echo "  then set the value again. Never run dotenvx on the file before the line is gone." >&2
exit 1
