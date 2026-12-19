/** Matches bible-2 app.config.ts getScheme() */
const getAppScheme = () => {
  const normalized = window.location.pathname.replace(/\/+$/, "");
  const segments = normalized.split("/").filter(Boolean);
  if (segments.includes("dev")) {
    return "b-rv60-dev";
  }
  return "sb-rv60";
};

/** Extract Berea quiz code from /q/{CODE}, /berea/{CODE}, or ?screen=berea&code={CODE} */
const getBereaCode = () => {
  const segments = window.location.pathname.replace(/\/+$/, "").split("/").filter(Boolean);
  for (let i = 0; i < segments.length - 1; i++) {
    const seg = segments[i].toLowerCase();
    if (seg === "q" || seg === "berea") {
      const candidate = decodeURIComponent(segments[i + 1]).trim().toUpperCase();
      if (/^[A-Z0-9]{4,12}$/.test(candidate)) return candidate;
    }
  }
  const params = new URLSearchParams(window.location.search);
  const screen = (params.get("screen") || "").toLowerCase();
  const codeParam = (params.get("code") || "").trim().toUpperCase();
  if ((screen === "berea" || screen === "q" || segments[segments.length - 1]?.toLowerCase() === "q") &&
      /^[A-Z0-9]{4,12}$/.test(codeParam)) {
    return codeParam;
  }
  return "";
};

const buildDeepLinkURLs = () => {
  const s = getAppScheme();
  return {
    default: `${s}://`,
    dashboard: `${s}://dashboard/`,
    settings: `${s}://settings`,
    home: `${s}://home`,
    search: `${s}://search/`,
    concordance: `${s}://concordance`,
    chooseBook: `${s}://chooseBook`,
    chooseChapterNumber: `${s}://chooseChapterNumber`,
    chooseVerseNumber: `${s}://chooseVerseNumber`,
    favorite: `${s}://favorite`,
    downloadManager: `${s}://downloadManager`,
    notes: `${s}://notes`,
    onboarding: `${s}://onboarding`,
    character: `${s}://character`,
    song: `${s}://song`,
    strongSearchEntire: `${s}://searchStrongWordEntire`,
    dictionarySearch: `${s}://dictionary`,
    noteDetail: `${s}://noteDetail`,
    hymn: `${s}://hymn`,
    game: `${s}://game/`,
    chooseGame: `${s}://chooseGame`,
    berea: `${s}://berea/`,
  };
};

const modal = document.getElementById("modal");
const openAppButton = document.getElementById("open-app");

const getDeepLink = () => {
  const bereaCode = getBereaCode();
  if (bereaCode) {
    return `${getAppScheme()}://berea/${encodeURIComponent(bereaCode)}`;
  }

  const deepLinkURLs = buildDeepLinkURLs();
  const urlParams = new URLSearchParams(window.location.search);
  const screen = urlParams.get("screen") || "default";

  const fullQueryString = window.location.search.substring(1);

  let deepLink = deepLinkURLs[screen] || deepLinkURLs.default;

  if (fullQueryString) {
    deepLink += `?${fullQueryString}`;
  }
  return deepLink;
};

const initBereaUI = () => {
  const code = getBereaCode();
  const box = document.getElementById("berea-code-box");
  const codeEl = document.getElementById("berea-code-value");
  const copyBtn = document.getElementById("copy-berea-code");
  const modalCodeEl = document.getElementById("modal-berea-code");
  if (!code || !box || !codeEl) return;

  codeEl.textContent = code;
  box.style.display = "block";
  if (modalCodeEl) {
    modalCodeEl.textContent = `Código del cuestionario: ${code}`;
    modalCodeEl.style.display = "block";
  }
  copyBtn?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(code);
      copyBtn.textContent = "¡Código copiado!";
      setTimeout(() => { copyBtn.textContent = "Copiar código"; }, 2000);
    } catch {
      copyBtn.textContent = code;
    }
  });
};

openAppButton?.addEventListener("click", () => {
  const deepLink = getDeepLink();
  window.location.href = deepLink;

  setTimeout(() => {
    if (!modal) return;
    modal.style.display = "flex";
  }, 500);
});

window.onload = () => {
  initBereaUI();
  const params = new URLSearchParams(window.location.search);
  // Google OAuth lands on https with ?code=…; forward query to the app scheme so native
  // openAuthSessionAsync (Linking / ASWebAuthenticationSession) can resolve. Token exchange still uses https redirect_uri.
  if (params.get("code") && !getBereaCode()) {
    window.location.replace(getDeepLink());
    return;
  }
  const deepLink = getDeepLink();
  window.location.href = deepLink;
};
