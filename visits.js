// Every public page: counts the visit with GoatCounter (amalmehta.goatcounter.com), which keeps no cookies and stores
// no IP address or anything personal. A browser that asks not to be tracked (Do Not Track, or Global Privacy
// Control) isn't counted.
// Visits from localhost and private networks are ignored by GoatCounter itself. To stop counting your own browser,
// open https://amalmehta.com/#toggle-goatcounter once in it. The page's Content-Security-Policy allows exactly
// these two addresses: the script (gc.zgo.at) and where it sends the count (amalmehta.goatcounter.com).
// Held until the GoatCounter account exists (sign up at goatcounter.com with the code amalmehta); until then
// every count came back 400. Set COUNTING to true to start counting.
(() => {
  const COUNTING = false;
  if (!COUNTING) return;
  if (navigator.doNotTrack === "1" || window.doNotTrack === "1" || navigator.globalPrivacyControl === true) return;
  window.goatcounter = { endpoint: "https://amalmehta.goatcounter.com/count" };
  const script = document.createElement("script");
  script.async = true;
  script.src = "https://gc.zgo.at/count.js";
  document.head.append(script);
})();
