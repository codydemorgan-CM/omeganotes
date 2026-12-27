package com.omeganotes.alarms;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.NotificationManager;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.PowerManager;
import android.provider.Settings;
import android.text.format.DateUtils;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.Toast;
import org.json.JSONObject;

/** What is set, and anything the phone still needs to allow. Alarms are made in OmegaNotes. */
public class MainActivity extends Activity {
    @Override protected void onResume() { super.onResume(); Alarms.restoreAll(this); draw(); }
    @Override public void onRequestPermissionsResult(int code, String[] names, int[] results) { draw(); }

    // This app only rings alarms, which is what the battery exemption is for
    @SuppressLint("BatteryLife")
    private void draw() {
        LinearLayout l = Ui.page(this);
        Ui.text(l, "Alarm settings", 28, Color.WHITE);
        Ui.text(l, "Set alarms on your to-dos in OmegaNotes. This helper makes them ring.", 17, 0xFFA5ABB3);
        NotificationManager nm = getSystemService(NotificationManager.class);
        Uri me = Uri.parse("package:" + getPackageName());
        boolean ok = true;
        if (!nm.areNotificationsEnabled()) {
            ok = false;
            Ui.button(l, "Allow notifications", true, () -> {
                if (shouldShowRequestPermissionRationale(Manifest.permission.POST_NOTIFICATIONS)) startActivity(new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName()));
                else requestPermissions(new String[] {Manifest.permission.POST_NOTIFICATIONS}, 1);
            });
        }
        if (Build.VERSION.SDK_INT >= 34 && !nm.canUseFullScreenIntent()) { ok = false; Ui.button(l, "Allow full screen alarms", true, () -> startActivity(new Intent(Settings.ACTION_MANAGE_APP_USE_FULL_SCREEN_INTENT, me))); }
        if (!getSystemService(PowerManager.class).isIgnoringBatteryOptimizations(getPackageName())) { ok = false; Ui.button(l, "Keep alarms on during battery saving", true, () -> startActivity(new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, me))); }
        if (ok) Ui.text(l, "Everything is allowed. You're set.", 17, 0xFF1F8FFF);
        Ui.button(l, "Open OmegaNotes", ok, () -> { startActivity(new Intent(this, OpenActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); finish(); });
        Ui.button(l, "Test alarm in 15 seconds", false, this::test);
        Ui.text(l, "Coming up", 17, 0xFFA5ABB3);
        int n = 0;
        for (String id : Alarms.ids(this)) {
            JSONObject r = Alarms.get(this, id);
            if (!Alarms.waiting(r)) continue;
            n++;
            Ui.text(l, r.optString("text") + "\n" + DateUtils.formatDateTime(this, r.optLong("next"), DateUtils.FORMAT_SHOW_TIME | DateUtils.FORMAT_SHOW_DATE | DateUtils.FORMAT_ABBREV_ALL), 18, Color.WHITE);
        }
        if (n == 0) Ui.text(l, "No alarms set", 18, Color.WHITE);
        ScrollView s = new ScrollView(this);
        s.setFillViewport(true);
        s.addView(l);
        setContentView(s);
    }

    private void test() {
        Alarms.test(this);
        Toast.makeText(this, "Lock your phone and wait.", Toast.LENGTH_LONG).show();
        draw();
    }
}
