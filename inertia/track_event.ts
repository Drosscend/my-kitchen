type EventData = Record<string, string | number | boolean>

declare global {
  interface Window {
    umami?: { track: (name: string, data?: EventData) => void }
  }
}

export function trackEvent(name: string, data?: EventData) {
  window.umami?.track(name, data)
}
