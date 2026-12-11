'use strict';

module.exports = async ({ github, context, core }) => {
  const { owner, repo } = context.repo;
  const fullName = `${owner}/${repo}`;
  const run = context.payload.workflow_run;
  const resolved = process.env.RESOLVED_PR;
  const requested = context.eventName === 'workflow_dispatch' ? process.env.REQUESTED_PR : null;
  const matches = pr => pr.state === 'closed' &&
    pr.base.ref === 'main' && pr.base.repo.full_name === fullName &&
    pr.head.repo?.full_name === fullName;
  let candidates;

  if (resolved || requested) {
    const number = resolved || requested;
    if (!/^[1-9][0-9]*$/.test(number) || !Number.isSafeInteger(Number(number))) {
      throw new Error('Invalid pull request number');
    }
    const { data: pr } = await github.rest.pulls.get({ owner, repo, pull_number: Number(number) });
    candidates = [pr].filter(matches);
  } else {
    if (!run || run.path !== '.github/workflows/preview-closed.yml' ||
        run.event !== 'pull_request' || run.conclusion !== 'success' ||
        run.repository?.full_name !== fullName || run.head_repository?.full_name !== fullName) {
      throw new Error('Unexpected cleanup signal');
    }
    const linked = run.pull_requests || [];
    const pulls = linked.length
      ? await Promise.all(linked.map(async ({ number }) =>
        (await github.rest.pulls.get({ owner, repo, pull_number: number })).data))
      : await github.paginate(github.rest.repos.listPullRequestsAssociatedWithCommit, {
        owner, repo, commit_sha: run.head_sha, per_page: 100,
      });
    candidates = pulls.filter(pr => matches(pr) &&
      (pr.head.sha === run.head_sha || (pr.merged_at && pr.merge_commit_sha === run.head_sha)));
  }

  if (candidates.length !== 1) {
    const message = 'No unique closed pull request in this repository targets main';
    if (resolved) { core.notice(message); return; }
    throw new Error(message);
  }
  core.setOutput('number', String(candidates[0].number));
};
