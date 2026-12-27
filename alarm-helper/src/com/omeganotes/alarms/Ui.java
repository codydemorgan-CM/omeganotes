package com.omeganotes.alarms;

import android.content.Context;
import android.content.res.ColorStateList;
import android.graphics.Color;
import android.view.Gravity;
import android.view.ViewGroup;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;

/** Plain views in OmegaNotes' black and blue. */
final class Ui {
    private Ui() {}

    static int dp(Context c, int n) { return Math.round(n * c.getResources().getDisplayMetrics().density); }

    static LinearLayout page(Context c) {
        LinearLayout l = new LinearLayout(c);
        l.setOrientation(LinearLayout.VERTICAL);
        l.setGravity(Gravity.CENTER_VERTICAL);
        l.setBackgroundColor(Color.BLACK);
        int p = dp(c, 24);
        l.setPadding(p, p, p, p);
        l.setOnApplyWindowInsetsListener((v, w) -> {
            android.graphics.Insets s = w.getInsets(android.view.WindowInsets.Type.systemBars());
            v.setPadding(p, p + s.top, p, p + s.bottom);
            return w;
        });
        return l;
    }

    static TextView text(LinearLayout to, String s, int size, int color) {
        TextView t = new TextView(to.getContext());
        t.setText(s); t.setTextSize(size); t.setTextColor(color);
        t.setPadding(0, dp(to.getContext(), 4), 0, dp(to.getContext(), 4));
        to.addView(t);
        return t;
    }

    static Button button(LinearLayout to, String s, boolean main, Runnable tap) {
        Context c = to.getContext();
        Button b = new Button(c);
        b.setText(s); b.setAllCaps(false); b.setTextSize(20);
        b.setTextColor(main ? Color.BLACK : Color.WHITE);
        b.setBackgroundTintList(ColorStateList.valueOf(main ? 0xFF1F8FFF : 0xFF272C34));
        b.setOnClickListener(v -> tap.run());
        LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dp(c, main ? 84 : 64));
        p.topMargin = dp(c, 10);
        to.addView(b, p);
        return b;
    }
}
