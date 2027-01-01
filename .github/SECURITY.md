# Security Policy

## Supported Versions

educator is in pre-release until v2.0.0. The security audit planned for that release ([#229](https://github.com/codestuary-labs/educator/issues/229)) hasn't been done yet. Security fixes go to `development` first, and reach `staging` with the next release.

| Branch | Supported |
|---|---|
| `development` (next release) | Yes |
| `staging` (latest release) | Yes |

## Reporting a Vulnerability

**Please do not report security vulnerabilities through public GitHub issues or pull requests.**

[Report it privately on GitHub](https://github.com/codestuary-labs/educator/security/advisories/new) instead. Only you and the maintainer can see the report. If the form doesn't work for you, contact the maintainer (`@abinkjohny` on GitHub) to arrange another private channel, without including any details of the vulnerability.

Include as much of the following as practical:

- Affected route, module, workflow, or dependency
- Steps to reproduce or minimal proof of concept
- Potential impact
- Suggested remediation (if known)

## Repository Security Controls

- GitHub **secret scanning** and **push protection** are enabled.
- Dependency vulnerability auditing runs in CI via `bun audit --audit-level=high`.
- The simulated Linux terminal and the Python templates must never run host OS commands, `eval`, or code submitted by users. See [Shell Security Boundary](../docs/developer-guide/shell-security.md).

## Disclosure & Response Process

As a single-maintainer open-source project, response times are best-effort rather than SLA-bound:

1. Acknowledge the report privately once received.
2. Confirm scope, reproduce safely, and assess severity.
3. Prepare and verify a fix on a branch, avoiding public exploit details until a fix is ready.
4. Release the fix to `development` and `staging` and credit the reporter if they wish to be acknowledged.
