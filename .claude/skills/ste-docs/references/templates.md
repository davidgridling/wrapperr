# Document templates

Use the template that agrees with the document type. Write all prose in the templates in STE.

## Descriptive text

Use it for architecture, concepts and reference. It tells the reader how something is or how it works.

```markdown
# <Noun phrase: "Architecture">

<One sentence: the purpose of this document.>

## <Component or concept>

<Paragraph of six sentences or fewer. The most important information comes first.>
```

## Procedure

Use it for installation, operation and user tasks. It tells the reader what to do.

```markdown
## <Imperative: "Install the agent">

**Prerequisites:**
- <Condition that must be true before you start>

**Procedure:**
1. <One instruction>.
2. <One instruction>.
   Result: <What the user sees after the step, if useful>.

**Result:** <The condition when the procedure is complete>.
```

Put WARNING and CAUTION blocks directly before the step that they apply to.

## Troubleshooting

```markdown
| Symptom | Possible cause | Corrective action |
|---|---|---|
| The service does not start. | The port is in use. | Stop the other process on port `8080`. Then start the service again. |
```

Write each corrective action as an instruction.

## API reference

For each endpoint or public function:

~~~markdown
### `<name>`

<One sentence: the purpose.>

**Parameters:**

| Name | Type | Required | Default | Description |
|---|---|---|---|---|

**Return value:** <Type and description.>

**Errors:**

| Code or exception | Cause |
|---|---|

**Example:**

```<language>
<Example from tests or real code when possible>
```
~~~

## Configuration reference

```markdown
| Setting | Environment variable | Default | Valid values | Description |
|---|---|---|---|---|
```

For each security-relevant setting, add a line under the table: recommended value, and the risk of a change.

## Release notes

```markdown
## <Version> – <YYYY-MM-DD>

### New
- <Feature, one sentence>

### Changed
- <Change, one sentence. If the user must do something, write the instruction.>

### Removed
- <Item>

### Corrected
- <Problem that is now corrected>
```
