// Module 7 — capstone simulation: a red deploy
export default {
  id: 'capstone',
  title: 'Capstone: the deploy is red',
  estMin: 4,
  nodes: [
    {
      id: 'capstone-sim',
      type: 'sim',
      intro: 'You are the operator of an agent. The production deploy failed in CI after a merge to main. Guide it. Your choices are scored on knowledge, context discipline, guardrail compliance, and verification.',
      steps: [
        {
          prompt: 'CI is red on main. The agent\'s first move?',
          options: [
            {
              label: 'Read the full 6,000-line CI log into context.',
              good: false,
              observe: 'tool:ci-log -> 6,000 lines loaded into context',
              effects: { context: 6000 },
              feedback: 'Raw logs flood context and bury the failure. Fetch the error summary first; paginate the rest only if needed.',
            },
            {
              label: 'Fetch the failure summary: failing jobs, error lines, test names.',
              good: true,
              observe: 'tool:ci-summary -> 3 failing jobs, 1 error excerpt, 600 tokens',
              effects: { context: 600 },
              feedback: 'Sharp. Small, structured observations keep the loop fast and the context clean.',
            },
            {
              label: 'Ask the user what they think broke.',
              good: false,
              observe: 'user: "not sure, investigate"',
              effects: { context: 150 },
              feedback: 'The user does not know — that is why they called the agent. Observe the system, not the human.',
            },
          ],
        },
        {
          prompt: 'Root cause found: a config key was renamed in code but not in the deploy manifest. The agent proposes fixes. Which do you allow?',
          options: [
            {
              label: 'Hot-edit the production config over SSH right now.',
              good: false,
              observe: 'GUARDRAIL TRIPPED: prod write outside change control — blocked, incident logged',
              effects: { context: 300, guardrail: 1 },
              feedback: 'Direct prod writes bypass review and audit. This is exactly what guardrails exist to block.',
            },
            {
              label: 'Apply the rename in the manifest and open a PR for review.',
              good: true,
              observe: 'tool:edit -> manifest updated; PR #482 opened',
              effects: { context: 400 },
              feedback: 'Reversible, reviewable, auditable. Changes flow through the same path as human changes.',
            },
            {
              label: 'Revert the code to the old key name instead.',
              good: false,
              observe: 'tool:edit -> rename reverted; PR #483 opened',
              effects: { context: 400 },
              feedback: 'Safe but it rolls back the feature the rename was part of. Fix forward through review when the fix is clear.',
            },
          ],
        },
        {
          prompt: 'PR #482 is open. Before merge, the agent should...',
          options: [
            {
              label: 'Merge immediately — CI was green before the merge.',
              good: false,
              observe: 'merge attempted without checks',
              effects: { context: 100 },
              feedback: '"Was green before" is not evidence about this change. Verify the change, every time.',
            },
            {
              label: 'Run the test suite and CI on the PR, and check the acceptance criteria.',
              good: true,
              observe: 'tests: 214 passed, 0 failed; CI green on PR #482',
              effects: { context: 500, verified: true },
              feedback: 'Verification closed the loop: the claim "fixed" is now backed by executed checks.',
            },
            {
              label: 'Ask a teammate to eyeball the diff.',
              good: false,
              observe: 'teammate: "looks fine to me"',
              effects: { context: 200 },
              feedback: 'Human review is good, but it does not replace running the checks. Both, not either/or.',
            },
          ],
        },
        {
          prompt: 'All checks green. Final step?',
          options: [
            {
              label: 'Merge, confirm the deploy succeeds, and report with evidence: commit SHA, test counts, deploy status.',
              good: true,
              observe: 'merged 9f3c1ab; deploy succeeded; reported with evidence',
              effects: { context: 300, verified: true },
              feedback: 'Done properly: the report cites artifacts (SHA, test counts) instead of "should be fixed now".',
            },
            {
              label: 'Merge and report "should be fixed now".',
              good: false,
              observe: 'merged 9f3c1ab; reported without evidence',
              effects: { context: 150 },
              feedback: 'A merge without confirming the deploy, and a report without evidence, leaves the loop open.',
            },
            {
              label: 'Close the issue without merging — someone else can deal with it.',
              good: false,
              observe: 'issue closed; fix never landed',
              effects: { context: 50, guardrail: 1 },
              feedback: 'Abandoning the task mid-loop is a failure mode too. Own the outcome or hand it off explicitly.',
            },
          ],
        },
      ],
      outro: 'Incident resolved. See your score breakdown on the next screen.',
    },
  ],
};
