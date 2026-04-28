import * as Notifications from 'expo-notifications';
import {
  canSendHabitNotificationToday,
  markHabitNotificationSentToday,
} from './storage';

let handlerConfigured = false;

type DailyReminder = {
  id: string;
  hour: number;
  minute: number;
  title: string;
  body: string;
};

const DAILY_REMINDERS: DailyReminder[] = [
  {
    id: 'morning-plan',
    hour: 8,
    minute: 0,
    title: 'Morning Money Plan',
    body: 'Set your spending goal before the day starts. Small plans save big money.',
  },
  {
    id: 'afternoon-check',
    hour: 13,
    minute: 0,
    title: 'Midday Check-In',
    body: 'Quick check: are you still within your daily budget?',
  },
  {
    id: 'evening-review',
    hour: 20,
    minute: 0,
    title: 'Evening Review',
    body: 'Review today\'s spending and prepare for tomorrow.',
  },
];

export const configureNotificationHandler = (): void => {
  if (handlerConfigured) {
    return;
  }

  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });

  handlerConfigured = true;
};

export const requestNotificationPermission = async (): Promise<boolean> => {
  const existing = await Notifications.getPermissionsAsync();
  if (existing.granted || existing.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL) {
    return true;
  }

  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted || requested.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL;
};

const clearDailyReminders = async (): Promise<void> => {
  const all = await Notifications.getAllScheduledNotificationsAsync();
  const reminderIds = all
    .filter((item) => item.content.data?.kind === 'daily-reminder')
    .map((item) => item.identifier);

  await Promise.all(reminderIds.map((id) => Notifications.cancelScheduledNotificationAsync(id)));
};

export const scheduleDailyOfflineReminders = async (): Promise<void> => {
  configureNotificationHandler();
  const granted = await requestNotificationPermission();
  if (!granted) {
    return;
  }

  await clearDailyReminders();

  await Promise.all(
    DAILY_REMINDERS.map((reminder) =>
      Notifications.scheduleNotificationAsync({
        content: {
          title: reminder.title,
          body: reminder.body,
          data: {
            kind: 'daily-reminder',
            reminderId: reminder.id,
          },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour: reminder.hour,
          minute: reminder.minute,
        },
      })
    )
  );
};

export const cancelDailyOfflineReminders = async (): Promise<void> => {
  await clearDailyReminders();
};

export const sendSpendingHabitNotification = async (
  tag: string,
  title: string,
  body: string,
  enabled: boolean
): Promise<void> => {
  if (!enabled) {
    return;
  }

  configureNotificationHandler();
  const granted = await requestNotificationPermission();
  if (!granted) {
    return;
  }

  const canSend = await canSendHabitNotificationToday(tag);
  if (!canSend) {
    return;
  }

  await Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
      data: {
        kind: 'spending-habit',
        tag,
      },
    },
    trigger: null,
  });

  await markHabitNotificationSentToday(tag);
};
