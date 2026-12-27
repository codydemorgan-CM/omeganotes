package com.omeganotes.alarms;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.net.Uri;
import android.os.Bundle;
import android.widget.Toast;

/** Opens the same OmegaNotes as always, with the to-dos that were marked Done from an alarm. */
public class OpenActivity extends Activity {
    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        SharedPreferences p = getSharedPreferences("setup", MODE_PRIVATE);
        if (!p.getBoolean("seen", false)) {
            p.edit().putBoolean("seen", true).apply();
            startActivity(new Intent(this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
            finish();
            return;
        }
        String done = Alarms.takeDone(this), url = "https://codydemorgan-cm.github.io/omeganotes/";
        Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(done.isEmpty() ? url : url + "?done=" + Uri.encode(done))).addCategory(Intent.CATEGORY_BROWSABLE).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        // The lists live in Chrome, so open the installed Chrome web app, or Chrome itself, and no other browser
        String to = "com.android.chrome", web = null;
        for (ResolveInfo r : getPackageManager().queryIntentActivities(i, PackageManager.MATCH_ALL)) if (r.activityInfo.packageName.startsWith("org.chromium.webapk")) web = r.activityInfo.packageName;
        Intent plain = web == null || !done.isEmpty() ? null : getPackageManager().getLaunchIntentForPackage(web);
        try { startActivity(plain != null ? plain : i.setPackage(web != null ? web : to)); }
        catch (ActivityNotFoundException e) { Toast.makeText(this, "OmegaNotes could not be found in Chrome.", Toast.LENGTH_LONG).show(); }
        finish();
    }
}
