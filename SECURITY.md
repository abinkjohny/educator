# Security Policy

## Supported Versions

educator is currently pre-1.0 and under active development. Security fixes are applied to the active integration branch and released to `staging`.

| Version / Branch | Supported |
|---|---|
| `development` (active) | Yes |
| `staging` (stable) | Yes |

## Reporting a Vulnerability

**Please do not report security vulnerabilities through public GitHub issues or pull requests.**

To report a potential vulnerability:

1. Check whether **GitHub Private Vulnerability Reporting** is enabled on the repository's **Security** tab (`https://github.com/abinkjohny/educator/security/advisories`). If enabled, submit a private advisory there.
2. If Private Vulnerability Reporting is not yet enabled on the repository, open no public issue containing exploit details; instead reach out directly to the repository maintainer (`@abinkjohny` on GitHub) to arrange a private disclosure channel.

Include as much of the following as practical:

- Affected route, module, workflow, or dependency
- Steps to reproduce or minimal proof of concept
- Potential impact
- Suggested remediation (if known)

## Repository Security Controls

- GitHub **secret scanning** and **push protection** are enabled.
- Dependency vulnerability auditing runs in CI via `bun audit --audit-level=high`.
- Future virtual Linux terminal and Python template features must never execute arbitrary host OS commands, `eval`, or untrusted user-submitted code.

## Disclosure & Response Process

As a single-maintainer open-source project, response times are best-effort rather than SLA-bound:

1. Acknowledge the report privately once received.
2. Confirm scope, reproduce safely, and assess severity.
3. Prepare and verify a fix on a branch, avoiding public exploit details until a fix is ready.
4. Release the fix to `development` and `staging` and credit the reporter if they wish to be acknowledged.
