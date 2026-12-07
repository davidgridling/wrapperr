package models

import "testing"

func TestNormalizeWrappedStyle(t *testing.T) {
	cases := map[string]string{
		"":         WrappedStyleClassic, // config from before the setting
		"classic":  WrappedStyleClassic,
		"colorful": WrappedStyleColorful,
		"Colorful": WrappedStyleClassic, // only the exact names count
		"<script>": WrappedStyleClassic,
		"../evil":  WrappedStyleClassic,
	}
	for input, want := range cases {
		if got := NormalizeWrappedStyle(input); got != want {
			t.Errorf("NormalizeWrappedStyle(%q) = %q, want %q", input, got, want)
		}
	}
}
