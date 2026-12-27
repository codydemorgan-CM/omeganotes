# OmegaNotes alarm helper

A small Android app with no internet permission. OmegaNotes sends it the full list of to-do alarms through an `omeganotes-alarm://set` link, and it rings them while OmegaNotes is closed.

- Done and Snooze work from the alert. Done is saved here and passed to OmegaNotes as `?done=id.time` the next time it is opened from this app's icon.
- An unanswered alarm rings for a minute, then again every 10 minutes, three times in all.
- Alarms come back after a restart, even before the phone is unlocked.
- Hold the icon and choose Alarm settings to check permissions or ring a test alarm.

Build with `build.sh`. The signing key is not in this repository; updates must use the same key. Raise `versionCode` for each release.
