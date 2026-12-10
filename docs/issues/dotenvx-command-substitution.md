---
date: 2026-12-06
---

# dotenvx runs a `$(command)` hidden in the committed `.env`

**Status:** fixed 2026-12-06. **Found:** agent-abbas#9, while testing dotenvx 2.38.2.

## What happens

dotenvx does command substitution: in a double-quoted or unquoted value, `$(cmd)`
is run and replaced by its output. It does this **after decrypting**, so a command
hidden inside an `encrypted:` value runs too. Single-quoted values are left alone.
dotenvx's own page on the file format says the same: "Command substitution is
applied for unquoted and double-quoted values" (dotenvx.com/docs/env-file, fetched
2026-12-06). No option turns it off, as far as the page and `--help` for `decrypt`,
`get` and `run` show.

This repo commits `.env` itself, encrypted. Anyone who can push can plant a
command in it: the public key needed to encrypt is in the file, so no private
key is needed. The commit gate (`.claude/gates/check_env_encrypted.sh`) reads only
the shape, so it passes an `encrypted:` value whatever it decrypts to, and any
`DOTENV_PUBLIC_KEY*` line, `DOTENV_PUBLIC_KEY_X="$(cmd)"` included.

## What was tested

Scratch folders, made-up keypairs, a `touch <scratch>/pwned` marker.

| dotenvx | `decrypt --stdout` | `get` | `run` | library `parse()` |
|---|---|---|---|---|
| 1.75.1 | no | **runs** | **runs** | **runs** |
| 2.22.0, 2.28.0, 2.30.0, 2.38.2 | **runs** | **runs** | **runs** | **runs** |

It runs for `KEY="…"` and `KEY=…`, never for `KEY='…'`. With every value rewritten
to single quotes, nothing ran on any version above, `parse()` and `run` included.

## Where this repo was exposed

`tools/bambu` (dotenvx 2.30.0) reads the printer settings with `dotenvx.parse()` on
the committed `.env` whenever neither the environment nor `.mcp.json` sets them
(`tools/bambu/src/config.ts`, `fromDotenv`). Every `bin/bambu` command that builds a printer
backend, and the make targets that run it, would have run a planted command.
`.gitignore` also told people to run `dotenvx run -- bin/bambu`, which runs it
on any version. The gate `check_env_encrypted.sh` does not decrypt, so it runs
nothing.

## The fix

`fromDotenv` hands `parse()` only `singleQuotedSource(…)` of the file: each line must
be `KEY=encrypted:<base64>`, an empty value, or `DOTENV_PUBLIC_KEY*=<hex>` (the
`# -fk <path>` note dotenvx itself adds after a quoted public key is allowed), and
every value is single-quoted. Any other line throws, naming the line, never the
value. A decrypted printer value holding `$(` or a backtick also throws. Both are
loud on purpose: the old loader returned nothing on a parse error, which reads as
"not configured".

`.gitignore` now says a bare `bin/bambu` reads `.env` itself, and never to
`dotenvx run` it.

Tests: three new cases in `tools/bambu/src/config.test.ts` (a planted value, a
planted public-key line, the `-fk` note). Against the old `config.ts` all three fail.

### What the readers and the commit check do now

