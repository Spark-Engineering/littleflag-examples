const byId = id => document.getElementById(id);
const offline = document.documentElement.dataset.mode === "offline";
const start = byId("start");
const staff = byId("staff");
const status = byId("status");
let widget;
let stopped = false;

function offerStaff(message) {
  stopped = true;
  widget?.destroy();
  start.hidden = true;
  status.textContent = message;
  staff.focus();
}

async function post(path, headers) {
  const response = await fetch(path, { method: "POST", headers, signal: AbortSignal.timeout(12000) });
  if (response.status === 410) {
    if (!stopped || path === "/sample/staff") {
      stopped = true;
      start.hidden = staff.hidden = byId("handoff").hidden = true;
      status.textContent = "This demo has ended. Restart the server for another two hours. Staff can still share the saved card.";
      status.focus();
    }
    return null;
  }
  if (!response.ok) throw new Error("Check unavailable");
  return response;
}

async function showCard(path, headers) {
  try {
    const response = await post(path, headers);
    if (!response) return;
    const url = URL.createObjectURL(await response.blob());
    if (stopped && path !== "/sample/staff") return URL.revokeObjectURL(url);
    byId("offer").hidden = true;
    byId("scenario").hidden = true;
    byId("gift").hidden = false;
    document.querySelector("img").src = url;
    const save = document.querySelector("a[download]");
    save.href = url;
    save.focus();
  } catch {
    if (stopped && path !== "/sample/staff") return;
    offerStaff(path === "/claim"
      ? "We couldn’t confirm the area. Ask staff for a copy."
      : "We couldn’t retrieve the card. Ask staff for a copy.");
  }
}

staff.onclick = () => {
  offerStaff("Show this to an usher for your cast card. No location check is needed.");
  if (offline) {
    byId("handoff").hidden = false;
    byId("handoff").focus();
  }
};
byId("handoff").onclick = () => showCard("/sample/staff");

start.onclick = async () => {
  start.disabled = true;
  if (offline) {
    byId("scenario").hidden = true;
    const sample = byId("sample").value;
    if (sample === "inside") return showCard("/sample/inside");
    return offerStaff({
      outside: "The reading was outside the area. Ask staff for a copy.",
      inconclusive: "The reading was too imprecise. Ask staff for a copy.",
      denied: "Location wasn’t shared. Ask staff for a copy.",
      unavailable: "The check is unavailable. Ask staff for a copy.",
    }[sample]);
  }

  status.textContent = "Opening the area check…";
  try {
    const { mountCheck } = await import("/widget.js");
    if (stopped) return;
    const response = await post("/start");
    if (!response || stopped) return;
    const { token, reference } = await response.json();
    if (stopped) return;
    start.hidden = true;
    status.textContent = "";
    const finish = () => {
      if (!widget || stopped) return;
      widget.destroy();
      widget = null;
      status.textContent = "Checking the result…";
      return showCard("/claim", { "X-Visit": reference });
    };
    widget = mountCheck(byId("widget"), {
      session: token, device: false,
      onCheck: finish,
      onFinished: finish,
      onError: () => offerStaff("The check didn’t finish. Ask staff for a copy."),
      onFallback: () => offerStaff("The check couldn’t open. Ask staff for a copy."),
    });
  } catch {
    if (!stopped) offerStaff("The check is unavailable. Ask staff for a copy.");
  }
};
