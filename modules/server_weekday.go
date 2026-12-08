package modules

import (
	"time"

	"github.com/aunefyren/wrapperr/models"
)

// busiestWeekday returns the weekday (0 is Monday) with the most watch time
// among the plays from `from` to `to` (Unix seconds), read in the given
// location, and that time in seconds. Music is left out, like the rest of the
// server card. It returns 0, 0 when nothing was watched.
func busiestWeekday(days []models.WrapperrDay, from, to int64, location *time.Location) (weekday, seconds int) {
	totals := make([]int, 7)
	for _, day := range days {
		for _, entry := range day.Data {
			if int64(entry.Date) < from || int64(entry.Date) > to {
				continue
			}
			if entry.MediaType != "movie" && entry.MediaType != "episode" {
				continue
			}
			totals[mondayFirst(time.Unix(int64(entry.Date), 0).In(location).Weekday())] += entry.Duration
		}
	}
	for index, total := range totals {
		if total > seconds {
			weekday, seconds = index, total
		}
	}
	return weekday, seconds
}
