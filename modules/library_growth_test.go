package modules

import "testing"

func TestParseRecentlyAdded(t *testing.T) {
	body := []byte(`{"response":{"result":"success","data":{"recently_added":[{"added_at":"1700000000"},{"added_at":1690000000},{"added_at":null}]}}}`)
	times, err := parseRecentlyAdded(body)
	if err != nil || len(times) != 3 || times[0] != 1700000000 || times[1] != 1690000000 || times[2] != 0 {
		t.Fatalf("times = %v, err = %v", times, err)
	}
	if _, err := parseRecentlyAdded([]byte(`{"response":{"result":"error"}}`)); err == nil {
		t.Fatal("an error reply was accepted")
	}
}
