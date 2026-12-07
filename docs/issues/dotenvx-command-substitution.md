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
  (tested on 2.22.0 and 2.38.2). Run the bambu config read before a `dotenvx set` on
  this `.env`, and stop if it refuses.

The single-quote rule is dotenvx behavior, not a promise. Re-run the tests above
before moving the 2.30.0 pin.
