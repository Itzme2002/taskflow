import OneSignal from "react-onesignal";

export async function sendTaskNotification(task) {
  try {
    await OneSignal.sendSelfNotification(
      `Task Reminder: ${task.title}`,
      `Due: ${task.dueDate || "Today"} • Assigned to: ${task.assignedTo}`,
      "https://your-deployed-site.netlify.app", // link back to dashboard
      { taskId: task.id }
    );
  } catch (err) {
    console.error("Notification error:", err);
  }
}
