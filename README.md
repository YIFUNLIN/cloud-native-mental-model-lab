# Cloud Native Mental Model Lab

An interactive, bilingual learning platform for understanding Kubernetes, DevOps, networking, and cloud-native system behavior.

The project runs entirely in the browser. It does not require an account, backend, database, AI API, or Kubernetes cluster. Learning progress is stored in the current browser with `localStorage`.

## Local development

```bash
npm install
npm run dev
```

Open <http://localhost:3000>.

## Quality checks

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm run build:static
```

## GitHub Pages

The repository includes an automatic GitHub Pages workflow. See [GITHUB_PAGES_DEPLOY.md](./GITHUB_PAGES_DEPLOY.md) for the exact setup steps.

## Documentation

- [Local and mobile setup](./LOCAL_SETUP.md)
- [CKA and production DevOps readiness roadmap](./READINESS_ROADMAP.md)
