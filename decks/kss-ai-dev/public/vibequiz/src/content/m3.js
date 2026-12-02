// Module 3 — context management
export default {
  id: 'context',
  title: 'Context management',
  estMin: 5,
  nodes: [
    {
      id: 'ctx-what',
      type: 'info',
      title: 'The context window is working memory',
      body: [
        'Everything the model sees — system prompt, conversation, tool results, files — is one sequence called the **context**. It has a hard token limit, and attention degrades with length: key facts get lost in the middle of a long context.',
        'So context is a budget you spend deliberately, not a dumping ground.',
      ],
    },
    {
      id: 'ctx-strategies',
      type: 'info',
      title: 'Strategies that keep context useful',
      bullets: [
        'Keep the **system prompt** small and stable — it is paid on every call.',
        'Put durable project knowledge in **memory files** (`AGENTS.md`, `CLAUDE.md`) loaded as context, not hardcoded in code.',
        '**Retrieve instead of stuff**: pull files on demand rather than preloading the repo.',
        '**Compact** old turns: when context nears the limit, summarize older messages into a short note and keep recent turns verbatim.',
        '**Shrink tool outputs** (module 2) and write long scratch work to disk instead of keeping it in context.',
      ],
    },
    {
      id: 'ctx-viz',
      type: 'viz',
      viz: 'context-bar',
      title: 'Watch the context fill up',
      body: [
        'The bar below is an 8,000-token context window. Step through what happens as items enter it — and what happens when a raw log tries to squeeze in.',
      ],
      data: {
        capacity: 8000,
        items: [
          { label: 'system prompt', cost: 800, step: 0 },
          { label: 'AGENTS.md', cost: 700, step: 0 },
          { label: 'conversation', cost: 1200, step: 1 },
          { label: 'error trace', cost: 250, step: 2 },
          { label: 'current diff', cost: 400, step: 2 },
          { label: 'full CI log', cost: 5800, step: 3, bad: true },
          { label: 'CI summary instead', cost: 600, step: 4, good: true },
        ],
      },
      steps: [
        'The always-present basics: system prompt and project memory. 1,500 tokens, always paid.',
        'Add the conversation so far — the request and the plan. 2,700 total.',
        'Add the sharpest signals: the error trace and the current diff. 3,350 total. Still healthy.',
        'Now a 5,800-line CI log lands in context. 9,150 > 8,000 — it overflows, and the model\'s attention scatters (lost in the middle).',
        'The fix: keep a 600-token summary of the log instead. 3,950 total, room to work. Summaries and pointers beat raw output.',
      ],
    },
    {
      id: 'ctx-budget',
      type: 'budget',
      intro: 'A debugging session is heating up. Your context budget is 8,000 tokens. Choose what stays in context — everything you select is paid for on every subsequent model call.',
      budget: 8000,
      essential: ['sys', 'agentsmd', 'convo', 'err', 'diff'],
      items: [
        { id: 'sys', label: 'System prompt', cost: 800, blurb: 'Identity, rules, output format. Always present.' },
        { id: 'agentsmd', label: 'AGENTS.md project memory', cost: 700, blurb: 'Repo conventions, build commands, gotchas.' },
        { id: 'convo', label: 'Conversation so far', cost: 1200, blurb: 'The user\'s request and your plan.' },
        { id: 'err', label: 'Latest error stack trace', cost: 250, blurb: 'The actual failure you are debugging.' },
        { id: 'diff', label: 'Current diff (tool result)', cost: 400, blurb: 'Your last change, as a unified diff.' },
        { id: 'ci-full', label: 'Full CI log (5,800 lines)', cost: 5800, blurb: 'Everything CI printed, including 4,000 lines of passing tests.', bad: true },
        { id: 'ci-summary', label: 'Summarized CI log: failures only', cost: 600, blurb: 'Extracted failing jobs, error lines, links to full log.', good: true },
        { id: 'test-verbose', label: 'Verbose test output', cost: 3100, blurb: 'Every assertion of every test, pass or fail.', bad: true },
        { id: 'files', label: 'Repo file listing', cost: 2600, blurb: 'Full recursive file tree.', good: true },
        { id: 'stale', label: 'Notes from yesterday\'s session', cost: 900, blurb: 'Unrelated scratch notes.', bad: true },
      ],
      explain: 'Essentials (system prompt, memory file, conversation, error, diff) cost 3,350. The winning move is adding the summarized CI log and the file listing — about 6,550 total — while leaving out raw logs and stale notes. Summaries and pointers beat raw output almost every time.',
    },
    {
      id: 'ctx-compact',
      type: 'info',
      title: 'Compaction in practice',
      body: [
        'When a session approaches the context limit, **compaction** summarizes the older part of the conversation into a compact note ("decided to use Postgres; auth via OAuth; tests failing on seed data") and continues with recent turns verbatim.',
        'The agent keeps working; the context stays lean. Most modern harnesses do this automatically — knowing it exists tells you why an agent can work for hours without "forgetting".',
      ],
    },
  ],
};
