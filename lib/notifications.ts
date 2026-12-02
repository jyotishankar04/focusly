export type NotificationPermissionState =
  | "default"
  | "granted"
  | "denied"
  | "unsupported"

export function getNotificationPermission(): NotificationPermissionState {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "unsupported"
  }
  return Notification.permission
}

export async function requestNotificationPermission(): Promise<NotificationPermissionState> {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "unsupported"
  }
  if (Notification.permission === "granted") return "granted"
  if (Notification.permission === "denied") return "denied"
  try {
    return await Notification.requestPermission()
  } catch {
    return Notification.permission
  }
}

export function sendTimerNotification(title: string, body: string): void {
  if (typeof window === "undefined" || !("Notification" in window)) return
  if (Notification.permission !== "granted") return
  try {
    const notification = new Notification(title, {
      body,
      tag: "focusly-timer-complete",
      icon: "/icon.svg",
    })
    notification.onclick = () => {
      window.focus()
      notification.close()
    }
  } catch {
    // Ignore environments where Notification constructor is restricted
  }
}
