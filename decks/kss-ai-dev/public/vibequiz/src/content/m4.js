// Module 4 — skills and progressive disclosure
export default {
  id: 'skills',
  title: 'Skills & progressive disclosure',
  estMin: 4,
  nodes: [
    {
      id: 'skills-what',
      type: 'info',
      title: 'A skill is expertise, loaded on demand',
      body: [
        'A **skill** is a packaged bundle of expertise — instructions, scripts, reference docs — that an agent loads only when the task matches. A skill is usually just a directory with a `SKILL.md`: frontmatter (name, description) plus the full instructions and resources.',
        'Skills are how you scale an agent\'s knowledge without scaling its context bill.',
      ],
    },
    {
      id: 'skills-disclosure',
      type: 'info',
      title: 'Progressive disclosure',
      body: [
        'The base context stays tiny: a list of available skills with one-line descriptions. The full `SKILL.md` is loaded only when the agent decides the skill is relevant — the same idea as lazy-loading a code module.',
        'Why it matters: every token in context is paid on every call, and attention dilutes as context grows. Ten always-on runbooks are worse than ten skills loaded one at a time.',
      ],
    },
    {
      id: 'skills-choice',
      type: 'choice',
      prompt: 'Your team maintains a release workflow: changelog, version bump, tag, deploy. It is a 3-page runbook. Where does it belong?',
      options: [
        {
          label: 'Paste the whole runbook into the system prompt so it is always available.',
          good: false,
          feedback: 'That is paid in tokens and attention on every single task, even "fix this typo". Progressive disclosure exists to avoid exactly this.',
        },
        {
          label: 'Package it as a skill with a name and a one-line description; the agent loads the full runbook only when a release is requested.',
          good: true,
          feedback: 'Correct. The description ("use when cutting or deploying a release") lets the agent route to it; the details load only when relevant.',
        },
        {
          label: 'Tell the user to paste the runbook into the chat manually each time.',
          good: false,
          feedback: 'It works, but it pushes the work onto the human every time. A skill automates exactly that copy-paste.',
        },
        {
          label: 'Turn it into a tool with a "release" parameter.',
          good: false,
          feedback: 'Tools are actions the model executes; a runbook is knowledge the model reads. A release skill may call tools, but the procedure itself is a skill.',
        },
      ],
    },
  ],
};
