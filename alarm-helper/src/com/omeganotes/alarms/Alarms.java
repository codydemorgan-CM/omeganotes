package com.omeganotes.alarms;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.media.AudioAttributes;
import android.media.RingtoneManager;
import android.net.Uri;
import android.service.notification.StatusBarNotification;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Every alarm is one saved record: text, sub (the time shown), at (when OmegaNotes set it for),
 * next (when it rings next), rings (times it rang unanswered) and done (Done was tapped).
 */
final class Alarms {
    static final String FIRE = "fire", QUIET = "quiet", DONE = "done", SNOOZE = "snooze", MINUTES = "minutes";
    static final long MIN = 60_000L;
    private static final int MAX_RINGS = 3;
    private static final int FLAGS = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;

    private Alarms() {}

    // Kept where it can be read after a restart, before the phone is unlocked
    private static SharedPreferences prefs(Context c) {
        return c.createDeviceProtectedStorageContext().getSharedPreferences("alarms", Context.MODE_PRIVATE);
    }

    static JSONObject get(Context c, String id) {
        String s = prefs(c).getString(id, null);
        if (s == null) return null;
        try { return new JSONObject(s); } catch (JSONException e) { return null; }
    }

    private static void put(Context c, String id, JSONObject r) { prefs(c).edit().putString(id, r.toString()).commit(); }

    static List<String> ids(Context c) { return new ArrayList<>(prefs(c).getAll().keySet()); }

    private static void set(JSONObject r, String key, Object value) {
        try { r.put(key, value); } catch (JSONException e) { throw new IllegalStateException(e); }
    }

    static boolean waiting(JSONObject r) { return r != null && !r.optBoolean("done") && r.optLong("next") > 0; }

    /** Makes the saved alarms match the list from OmegaNotes. Snoozed ones keep their snooze. */
    static void sync(Context c, JSONArray list) throws JSONException {
        long now = System.currentTimeMillis();
        Set<String> keep = new HashSet<>();
        for (int i = 0; i < list.length(); i++) {
            JSONObject in = list.getJSONObject(i);
            String id = in.getString("id");
            long at = in.getLong("at");
            keep.add(id);
            JSONObject r = get(c, id);
            if (r == null || r.optLong("at") != at) {
                if (r != null) cancel(c, id);
                r = new JSONObject();
                set(r, "at", at);
                set(r, "next", at > now ? at : 0);
            }
            set(r, "text", in.getString("text"));
            set(r, "sub", in.optString("sub"));
            put(c, id, r);
            if (waiting(r) && r.optLong("next") > now) schedule(c, id, r.optLong("next"));
        }
        for (String id : ids(c)) if (!keep.contains(id)) { cancel(c, id); prefs(c).edit().remove(id).commit(); }
    }

    static void test(Context c) {
        JSONObject r = new JSONObject();
        long at = System.currentTimeMillis() + 15_000;
        set(r, "at", at); set(r, "next", at); set(r, "text", "Test alarm"); set(r, "sub", "Tap Done or Snooze");
        put(c, "test", r);
        schedule(c, "test", at);
    }

    private static PendingIntent broadcast(Context c, String action, String id, int minutes) {
        Intent i = new Intent(c, AlarmReceiver.class).setAction(action).setData(Uri.fromParts("alarm", id, String.valueOf(minutes))).putExtra(MINUTES, minutes);
        return PendingIntent.getBroadcast(c, 0, i, FLAGS);
    }

    private static PendingIntent activity(Context c, Class<?> to, String id) {
        Intent i = new Intent(c, to).setData(Uri.fromParts("alarm", id, null)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        return PendingIntent.getActivity(c, 0, i, FLAGS);
    }

    /** setAlarmClock rings on time even while the phone sleeps to save battery. */
    static void schedule(Context c, String id, long when) {
        PendingIntent show = PendingIntent.getActivity(c, 0, new Intent(c, MainActivity.class), FLAGS);
        c.getSystemService(AlarmManager.class).setAlarmClock(new AlarmManager.AlarmClockInfo(when, show), broadcast(c, FIRE, id, 0));
    }

    private static void cancel(Context c, String id) {
        AlarmManager am = c.getSystemService(AlarmManager.class);
        am.cancel(broadcast(c, FIRE, id, 0));
        am.cancel(broadcast(c, QUIET, id, 0));
        c.getSystemService(NotificationManager.class).cancel(id, 1);
    }

    static void ring(Context c, String id) {
        JSONObject r = get(c, id);
        if (!waiting(r)) return;
        set(r, "rings", r.optInt("rings") + 1);
        put(c, id, r);
        show(c, id, r, true);
        c.getSystemService(AlarmManager.class).setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, System.currentTimeMillis() + MIN, broadcast(c, QUIET, id, 0));
    }

