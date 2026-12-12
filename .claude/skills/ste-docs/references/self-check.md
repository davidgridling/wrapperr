# Self-check

Examine each changed file for these items before you report:

- [ ] Each procedural sentence has 20 words or fewer.
- [ ] Each descriptive sentence has 25 words or fewer.
- [ ] Each paragraph has six sentences or fewer.
- [ ] Each procedure step has one instruction, in the imperative.
- [ ] There are no -ing forms, except in technical names.
- [ ] There are no phrasal verbs, contractions, idioms, or "e.g." / "etc." / "and/or" / "via".
- [ ] No noun cluster has more than three words.
- [ ] All procedures use the active voice.
- [ ] Conditions come before instructions.
- [ ] Each warning and caution comes before its step and starts with a command.
- [ ] Notes contain no instructions.
- [ ] Each technical name and technical verb is in the glossary, and the text uses it consistently.
- [ ] Each statement agrees with the code. Each unknown item is marked TODO.
- [ ] There are no secrets, real internal hostnames or internal IP addresses.

## Sentence length

Count the words in long sentences. A script can help:

```bash
python3 - "$FILE" <<'EOF'
import re, sys
text = open(sys.argv[1], encoding="utf-8").read()
text = re.sub(r"```.*?```", "", text, flags=re.S)      # remove code blocks
text = re.sub(r"`[^`]*`", "X", text)                   # inline code = one word
for line in text.splitlines():
    line = re.sub(r"^\s*([#>|*-]+|\d+\.)\s*", "", line)
    for s in re.split(r"(?<=[.!?])\s+", line):
        n = len(s.split())
        if n > 20:
            print(f"{n:3d} words: {s[:90]}")
EOF
```

The script shows each sentence with more than 20 words. For descriptive text, the limit is 25 words. If a sentence is too long, divide it into two sentences or use a vertical list.
