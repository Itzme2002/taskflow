// src/notify.js
export const sendNotification = (title, message) => {
  if (!window.OneSignal) return;
  window.OneSignal.push(function () {
    window.OneSignal.sendSelfNotification(
      title,
      message,
      null,
      null,
      { type: "task-reminder" }
    );
  });
};
