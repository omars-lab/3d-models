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

### After the first review (2026-12-06)

- **One line rule, two readers.** The commit check (`.claude/gates/check_env_encrypted.sh`) and
  bambu's reader (`tools/bambu/src/config.ts`) now accept the same lines: ciphertext with only
  base64 after `encrypted:` (an empty body too), an empty value, spaces around `=`, and a
  ` # comment` after the value. Both run the cases in `.claude/gates/env-line-cases.tsv`. Before
  this, the commit check passed `encrypted:QUJD$(cmd)`, because it looked only at the prefix.
- **The public key.** Only the name dotenvx writes for that file (`DOTENV_PUBLIC_KEY` in `.env`,
  `DOTENV_PUBLIC_KEY_PRODUCTION` in `.env.production`) is skipped, and only with a value of `02` or
  `03` and 64 lowercase hex. Any other `DOTENV_PUBLIC_KEY*` line is refused by both readers.
- **Only this repo's `.env`.** bambu reads the `.env` at the root of the repo it lives in, found
  from its own file, not by walking up from the folder it is run in. Run from inside another
  repo, it no longer reads (or fails on) that repo's `.env`.
- **Failures are loud.** A key that does not open the file, or a dotenvx error, is thrown with its
  cause instead of showing as "Not configured". With no key at all, bambu says so once on stderr
  (`ev=dotenv_no_key`) and reads nothing.
- **Line breaks.** A decrypted printer value holding a line break is refused.
- **`${NAME}`.** The copy bambu hands dotenvx is single-quoted, so a `${...}` in a value stays as
  written. No printer key refers to another.
- **Notes.** The memory notes and the comment in `tools/bambu/src/backends/mcp.ts` that taught
  `dotenvx get` or `dotenvx run` on a committed file now point to the checked readers.

Tests: 11 of the shared cases fail on the previous commit check, and 11 of the 33 config tests
fail on the previous `config.ts`.

### After the second review (2026-12-07)

- **Line separators.** A bare carriage return, U+2028 or U+2029 anywhere in a file is
  refused by the commit check and by bambu's reader. dotenvx (JavaScript) reads each as a
  line break, but `read` and a split on `\n` do not, so a comment line could hide a second
  line: `# a note<U+2028>A=plain` passed the previous commit check as a comment.
