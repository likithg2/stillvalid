# Codex evidence pack

Understand and Plan are recorded in AGENTS.md in the first commit. Build is recorded in the subsequent individual commits. Run git log --reverse --oneline to trace them.

Codex (GPT-6) used the shell, patch tools and Git. One model was used throughout. Reasoning effort settings were not recorded. No independent human review or field trial is claimed.

## Test
Five Node checks cover authority, cancellation, ordering, conflicting notices and calendar escaping. smoke.js exercises a browser cancellation.

## Review
A forwarded change could undermine a stale official schedule. The resolver keeps the official record visible but refuses export until resolved.

## Document and Ship
README.md covers use and limits. The tagged archive runs directly in a browser.

## Automate
GitHub Actions runs the rule suite and a headless Chrome scenario.
