package com.omeganotes.alarms;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

public class AlarmReceiver extends BroadcastReceiver {
    @Override public void onReceive(Context c, Intent i) {
        String id = i.getData().getSchemeSpecificPart();
        switch (i.getAction()) {
            case Alarms.FIRE: Alarms.ring(c, id); break;
            case Alarms.QUIET: Alarms.quiet(c, id); break;
            case Alarms.DONE: Alarms.done(c, id); break;
            case Alarms.SNOOZE: Alarms.snooze(c, id, i.getIntExtra(Alarms.MINUTES, 10)); break;
        }
    }
}