- **The public key's name** now follows dotenvx 2.30.0's own code (its `keynames`,
  `environment` and `canonicalEnvFilename` functions, in tools/bambu's installed copy):
  the file name lowercased, a `.txt` dropped, the first two parts after `.env.` joined by
  `_` (`.env.ci.local` gives `DOTENV_PUBLIC_KEY_CI_LOCAL`), `.env1` read as
  `development1`. Checked against dotenvx's function for every case in the test.
- **An empty `encrypted:` body** is refused with its own message, in both readers, rather
  than passing the commit check and then being blamed on the key.
- **An unreadable config is reported, not a crash.** `bambu setup doctor` shows it as the
  first failed check, with its cause; `setup discover` prints it and still lists the
  printers it heard. Writing that test found a second crash: the slicer lookup read the
  printer config too, so a bad `.env` stopped slicing. It now says so on stderr
  (`ev=config_unreadable`) and looks for BambuStudio where it is installed.
- **Names and tests.** config.ts's root finder is now `bambuRepoRoot`, so it no longer
  shares a name with `paths.ts`'s `repoRoot`. Its test checks the default root exactly, and
  the loadConfig test clears the printer keys from the environment first. The shared cases
  file ends without a newline, and both readers still read its last line.

Tests: 6 of the 44 config and doctor tests fail on c48cd6a.

### After the third review (2026-12-07)

- **No refusal says "run dotenvx on this file".** `dotenvx set`, `encrypt`, `get` and `run`
  all re-read every value in the file and run a `$(command)` hidden in any of them. Every
  refusal, in bambu and in the commit check, now says: open the file, delete the line, then
  set the value again. (This round also sent the user to `bin/bambu setup doctor` between
  the two, as a "safe check"; the fourth review dropped that, below.)
- **The two readers agree on more shapes.** Both now treat only spaces and tabs as blank
  space, so a form feed is refused by both. Both refuse a carriage return at the very end
  of a file. Both accept a whitespace-only line, a CRLF blank line and an indented comment.
- **bambu's root is the known path.** It is three folders up from `tools/bambu/src`,
  whether or not a `.git` is there. It no longer walks up to the nearest `.git`, which in a
  copy without one would land on whatever repo holds it.
- **This repo's `.env` wins over another repo's `.mcp.json`.** bambu reads only this repo's
  `.mcp.json`, no longer one found above the caller's folder.
- **Tests.**
  - The default root is now tested for real: a copy of `config.ts` placed in a made-up repo,
    with made-up keys, run from inside another repo whose `.mcp.json` and `.env` would
    otherwise answer, with an empty environment.
  - The doctor test stubs BambuStudio, ffmpeg and Bambu Connect.
  - The no-key test checks its stderr line. The warning is now given once per file.

Tests: 3 of the config and doctor tests, and 3 of the commit check's cases, fail on 1cc85ee.

### After the fourth review (2026-12-07)

- **The doctor is no longer called a safe check.** It reads the `.env` only when neither the
  environment nor `.mcp.json` holds the printer config, so it does not always read it. This
  round's advice was "open the file, delete the line, set the value again". The fifth review
  put a read-first step back between the last two, with its own command (below).
- **`$(` is refused in any key; a backtick or a line break only in the printer's keys.**
  dotenvx 2.30.0 runs `$(…)` and leaves a backtick as it is, quoted or not (checked with
  made-up values). So the any-key check covers exactly what dotenvx would run if the file
  were handed to it, and a key bambu does not use may hold a multi-line value or a
  backtick. The printer's own values keep the rule they had before the third review.
- **A malformed `.mcp.json` fails loud, naming the file**, in bambu's config reader and in
  the doctor, rather than a bare `SyntaxError` or being treated as absent.
- **The doctor checks the `.mcp.json` bambu reads**: this repo's own, at the known root,
  not one found by walking up from the caller's folder.
- **A commented-out secret written `# KEY = value`** (spaces around `=`) is now blocked by
  the commit check, as `# KEY=value` already was.

Tests: on 6e26e32, 5 of the config and doctor tests fail (the advice, the any-key
backtick and line break, the malformed `.mcp.json` in bambu and in the doctor, and the
doctor reading the caller's `.mcp.json`), and 2 of the commit check's cases do
(`# KEY = value`, plain and exported).

### After the fifth review (2026-12-07)

- **Read first, then `dotenvx set`.** Deleting the refused line is not enough: another
  encrypted line could still decrypt to `$(…)`, and `dotenvx set` would run it.
  - The advice is now: open the file and delete line N. Then check the rest with
    `tools/bambu/bin/bambu setup check-env <file>`. Only when it passes, set the value again.
  - The same wording is used in the commit check (`fix_hint`), in bambu (`fixHint`) and in
    the setup skill.
  - `setup check-env` (`checkEnvFile`) always reads the file. It decrypts every value
    through the single-quoted copy, and refuses a value holding `$(`, a value it cannot
    open, and a file with no private key.
- **Every refusal names a fix.** The wrong-public-key and line-break refusals now carry the
  same hint. Under `--staged`, the hint names the line in the staged copy (`git show :<file>`).
- **Comments are checked alike.** A comment starting `#/`, indented or not, is checked like
  any other commented setting, so `#/TOKEN=plaintext` is blocked; dotenvx's banner has no
  `KEY=` and passes. A commented line is judged by the same rule as an uncommented one,
  so `#KEY= # note` passes, as `KEY= # note` does.
- **No stack traces.** `setup mcp` and `setup printer-pin` print a config refusal as one
  line and exit 1.
- **`loadConfig` looks at the environment first.** It no longer works out the repo root
  before that, so settings from the environment work from a moved copy too.

Tests: on c58eac5, 7 of the config and setup tests fail: the advice and its order, the
line-break hint, `checkEnvFile`, the order in `loadConfig`, `setup mcp`,
`setup printer-pin` and the new `setup check-env`. 3 of the commit check's new cases
fail there too: `#/TOKEN=`, an indented `#/`, and `#KEY= # note`.

### After the review of 326f40b (2026-12-08)

- **The fix no longer has you type the secret on the command line.** Both refusals (bambu's
  and the commit check's) and the setup skill now say:
  `read -rs v && dotenvx set KEY "$v" -f .env; unset v`. The value is typed at a hidden
  prompt, so it stays out of shell history. dotenvx set takes no value on stdin (checked
  on 2.22.0), so the value is still in dotenvx's arguments while it runs.
- **"No ciphertext" means only an empty body.** Only `encrypted:`, `"encrypted:"` or
  `'encrypted:'`, then at most a ` # comment`, is called empty. A planted
  `"encrypted:"$(…)` is now called "not plain dotenvx ciphertext" by both readers.
- **bambu reads `.env.production` with `DOTENV_PRIVATE_KEY_PRODUCTION`**, the name dotenvx
  uses, from `.env.keys` or the environment (`privkeyName`).
- **The missing-key message says which case it is.** No `.env.keys` at all gets the
  `lpass show … > .env.keys` line. A `.env.keys` without this file's key gets "add the
  line" (or `>>`). A key that does not open the file gets "replace the line". Neither of
  the last two suggests `>` onto a file that exists, because that would wipe other keys.
- **A commented-out `DOTENV_PUBLIC_KEY*` line is checked, not skipped.** Its value must be a
  public key, so a plaintext secret cannot sit under that name.
- **Only a setting's name counts as a commented-out setting.** That means capitals, digits
  and `_`. Prose such as `# word = text` was wrongly refused and now passes.
  `# OLD=encrypted:BBy # was the token` passes, as it would uncommented. A different
  character straight after the `#` is not chased: only someone hiding a value on purpose
  writes one.
- `config.test.ts` removes every temp folder after each test. The doc comment for
  `fromDotenv` is back above `fromDotenv`.

Tests: on 326f40b, 5 config tests fail. So do 4 of the commit check's new cases: prose
with spaces round `=`, plaintext under a commented public-key name, the planted
`"encrypted:"$(…)` message, and the hidden-prompt wording.

### After the review of 195f70c (2026-12-08)

- **A commented-out lowercase key is checked again.** The last round passed `# word = text`
  as prose by checking only capital-letter names, but that also let `# token = abc123`
  through. Any name a setting could have counts again, as an uncommented line is read.
  Prose without ` = ` passes.
- **A commented `DOTENV_PUBLIC_KEY*` line is checked, not skipped** (since 195f70c, tested).
  A different character straight after the `#` (`#x KEY=`) is not chased: only someone
  hiding a value on purpose writes one.
- **The --staged hint names the line number only.** It used to give
  `git show :<file> | sed -n '<n>p'`, a command that prints the refused line, which may be
  a secret.
- **A key set twice is refused** by both readers: dotenvx keeps the later line, so a second
  line could quietly replace a reviewed one.
- **A null or non-object server in `.mcp.json` is named**, not a TypeError.
- **`bambu setup doctor` skips the printer-config and model checks**, saying so, when the
  config could not be read, instead of reporting the values as missing.
- The two stray-character hints match, line number included. Doc comments for
  `mcpJsonPath`, `fromMcpJson` and `runDoctor` sit above their own functions.

Tests: on 195f70c, the doctor and stray-character config tests fail, the new duplicate and
`.mcp.json` tests fail (4 in all), and so do 5 of the commit check's new cases.

### After the review of 8d7f3d1 (2026-12-08)

- **A broken `.mcp.json` is named by file and position only.** The error used to carry
  JSON.parse's own message, and that message quotes the text around the error, which can be
  a token. It now says only the line and column, and it no longer keeps the parse error as
  its `cause`. A test puts a made-up token next to three kinds of syntax error and checks the
  token never shows. Other places pass a parse error's message through: preset files
  (`preset-chain.ts`) and the plate checks list (`plate-checks.ts`). Both are committed files
  with no secrets, so they were left as they are.
- **The `--staged` self-test runs in its own scratch repo even under a hook.** It unsets
  `GIT_DIR`, `GIT_INDEX_FILE` and `GIT_WORK_TREE`, and stages with `git add -f`.
- **With `--staged`, the stray-character hint has the "when you staged it" note too.** A
  self-test checks it.
- **A test keeps the two hint wordings matched.** It renders the commit check's `fix_hint` and
  `fix_hint_char`, and checks they are word for word the same as bambu's `fixHint` and
  `fixHintChar`. They already matched; the test keeps them that way.

Tests: on 8d7f3d1, the `.mcp.json` token test and the staged stray-character check fail.

### Follow-ups after #1070 merged (2026-12-08)

- **[security] A file renamed to `.env` is checked.** The commit hook and the gate listed
  staged files with `--diff-filter=ACM`. A `git mv` of a plaintext file to `.env` is staged as
  a rename (R), so nothing read it, and the commit went through. Both now use `ACMR`. A
  self-test runs the hook itself in a scratch repo on exactly that rename. On master the hook
  exited 0 there.
- **`.mcp.json` env values must be strings.** A number or a `null` is refused, naming the
  server and the key, never the value.
- **Each BLOCK carries its own fix.** The closing text no longer says "delete that line" for
  everything: a private key file says to unstage it, a staged copy that cannot be read says
  to stage it again, and a line that is not KEY=value gets the usual line hint.
- **A plaintext value that reads `EMPTY_CIPHERTEXT` is called plaintext.** The gate used
  that word as a marker inside the value itself; it now uses a separate flag.
- **`bambu setup check-env` passes on a fresh machine with no `.env` yet**, and says so.
- **A config refusal is said once per run** when bambu looks for the slicer, not once per
  look.
- **The stray-character message is the same in both places**, apart from the reader's
  "Not reading it." The earlier test compared only the fix hints, which already matched. The
  words before them did not: the gate said "Look at who added it", bambu "Look at who added
  line N". A new test compares the whole message.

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
