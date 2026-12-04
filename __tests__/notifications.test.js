jest.mock('react-native', () => ({ Platform: { OS: 'ios' }, Linking: {} }));
jest.mock('expo-device', () => ({ modelName: 'Test phone' }));
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn().mockResolvedValue(null),
  setItem: jest.fn().mockResolvedValue(),
  multiSet: jest.fn().mockResolvedValue(),
}));
jest.mock('expo-notifications', () => ({
  SchedulableTriggerInputTypes: { DAILY: 'daily' },
  getPermissionsAsync: jest.fn().mockResolvedValue({ status: 'granted' }),
  requestPermissionsAsync: jest.fn().mockResolvedValue({ status: 'denied' }),
  scheduleNotificationAsync: jest.fn().mockResolvedValue('dailyReminderNotification'),
  setNotificationHandler: jest.fn(),
  addNotificationReceivedListener: jest.fn(() => ({ remove: jest.fn() })),
  addNotificationResponseReceivedListener: jest.fn(() => ({ remove: jest.fn() })),
}));

beforeEach(() => jest.resetModules());

test('denied permissions do not persist an enabled reminder', async () => {
  const notifications = require('expo-notifications');
  const storage = require('@react-native-async-storage/async-storage');
  const { saveLocalDailyReminderSettings } = require('../service/notificationService');
  notifications.getPermissionsAsync.mockResolvedValue({ status: 'denied' });
  await expect(saveLocalDailyReminderSettings('12:30', 'تذكير')).rejects.toThrow();
  expect(storage.multiSet).not.toHaveBeenCalled();
  expect(storage.setItem).not.toHaveBeenCalled();
});

test('failed native scheduling preserves saved settings', async () => {
  const notifications = require('expo-notifications');
  const storage = require('@react-native-async-storage/async-storage');
  const { saveLocalDailyReminderSettings } = require('../service/notificationService');
  notifications.scheduleNotificationAsync.mockRejectedValue(new Error('schedule failed'));
  await expect(saveLocalDailyReminderSettings('12:30', 'تذكير')).rejects.toThrow('schedule failed');
  expect(storage.multiSet).not.toHaveBeenCalled();
});

test('iOS schedules a daily trigger before storing successful settings', async () => {
  const notifications = require('expo-notifications');
  const storage = require('@react-native-async-storage/async-storage');
  const { saveLocalDailyReminderSettings } = require('../service/notificationService');
  await saveLocalDailyReminderSettings('12:30', 'تذكير');
  expect(notifications.scheduleNotificationAsync).toHaveBeenCalledWith(expect.objectContaining({
    trigger: { type: 'daily', hour: 12, minute: 30 },
  }));
  expect(notifications.scheduleNotificationAsync.mock.invocationCallOrder[0])
    .toBeLessThan(storage.multiSet.mock.invocationCallOrder[0]);
});

test.each(['ios', 'android'])('tapping a local reminder on %s never contacts the backend', async os => {
  require('react-native').Platform.OS = os;
  const notifications = require('expo-notifications');
  const storage = require('@react-native-async-storage/async-storage');
  const { configureNotificationListeners } = require('../service/notificationService');
  const cleanup = configureNotificationListeners();
  const listener = notifications.addNotificationResponseReceivedListener.mock.calls[0][0];
  await listener({ notification: { request: { content: { data: { source: 'local-daily-reminder' } } } } });
  expect(storage.getItem).not.toHaveBeenCalled();
  cleanup();
});
