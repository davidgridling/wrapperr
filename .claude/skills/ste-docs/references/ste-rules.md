# ASD-STE100 rules

Apply these rules to all prose. They do not apply to code blocks, commands, identifiers, file paths, UI labels, or quoted log and error text.

## Words

- **W1. Use only approved words**, with only their approved meaning and part of speech. One word has one meaning. If `docs/style/ste100-dictionary.*` exists, it is the authority. If not, use your best knowledge of the STE dictionary and prefer short, common words.
- **W2. Use technical names** for things in this software and its domain (for example: `API key`, `container`, `certificate`, `endpoint`, `log file`). Record each one in the glossary. Use the same name each time. Do not use synonyms.
- **W3. Use technical verbs** only from the category "computer processes and applications" or other STE technical verb categories (for example: *click*, *compile*, *download*, *upload*, *log in*, *deploy*, *encrypt*). Record each one in the glossary.
- **W4. Do not use the -ing form** of a verb, except as part of a technical name (for example `load balancing`).
- **W5. Do not use phrasal verbs** that are not in the dictionary (for example *set up*, *carry out*, *find out*). Use a single approved verb.
- **W6. Use the same word for the same thing.** Do not change words only to make the text more interesting.
- **W7. Do not use contractions, slang, idioms, or abbreviations that are not in the glossary.** Write "for example", not "e.g.". Do not use "etc.", "and/or", or "via".

### Common replacements

| Do not write | Write |
|---|---|
| utilize, leverage | use |
| commence, initiate, launch (a task) | start |
| terminate, abort | stop |
| ensure, verify, check (verb) | make sure, examine |
| attempt | try |
| assist | help |
| obtain, retrieve | get |
| perform, execute (a task) | do |
| indicate, display | show |
| approximately | about |
| prior to | before |
| subsequent to, following | after |
| in order to | to |
| sufficient | enough |
| require | be necessary |
| in the event that | if |
| set up | install, configure, prepare |
| find out | find, identify |

## Noun clusters

- **N1. Do not use more than three words in a noun cluster.** "Certificate renewal job status" is too long. Write "the status of the certificate renewal job".
- **N2.** If a technical name has more than three words, explain it once. Then use a shorter name that you record in the glossary.

## Verbs

- **V1. Use only these verb forms:** infinitive, imperative, simple present, simple past, simple future, and the past participle as an adjective or in the passive.
- **V2. Use the active voice.** In procedures, always use the active voice. In descriptive text, use the passive only when the agent is unknown or not important.
- **V3. Use the imperative for instructions.** Write "Restart the service.", not "The service should be restarted."
- **V4. Do not use helping verbs to make complex verb structures** (for example "would have been").

## Sentences

- **S1. Procedural sentences: maximum 20 words.**
- **S2. Descriptive sentences: maximum 25 words.**
- **S3. Write only one topic in each sentence.**
- **S4. Use articles** ("the", "a", "an") and demonstratives ("this", "these") before nouns when possible.
- **S5. Use a vertical list** for complex text or for more than two items.
- **S6. Use connecting words** ("then", "if", "but", "because") to show the logic between sentences.
- **S7. Put a condition before the instruction.** Write "If the login fails, examine the log file.", not "Examine the log file if the login fails."

## Procedures

- **P1. Write one instruction in each sentence.** Write two instructions in one sentence only if the user does the two actions at the same time.
- **P2. Put each step in a numbered list.**
- **P3. Write warnings and cautions before the step that they apply to.** Do not put them after the step.
- **P4. Use notes only to give information.** Do not put instructions in a note.

## Descriptive writing

- **D1. Put the most important information first.** Start each section with one sentence that tells its purpose.
- **D2. Paragraphs: maximum six sentences.** Each paragraph has one topic.

## Safety and security instructions

Use only these block types:

```markdown
> **WARNING:** <Simple, clear command>. <Reason: the risk of data loss, a service outage or a security exposure>.

> **CAUTION:** <Simple, clear command>. <Reason: the risk of damage to equipment, data or configuration>.

> **NOTE:** <Information only. No instructions.>
```

Start each warning and caution with a command. Then give the risk in a second short sentence. Use WARNING for data loss, a service outage, or a security exposure. Use CAUTION for problems that the user can repair.

## Example

Not STE:

> Before commencing the installation, users should ensure that the configuration file has been properly set up, as failing to do so may result in the service not starting correctly.

STE:

> **CAUTION:** Make sure that the configuration file is correct before you start the installation. An incorrect file can stop the service.
>
> 1. Open the file `config/app.yaml`.
> 2. Set `database.host` to the name of your database server.
> 3. Save the file.