    /** After a minute with no answer the sound stops, the question stays, and it rings again later. */
    static void quiet(Context c, String id) {
        JSONObject r = get(c, id);
        if (!waiting(r)) return;
        show(c, id, r, false);
        if (r.optInt("rings") >= MAX_RINGS) { set(r, "next", 0); put(c, id, r); return; }
        long next = System.currentTimeMillis() + 10 * MIN;
        set(r, "next", next);
        put(c, id, r);
        schedule(c, id, next);
    }

    static void snooze(Context c, String id, int minutes) {
        JSONObject r = get(c, id);
        if (r == null || r.optBoolean("done")) return;
        cancel(c, id);
        long next = System.currentTimeMillis() + minutes * MIN;
        set(r, "next", next);
        set(r, "rings", 0);
        put(c, id, r);
        schedule(c, id, next);
    }

    static void done(Context c, String id) {
        JSONObject r = get(c, id);
        cancel(c, id);
        if (r == null) return;
        set(r, "done", true);
        put(c, id, r);
    }

    /**
     * What to tell OmegaNotes as it opens, as id.time pairs. Each Done is passed along on three openings,
     * in case one is cut short; OmegaNotes ignores repeats. The record goes once OmegaNotes sends a list without it.
     */
    static String takeDone(Context c) {
        StringBuilder b = new StringBuilder();
        for (String id : ids(c)) {
            JSONObject r = get(c, id);
            if (r == null || !r.optBoolean("done") || id.equals("test") || r.optInt("told") >= 3) continue;
            b.append(b.length() > 0 ? "," : "").append(id).append('.').append(r.optLong("at"));
            set(r, "told", r.optInt("told") + 1);
            put(c, id, r);
        }
        return b.toString();
    }

    /** After a restart, a clock change or a look at the settings. Anything missed rings right away. */
    static void restoreAll(Context c) {
        long now = System.currentTimeMillis(), late = now + 3000;
        Set<String> ringing = new HashSet<>();
        for (StatusBarNotification n : c.getSystemService(NotificationManager.class).getActiveNotifications()) ringing.add(n.getTag());
        for (String id : ids(c)) {
            JSONObject r = get(c, id);
            if (!waiting(r) || (ringing.contains(id) && r.optLong("next") <= now)) continue;
            long next = r.optLong("next");
            if (next <= now) { next = late; late += 3000; }
            schedule(c, id, next);
        }
    }

    private static void channels(NotificationManager nm) {
        NotificationChannel loud = new NotificationChannel("ring", "Alarms", NotificationManager.IMPORTANCE_HIGH);
        loud.setSound(RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM), new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
        loud.enableVibration(true);
        loud.setVibrationPattern(new long[] {0, 600, 400, 600, 1200});
        loud.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
        NotificationChannel still = new NotificationChannel("waiting", "Alarms waiting for an answer", NotificationManager.IMPORTANCE_LOW);
        still.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
        nm.createNotificationChannel(loud);
        nm.createNotificationChannel(still);
    }

    private static void show(Context c, String id, JSONObject r, boolean loud) {
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        channels(nm);
        PendingIntent open = activity(c, RingActivity.class, id);
        Notification.Builder b = new Notification.Builder(c, loud ? "ring" : "waiting")
            .setSmallIcon(R.drawable.bell).setContentTitle(r.optString("text")).setContentText(r.optString("sub"))
            .setCategory(Notification.CATEGORY_ALARM).setVisibility(Notification.VISIBILITY_PUBLIC)
            .setOngoing(true).setContentIntent(open)
            // Swiping it away is a snooze, not an answer
            .setDeleteIntent(broadcast(c, SNOOZE, id, 10))
            .addAction(new Notification.Action.Builder(null, "Done", broadcast(c, DONE, id, 0)).build())
            .addAction(new Notification.Action.Builder(null, "Snooze 10 min", broadcast(c, SNOOZE, id, 10)).build())
            .addAction(new Notification.Action.Builder(null, "1 hour", broadcast(c, SNOOZE, id, 60)).build());
        if (loud) b.setFullScreenIntent(open, true);
        Notification n = b.build();
        if (loud) n.flags |= Notification.FLAG_INSISTENT;
        nm.cancel(id, 1);
        nm.notify(id, 1, n);
    }
}
