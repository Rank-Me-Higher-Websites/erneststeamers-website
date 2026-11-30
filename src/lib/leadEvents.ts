/** Tag managers can subscribe to these events without reading the quote fields. */
export function recordLeadEvent(event: "generate_lead" | "click_to_call") {
  const host = window as Window & { dataLayer?: Array<{ event: string }> };
  try {
    (host.dataLayer ??= []).push({ event });
  } catch {
    // Measurement must never interrupt a call or a successful quote response.
  }
}
