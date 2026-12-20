package app.familymedlog.preview;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.content.Intent;
import android.widget.RemoteViews;

public class QuickWidget extends AppWidgetProvider {
    @Override public void onUpdate(Context c, AppWidgetManager manager, int[] ids) {
        int[] controls={R.id.add,R.id.voice,R.id.history};
        for(int id:ids){
            RemoteViews views=new RemoteViews(c.getPackageName(),R.layout.widget);
            for(int i=0;i<3;i++){
                Intent intent=new Intent(c,MainActivity.class).putExtra("screen",i);
                views.setOnClickPendingIntent(controls[i],PendingIntent.getActivity(c,i,intent,PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT));
            }
            manager.updateAppWidget(id,views);
        }
    }
}
