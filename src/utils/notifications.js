import * as Notifications from 'expo-notifications';

// Setup notification handler so they show up even when the app is in the foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function requestNotificationPermissionsAsync() {
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  
  return finalStatus === 'granted';
}

export async function scheduleDailyReminders(timesArray) {
  // Always clear previous schedules first to avoid duplication
  await Notifications.cancelAllScheduledNotificationsAsync();

  for (const timeStr of timesArray) {
    // timeStr format expected: "hh:mm AM/PM" (e.g., "08:00 AM", "12:30 PM")
    const [time, modifier] = timeStr.split(' ');
    const [hours, minutes] = time.split(':');
    
    let hoursInt = parseInt(hours, 10);
    const minutesInt = parseInt(minutes, 10);

    // Convert to 24-hour format integer
    if (hoursInt === 12) {
      hoursInt = modifier === 'AM' ? 0 : 12;
    } else if (modifier === 'PM') {
      hoursInt += 12;
    }

    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Words Catcher",
        body: "Time to catch some words! 📖",
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: hoursInt,
        minute: minutesInt,
      },
    });
  }
}

export async function cancelAllReminders() {
  await Notifications.cancelAllScheduledNotificationsAsync();
}
