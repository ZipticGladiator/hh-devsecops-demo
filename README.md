# HH Notes: a DevSecOps demo

A small Node.js API with **six deliberate security flaws**, and a GitHub Actions pipeline that catches each one. Built for the Hacking Hub Sunday Session on DevSecOps.

> ⚠️ This app is vulnerable on purpose. Never deploy it anywhere public. The API key in `src/config.js` is fake.

## The flaws and who catches them

| Flaw | Where | Check | Tool |
|---|---|---|---|
| Hard-coded API key | `src/config.js` | Secrets scanning | Gitleaks |
| Command injection | `GET /api/ping?host=` | SAST | Semgrep (custom rule in `.semgrep/`) |
| Reflected XSS | `GET /hello?name=` | SAST | Semgrep |
| Vulnerable lodash 4.17.15 | `package.json` | SCA | npm audit |
| End-of-life, root base image | `Dockerfile` | Container scan | Grype |
| Missing security headers | every response | DAST | OWASP ZAP baseline |

Plus an **SBOM** (CycloneDX, made by Syft) saved on every run.

## Follow along

1. Fork this repo to your own GitHub account (keep it **public** so code scanning results show in the Security tab for free).
2. Go to **Actions** and enable workflows on your fork.
3. Copy one job at a time from `solutions/devsecops.yml` into `.github/workflows/devsecops.yml`, push, and watch it fail.
4. Fix the flaw (the fixed files are in `solutions/`), push again, and watch it pass.

Run it locally (Node 22+):

```bash
npm install
npm test
npm start          # http://localhost:3000
```

## Make it your own

- Pin every action to a full commit SHA, and copy `solutions/dependabot.yml` to `.github/dependabot.yml` so Dependabot keeps pins and packages up to date.
- Turn on branch protection and make the security jobs required checks.
- Add a check we didn't: CodeQL, IaC scanning, or a signed container image.
- Write up what you built, with before and after screenshots, and share it.
