package com.omeganotes.alarms;

import android.Manifest;
import android.app.Activity;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Bundle;
import android.widget.Toast;
import org.json.JSONArray;
import org.json.JSONException;

/** Takes the list from OmegaNotes, saves it, and gets out of the way. */
public class SetActivity extends Activity {
    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        Uri u = getIntent().getData();
        String d = u == null ? null : u.getQueryParameter("d");
        try {
            if (d == null) throw new JSONException("no list");
            Alarms.sync(this, new JSONArray(d));
        } catch (JSONException e) {
            Toast.makeText(this, "That alarm could not be set.", Toast.LENGTH_LONG).show();
            finish();
            return;
        }
        if (checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED) finish();
        else if (b == null) requestPermissions(new String[] {Manifest.permission.POST_NOTIFICATIONS}, 1);
    }

    @Override public void onRequestPermissionsResult(int code, String[] names, int[] results) {
        if (results.length > 0 && results[0] != PackageManager.PERMISSION_GRANTED) Toast.makeText(this, "Alarms can't ring until you allow notifications for the OmegaNotes helper.", Toast.LENGTH_LONG).show();
        finish();
    }
}
