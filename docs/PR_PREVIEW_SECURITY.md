# PR preview security

PR builds run with a read-only token, no Cloudflare secrets, and no persisted checkout credentials. A default-branch workflow validates the source run, repository, open PR, current head SHA, and named artifact before deploying static files on a fresh runner. Artifact code, npm settings, and Wrangler configuration are never executed by the deployment job. The selective MT wrapper, where required, comes from the immutable trusted workflow revision.

Chromium tests run against the locally built HTML in the read-only build job. After deployment, a separate read-only job checks the public preview URL over HTTP. A separate trusted job reports their result on the PR commit. Preview configuration changes take effect after merge into the default branch. Cleanup uses the trusted base workflow and never checks out PR content. Cloudflare secrets must remain scoped to the least privileges required; repository writers can change workflows, so this separation does not replace branch protection or review.

No Codex Security scan or paid scanning workflow is introduced.

A same-repository PR closure starts **Signal PR preview cleanup**, which has no credentials and does not check out source. **Cleanup PR preview** runs from the default branch and confirms the linked PR is closed and targets `main` before deleting its worker preview. If the close signal was missed or could not resolve a unique PR, run **Cleanup PR preview** from `main` with the closed PR number.
