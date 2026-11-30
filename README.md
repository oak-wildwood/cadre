# Cadre

[![License: AGPL v3](https://img.shields.io/badge/License-AGPL%20v3-blue.svg)](LICENSE)

A self-hostable, local-first membership ledger for small organizations that cannot afford to
leak their member list: mutual aid groups, tenant unions, organizing committees, small
newsrooms.

It stores names, contact info, roles and notes. All of it is treated as sensitive, encrypted
before it reaches storage, and deleted on a schedule you choose. There is no Cadre company and
no hosted service: you run it yourself, and nobody else holds your data or the keys to read it.

> **Stage: alpha.** Try it, but don't trust it with a real roster yet. Phase 1, the
> browser-only core, is built and accepted. It hasn't had an outside security review, unlock time hasn't
> been measured on Firefox, Safari or a low-end phone (#53), and there is no server or sync.
> See [Limitations](#limitations) and the [roadmap](docs/roadmap.md).

## Who it's for

Groups whose member list gets people evicted, fired, deported or arrested if it leaks, and who
today keep it in a spreadsheet, a shared drive or someone's phone. Cadre is built for one or
two organizers keeping the list, not for members to log in to.

## What works today

Everything below runs in one browser profile on one computer. Nothing is sent anywhere.

- **A passphrase-locked ledger.** You pick a passphrase (15 characters or more). It is
  stretched with Argon2id, and nothing that could unlock the data is ever stored.
- **Field-level encryption.** Names, email, phone and notes are encrypted before they reach
  the database (PGlite, stored in the browser's IndexedDB). Open DevTools and you see
  ciphertext.
- **Exact-match search.** Look up a member by full name or email without storing either in
  the clear. Search matches whole values only, on purpose (see
  [0008](docs/decisions/0008-blind-index.md)).
- **Retention.** Give each member an expiry date, or set an organization default. Expired
  records are deleted for good when you unlock and every hour after
  ([docs/retention.md](docs/retention.md)).
- **Encrypted export and import.** Export to a single file protected by its own passphrase,
  and import it into another browser. This is also your backup
  ([docs/export-format.md](docs/export-format.md)).
- **Lock.** One button drops the keys and reloads the page, so decrypted members don't stay in
  the page's memory ([0011](docs/decisions/0011-reload-on-lock.md)).

## Try it

You need [Node.js](https://nodejs.org) 22 (pinned in [`.nvmrc`](.nvmrc)) and git.

```sh
git clone https://github.com/oak-wildwood/cadre.git
cd cadre
npm ci
npm run demo
```

This opens the ledger at `http://localhost:5173/app.html`. Choose a passphrase to create a
store, then press **Load demo roster** for sixteen sample people: dead historical radicals and
their adversaries, with fake contact details. The [demo walkthrough](docs/demo.md) takes you
through search, retention, Lock, export and import, and checking IndexedDB for ciphertext in
about ten minutes.

Use a throwaway browser profile with no extensions for the demo. The data stays in that
profile until you clear its site data.

The public site at <https://oak-wildwood.github.io/cadre/> is only a description page. There is
no hosted copy of the ledger; it only runs from your own checkout.

## Security in plain words

What Cadre protects against today, all in the browser:

- **A stolen laptop or a copied browser profile.** Without the passphrase, the thief gets
  ciphertext for every name, email, phone number and note.
- **A leaked export file.** It is encrypted with its own passphrase, stretched the same way.
- **Keeping data longer than you need it.** Expired members are deleted automatically.
- **Someone at your unlocked computer later.** Lock clears the keys and the decrypted list from
  the page.

What it does not protect against:

- **A weak or reused passphrase.** Argon2id makes guessing slow, not impossible.
- **Malware, or a browser extension that can read the page.** Password managers can see field
  values while the ledger is unlocked.
- **Being forced to unlock it.** Encryption doesn't help if someone makes you type the
  passphrase.
- **Copies made outside Cadre:** screenshots, spreadsheets, old exports.
- **Who talks to whom.** Metadata, contact-graph analysis and network anonymity are out of
  scope. Use Signal and Tor for those.

### Threat model (summary)

The full model, with assets, eight adversaries, residual risk and assumptions, is in
[docs/threat-model.md](docs/threat-model.md). The table below is the short version.
**Built** means merged and tested; **planned** means named in the roadmap but not written yet.

| Adversary | Capability | What Cadre does about it | Status |
|---|---|---|---|
| Opportunistic attacker | Stolen laptop, leaked backup, phished account | Passphrase-derived keys, field-level encryption, encrypted exports | Built (Phase 1) |
| Legal compulsion | Subpoena to the host or the org | Minimal retention and hard deletion; no host in Phase 1. Crypto-shredding per member, and a server that can't decrypt | Retention built; rest planned (Phase 2) |
| Compromised server | Full database read | Blind indexes only (built). Envelope encryption with keys held outside the database | Planned (Phase 2) |
| Device seizure | Physical access to a locked or unlocked device | Passphrase key independent of the OS lock screen, Lock. Panic wipe and optional duress mode | Lock built; wipe and duress planned (Phase 6) |
| Insider / careless member | Over-broad access | Row-level security, least-privilege roles, audit log on PII reads | Planned (Phase 2) |

## Limitations

- **Browser only, one operator.** Each browser profile holds its own store. There is no server,
  sync or multi-user access until Phase 2.
- **A forgotten passphrase means the data is gone.** This is intended: anyone who could recover
  it could be made to ([0007](docs/decisions/0007-key-derivation.md)). Keep an export.
- **Clearing the browser's site data deletes the store.** Again, keep an export.
- **You can't change the passphrase yet** (#65). Export, then import into a fresh store that
  uses the new one.
- **Search is exact-match only** on full name and email. There is no partial or fuzzy search,
  and there won't be for encrypted fields.
- **Deletion isn't per-member crypto-shredding yet.** Purged rows leave the database files, but
  one key covers the whole store, and the browser may keep traces until it compacts.
- **Not yet reviewed or measured.** No outside security review (Phase 6), and unlock time on
  Firefox, Safari and low-end phones is unmeasured (#53).
- **No self-hosting guide yet.** Running it today means the developer setup in
  [docs/dev.md](docs/dev.md).

## Roadmap

| Phase | Goal | State |
|---|---|---|
| 0 | Validate and threat-model | Threat model done; practitioner outreach ongoing |
| 1 | Local-first core in the browser | **Done** |
| 2 | Server data layer: Postgres, OpenBao, crypto-shred, RLS, audit log | Next |
| 3–5 | Helm and kind, CI/CD and supply chain, migration CLI | Planned |
| 6 | Hardening: panic wipe, duress mode, external review, self-hosting guide | Planned |

Details in [docs/roadmap.md](docs/roadmap.md).

## Principles

1. **Never write cryptographic primitives.** Compose libsodium, `age`, WebCrypto, `pgcrypto`
   or OpenBao transit only.
2. **Don't keep what you can't protect.** Retention and deletion are first-class features,
   not afterthoughts.
3. **Every architectural choice gets a written reason** — what it does and what threat it
   addresses — in [docs/decisions/](docs/decisions/).
4. **Free and open source, end to end.** No paid services are required to develop or run it.
   Cloud (EKS) templates are provided and validated, never applied by this project.
5. **Storage goes through one repository interface.** The same app runs against
   Postgres-in-the-browser and Postgres-on-a-server, so migrating between them is a
   re-encryption, not a rewrite.

## Stack

TypeScript · Vue · PGlite (browser) · Postgres (server) · OpenBao (keys and secrets) ·
Helm + kind (local cluster) · GitHub Actions · OpenTofu (AWS templates).

## Contributing

Work is tracked as GitHub issues grouped by milestone. Read [AGENTS.md](AGENTS.md) for the
rules that apply to every change, human- or agent-authored, [CONTRIBUTING.md](CONTRIBUTING.md)
for how to sign off commits, and [docs/dev.md](docs/dev.md) for commands and tests.

## License

[GNU AGPL-3.0](LICENSE) — see [docs/decisions/0002-license.md](docs/decisions/0002-license.md)
for why. Network-served modifications must publish their source (AGPL §13); this closes off a
hosted fork by an untrusted party quietly running a backdoored Cadre.
