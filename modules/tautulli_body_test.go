package modules

import (
	"bytes"
	"testing"
)

func TestReadTautulliBodyCapsSize(t *testing.T) {
	small, err := readTautulliBody(bytes.NewReader([]byte(`{"ok":true}`)))
	if err != nil || string(small) != `{"ok":true}` {
		t.Fatalf("small body: got %q, %v", small, err)
	}

	atLimit := bytes.Repeat([]byte("a"), maxTautulliResponseBytes)
	if _, err := readTautulliBody(bytes.NewReader(atLimit)); err != nil {
		t.Fatalf("body at the limit must be accepted: %v", err)
	}

	over := bytes.Repeat([]byte("a"), maxTautulliResponseBytes+1)
	if _, err := readTautulliBody(bytes.NewReader(over)); err == nil {
		t.Fatal("body over the limit must be refused")
	}
}
