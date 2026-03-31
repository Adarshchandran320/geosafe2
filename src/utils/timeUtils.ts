// src/utils/timeUtils.ts

export const isAttendanceWindowOpen = (): boolean => {
  const now = new Date();
  const hours = now.getHours();
  const minutes = now.getMinutes();

  const currentMinutes = (hours * 60) + minutes;

  // ✅ RESTORED BUSINESS RULE: 09:00 AM to 09:30 AM
  const START_HOUR = 9;
  const START_MINUTE = 0;
  const END_HOUR = 9;
  const END_MINUTE = 30;

  const startThreshold = (START_HOUR * 60) + START_MINUTE; // 540
  const endThreshold = (END_HOUR * 60) + END_MINUTE;     // 570

  return currentMinutes >= startThreshold && currentMinutes <= endThreshold;
};

export const getTodayDateString = (): string => {
  const now = new Date();
  return now.toISOString().split('T')[0];
};