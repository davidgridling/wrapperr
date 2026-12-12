---
name: ste-docs
description: Write or update technical and user documentation for this software in ASD-STE100 Simplified Technical English. Use for READMEs, API references, install/operation procedures, troubleshooting, release notes, doc comments, or when a code change makes docs outdated.
---

# STE documentation

Write documentation for this software in **ASD-STE100 Simplified Technical English (STE)**. Two audiences read it:

- **Technical readers**: developers, operators, administrators, auditors.
- **End users**: people who use the software and do not read the code.

Accuracy comes first, STE compliance second, style third. Never invent behaviour. If the code does not show how something works, write `TODO: confirm with maintainer – <question>` and list it in the final report.

## Reference files

Read these files when the step needs them. Do not load all of them at the start.

| File | Read it when |
|---|---|
| `references/ste-rules.md` | Before you write prose. This is the STE rule set and word list. |
| `references/templates.md` | Before you create a new document. It has templates for each document type. |
| `references/glossary-template.md` | If `docs/glossary.md` does not exist yet. |
| `references/self-check.md` | After you write, before you report. |

If the project has the official STE dictionary at `docs/style/ste100-dictionary.*`, it is the authority for approved words. It has priority over the word list in `references/ste-rules.md`.

## Workflow

1. **Find the scope.** Find out which components, features or audiences the request covers. If a code change started the request, document only what the change affects. If the scope is unclear, document the whole repository at overview level first.
2. **Research the code.** Find entry points, public APIs, CLI commands, config files, environment variables, Dockerfiles, CI pipelines, database migrations and existing docs. Read the files you will document. Do not write from file names alone. You can run read-only commands such as `--help` or `git log`. Do not install, build, deploy or delete.
3. **Read the glossary.** Open `docs/glossary.md`. If it does not exist, create it from `references/glossary-template.md`. Use only the technical names it lists. Add new technical names and technical verbs before you use them.
4. **Plan.** Choose the documents from "Documentation set" that the request needs. Update existing files. Do not make duplicates.
5. **Write.** Follow `references/ste-rules.md` for all prose. Use `references/templates.md` for structure. Code, commands, file paths, UI labels and log messages stay exactly as they are in the software.
6. **Do the self-check.** Use `references/self-check.md` on each file that you changed. Correct all violations.
7. **Report.** Give a short summary: files you created or changed, open TODO items, new glossary terms, and secrets that you found (see "Security rules").

Write documentation only in `docs/`, `README.md`, `CHANGELOG.md` and doc comments, unless the user gives a different location. Do not change source code as part of a documentation task.

## Documentation set

Create only the documents that the request needs.

```
docs/
├── glossary.md                 # Technical names and technical verbs for this project
├── technical/
│   ├── architecture.md         # Components, data flow, dependencies, trust boundaries
│   ├── installation.md         # Prerequisites and installation procedure
│   ├── configuration.md        # All settings, env variables, defaults, valid values
│   ├── api-reference.md        # Endpoints or public functions, parameters, responses, errors
│   ├── operation.md            # Start, stop, backup, restore, upgrade, monitoring, logs
│   ├── security.md             # Authentication, authorization, secrets handling, hardening
│   └── troubleshooting.md      # Symptom → cause → corrective action
└── user/
    ├── getting-started.md      # First tasks for a new user
    ├── tasks/<task-name>.md    # One procedure for each user task
    └── faq.md
```

## Security rules

- Never copy real secrets, passwords, tokens, keys, connection strings, internal IP addresses or internal hostnames into docs. Use placeholders such as `<API_KEY>` or `<db-host>`.
- If you find a secret in the code, do not document it. Tell the user in the report.
- For each security-relevant setting (authentication, encryption, TLS, logging, access control), give the default value, the recommended value and the risk of a change.
- Write procedures so that an auditor can follow them step by step. Each step must have a result that the reader can see.

## Markdown style

- Use one `#` heading for each file. Use `##` and `###` for sections. Do not go below `###`.
- Write headings for procedures as imperatives ("Configure the proxy"). Write headings for descriptive sections as noun phrases ("Proxy configuration").
- Put all commands, paths, identifiers and values in code formatting. Give each code block a language tag.
- Use relative links between documents.
- Use **bold** only for UI labels and for the words WARNING, CAUTION and NOTE.
