// Stripe Checkout must open as a top-level page. Inside the builder preview the app
// runs in an iframe, so the tab is opened synchronously on the click (before the
// session is created) and popup blockers keep the user activation.
export async function openCheckoutPage(startSession) {
  const isFramed = typeof window !== "undefined" && window.self !== window.top;
  const tab = isFramed ? window.open("", "_blank") : null;
  if (isFramed && !tab) throw new Error("Allow popups to continue to checkout.");
  if (tab) tab.opener = null;

  try {
    const { url } = await startSession();
    if (tab) tab.location.replace(url);
    else window.location.assign(url);
  } catch (error) {
    if (tab) tab.close();
    throw error;
  }
}