The round-by-round history is in the commits and PRs (#1070, #1072). What holds now:

- **One line rule, two readers.** The commit check (`.claude/gates/check_env_encrypted.sh`) and
  bambu's reader (`tools/bambu/src/config.ts`) accept the same lines, held to the shared cases
  in `.claude/gates/env-line-cases.tsv`: ciphertext with only base64 after `encrypted:`, an
  empty value, spaces around `=`, a ` # comment` after the value, and only the public-key line
  dotenvx writes for that file. A key set twice and a bare carriage return, U+2028 or U+2029
  are refused by both. The commit check also refuses a commented-out setting holding
  plaintext (dotenvx does not encrypt comments); bambu skips comments, since dotenvx never
  reads them as values.
- **`$(` is refused in any key** (dotenvx would run it); a backtick or a line break only in the
  printer's own keys.
- **No refusal says "run dotenvx on this file".** `dotenvx set`, `encrypt`, `get` and `run` all
  re-read every value and would run a planted `$(…)`. The advice, word for word the same in
  both readers (a test renders the gate's and compares): delete the line, check the rest with
  `tools/bambu/bin/bambu setup check-env <file>`, then set the value at a hidden prompt
  (`read -rs v && dotenvx set KEY "$v" -f <file>; unset v`). Paths are printed in single
  quotes, the same way in both.
- **The commit check reads what git holds.** It lists staged paths with
  `-z --diff-filter=ACMRT` (renames and type changes included), works from the top folder
  whatever folder it is run in, and reads the staged or committed bytes. An env path holding a
  line break or another control character, and a symlinked `.env`, are refused by name. A
  private key is refused under a `.env` name, a `<name>.env.keys` name (not every name ending in `.keys`: `docs/api.keys` is no key file), or any name when a file holds a
  line in the shape dotenvx writes to `.env.keys`. One whose bytes were committed in HEAD's
  history (a detached HEAD included), on a branch, a remote branch or a tag, under any path, gets
  "rotate it" (every object those refs reach is searched, so a key that arrived only in a merge
  commit counts), and so does a new copy holding any key whose 64 hex digits appear in any
  change on those refs, under any path and any name (a second key added to a committed
  `.env.keys` keeps the first; the same key copied into `backup/old.keys` or into a note is
  out too). `git rev-list --objects` names each blob once, by its first path, so neither a
  path nor a blob settles it: the key's text is searched (`git log -m --text -S`, about 11 s
  over this repo's history, run only when a key is staged); when git can't read that history, or the clone is shallow, it says it can't
  tell and to rotate to be safe, never "unstage it"; a new key staged over an old one, one only
  ever stashed, or an empty file gets "unstage it". The commit hook sends a change to the check
  only when it adds a key-shaped line, not when it only removes one. A key line in a file that
  is not a key file (a `.env`, notes) is fixed by deleting that line, not by unstaging the file
  (and rotating first when it was committed). Path lists are read as bytes (`LC_ALL=C`, and
  `grep -a`): in a UTF-8 locale grep did not match a line holding a byte that is not valid
  UTF-8 (a Latin-1 é in a name), so a plaintext `.env` under such a folder was left out of the
  scan (checked with GNU grep 3.11 and macOS's grep), and macOS's `tr` failed on the name, so
  any commit staging one was refused for the wrong reason. The same holds for the line
  readers (sed, grep, awk) on file content: a plaintext value holding such a byte was refused
  as "not KEY=value" rather than named. A real `.env.keys` gets the key-file advice (unstage
  it, or rotate), and a `.env` holding a key line has its other lines read too, so a
  plaintext value beside the key is named in the same run. Only a whole key line, as dotenvx
  writes one, is skipped there: a value that merely holds a key-shaped piece is named. `make validate-env` also reads env files on
  disk that are changed and not staged, or new and not ignored (one whose path holds a control
  character is refused by name, never left unread), under a line saying they are
  the copies on disk (a tracked file's git copy is checked first). `--file` on a missing path
  refuses, and on a file that is not an env file, or on `.env.example` (a template it does not
  read), says so rather than "OK". In git's modes every printed command
  starts with `cd "$(git rev-parse --show-toplevel)" &&` and names paths from the top folder, so
  it works as printed from any subfolder. git's own exit status is checked
  wherever it lists files, so a git that fails refuses rather than reading as an empty list.
  Neither the check nor the commit hook pipes one command into another: sh has no `pipefail`,
  so in `a | b` a failed `a` hands `b` nothing and only `b`'s status is seen (the hook's
  `tr | grep` let a plaintext `.env` through when tr failed). Each helper reads a temp file or a
  here-doc and its own status is checked, and a helper that fails can only turn a pass into a
  refusal, never the reverse. `bambu setup check-env` with no file and no `.env` fails, saying
  nothing was checked; so does the repo's own `.env` named by path. Any other missing path, a
  `.env` in a mistyped folder included, is "not found. Fix: check the path".
- **It fails closed when a helper dies.** macOS's `/bin/dash` crashes a forked child now and
  then; a list or a name a crashed helper left empty is refused, never read as "nothing here"
  (omars-lab/3d-models#1073).
- **bambu fails loud.** A key that does not open the file, a malformed `.mcp.json` (named by
  position only, never its text) and a config refusal are each one line naming the cause,
  never "Not configured" or a stack trace.

## The rule

Never point dotenvx (`run`, `get`, `decrypt`, or the library) at the committed
`.env` as it is. Read it through `singleQuotedSource` first. Notes in
`.claude/memory/` that show `dotenvx run` or `dotenvx get` on this `.env` predate
this; don't follow them.

## Not covered here

- A planted value under a new key name (`PATH`, `NODE_OPTIONS`, `BASH_ENV`) passes the
  value check; this is a known limit. Only the printer keys are used here, so it
  matters less than in a repo that exports every key. Key names are plaintext in the
  committed file, so a review of the diff sees it; nothing here refuses it.
- `dotenvx set` re-reads every value in the file, so it runs a planted command too
  (tested on 2.22.0 and 2.38.2). Run `tools/bambu/bin/bambu setup check-env .env` before
  any `dotenvx set` on this `.env`, and stop if it refuses.

The single-quote rule is dotenvx behavior, not a promise. Re-run the tests above
before moving the 2.30.0 pin.
