// Browser extensions run inside the page, so Next's dev overlay reports their crashes as ours
// (MetaMask: "Failed to connect to MetaMask"). Only errors thrown from an extension's own files are dropped.
if (process.env.NODE_ENV === "development") {
  const drop = (event: Event, error: unknown) => {
    const top = error instanceof Error ? error.stack?.match(/\S+:\/\/\S+/)?.[0] : undefined;
    if (top && /^\(?(chrome|moz|safari-web)-extension:/.test(top)) event.stopImmediatePropagation();
  };
  window.addEventListener("error", (event) => drop(event, event.error), true);
  window.addEventListener("unhandledrejection", (event) => drop(event, event.reason), true);
}
