package com.omeganotes.alarms;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.os.Bundle;
import android.widget.LinearLayout;
import org.json.JSONObject;

/** The full screen alarm, also over the lock screen. */
public class RingActivity extends Activity {
    @Override protected void onCreate(Bundle b) { super.onCreate(b); draw(); }
    @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); setIntent(i); draw(); }

    private void draw() {
        String id = getIntent().getData().getSchemeSpecificPart();
        JSONObject r = Alarms.get(this, id);
        if (r == null || r.optBoolean("done")) { finish(); return; }
        LinearLayout l = Ui.page(this);
        Ui.text(l, r.optString("text"), 34, Color.WHITE);
        Ui.text(l, r.optString("sub"), 20, 0xFFA5ABB3);
        Ui.button(l, "Done", true, () -> { Alarms.done(this, id); finish(); });
        for (int m : new int[] {10, 30, 60}) Ui.button(l, m == 60 ? "Snooze 1 hour" : "Snooze " + m + " minutes", false, () -> { Alarms.snooze(this, id, m); finish(); });
        setContentView(l);
    }
}
