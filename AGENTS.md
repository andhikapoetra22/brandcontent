<!-- antislop:start -->
## antislop
For UI, copy, people, mobile layout, code comments, or a pixel clone from a reference, read these installed skill files directly (use these paths even if a same-named global skill exists):
- Core filter, always on: `antislop`: `.agents/skills/antislop/SKILL.md`
- UI / visual: `antislop-ui`: `.agents/skills/antislop-ui/SKILL.md`
- Copy & text: `antislop-copywriting`: `.agents/skills/antislop-copywriting/SKILL.md`
- People: `antislop-human`: `.agents/skills/antislop-human/SKILL.md`
- Mobile / responsive: `antislop-layoutmobile`: `.agents/skills/antislop-layoutmobile/SKILL.md`
- Code comments: `antislop-code`: `.agents/skills/antislop-code/SKILL.md`
- Pixel clone or measured design spec: `antislop-pixel`: `.agents/skills/antislop-pixel/SKILL.md`
Before starting, follow the core's "Two Usage Modes" section in strict order: explicit session instruction first, then global preference, then ask. A session instruction always wins. For a resolved mode, say `antislop active: <mode> (session override).` or `antislop active: <mode> (global preference).` once before presenting findings or making edits, using the actual mode and source. Acknowledging the user's request without naming the source does not replace this notice.
Only an explicit choice of antislop during or after selects a session mode. A request to review, audit, or avoid file edits does not select a mode; read the global preference in that case. Another skill's mode does not select antislop's mode.
If the mode is unresolved, ask during/after and end the response; wait for the answer before any UI review, planning, or concept. For read-only tasks, put the active-mode notice only at the start of the final answer, never in progress messages. For editing tasks, announce before the first edit and omit it from the final answer.
To update antislop later: `npx antislop-ai --update`, or run `npx antislop-ai` and pick Overwrite them.
<!-- antislop:end -->

<!-- founder-skill:start -->
## founder-skill
Eleven business-validation skills from `Jakeschincariol/founder-skill` are installed in `.agents/skills/`:
- `founder-board`: `.agents/skills/founder-board/SKILL.md`
- `founder-competitors`: `.agents/skills/founder-competitors/SKILL.md`
- `founder-consumer`: `.agents/skills/founder-consumer/SKILL.md`
- `founder-pricing`: `.agents/skills/founder-pricing/SKILL.md`
- `founder-offer`: `.agents/skills/founder-offer/SKILL.md`
- `founder-cfo`: `.agents/skills/founder-cfo/SKILL.md`
- `founder-marketing`: `.agents/skills/founder-marketing/SKILL.md`
- `founder-brand`: `.agents/skills/founder-brand/SKILL.md`
- `founder-ops`: `.agents/skills/founder-ops/SKILL.md`
- `founder-launch`: `.agents/skills/founder-launch/SKILL.md`
- `founder-plan`: `.agents/skills/founder-plan/SKILL.md`
<!-- founder-skill:end -->

<!-- karpathy-guidelines:start -->
## karpathy-guidelines
Behavioral coding guidelines from `multica-ai/andrej-karpathy-skills` are installed at:
- Skill: `.agents/skills/karpathy-guidelines/SKILL.md`
- Project rule: `.agents/rules/karpathy-guidelines.md`
<!-- karpathy-guidelines:end -->

<!-- bahasa-skills:start -->
## bahasa-skills (Bahasa Indonesia Copywriting & UX)
Indonesian language and copywriting skills from `alvinindra/bahasa-skills` are installed in `.agents/skills/bahasa-skills/`:
- Core entry: `.agents/skills/bahasa-skills/SKILL.md`
- Sub-skills: `bahasa-inti`, `bahasa-marketing`, `bahasa-peneliti`, `bahasa-seo`, `bahasa-website` (under `.agents/skills/bahasa-skills/skills/`)
Use whenever writing or reviewing Indonesian UI copy, marketing copy, or website headlines.
<!-- bahasa-skills:end -->

<!-- ux-writing-skill:start -->
## ux-writing-skill (English UX Writing)
English UX writing skill from `content-designer/ux-writing-skill` is installed at:
- Core entry: `.agents/skills/ux-writing-skill/SKILL.md`
- References & templates: `.agents/skills/ux-writing-skill/references/`, `.agents/skills/ux-writing-skill/templates/`
Use whenever writing or reviewing English UI microcopy, headings, buttons, empty states, and errors.
<!-- ux-writing-skill:end -->

<!-- copy-style-rules:start -->
## BrandRail UI Title & Heading Rules
- Never place a trailing full stop (`.`) at the end of any title or heading.
- Always use sentence case for titles, headings, labels, and buttons (proper nouns like BrandRail, Brand DNA, Indonesian, English keep their standard capitalization).
<!-- copy-style-rules:end -->
