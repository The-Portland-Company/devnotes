"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  DevNotesButton: () => DevNotesButton,
  DevNotesContext: () => DevNotesProvider_default,
  DevNotesDiscussion: () => DevNotesDiscussion,
  DevNotesDot: () => DevNotesDot,
  DevNotesForgeBanner: () => DevNotesForgeBanner,
  DevNotesForm: () => DevNotesForm,
  DevNotesMenu: () => DevNotesMenu,
  DevNotesOverlay: () => DevNotesOverlay,
  DevNotesProvider: () => DevNotesProvider,
  DevNotesRequestError: () => DevNotesRequestError,
  DevNotesStepDot: () => DevNotesStepDot,
  DevNotesStoryRecorder: () => DevNotesStoryRecorder,
  DevNotesStoryStepsBuilder: () => DevNotesStoryStepsBuilder,
  DevNotesTaskList: () => DevNotesTaskList,
  DevNotesTaskListModal: () => DevNotesTaskListModal,
  USER_STORY_TYPE_NAME: () => USER_STORY_TYPE_NAME,
  boxesOverlap: () => boxesOverlap,
  buildAiFixPayload: () => buildAiFixPayload,
  buildCaptureContext: () => buildCaptureContext,
  buildForgeDebugPrompt: () => buildForgeDebugPrompt,
  calculateBugPositionFromPoint: () => calculateBugPositionFromPoint,
  captureScreenshot: () => captureScreenshot,
  computeMenuRowBoxes: () => computeMenuRowBoxes,
  createDevNotesClient: () => createDevNotesClient,
  deriveRouteLabelFromUrl: () => deriveRouteLabelFromUrl,
  detectBrowserName: () => detectBrowserName,
  formatAiFixPayloadForCopy: () => formatAiFixPayloadForCopy,
  getInitialNarrativeTab: () => getInitialNarrativeTab,
  getInitialTaskStatus: () => getInitialTaskStatus,
  isProofCaptureSupported: () => isProofCaptureSupported,
  isRecordingSupported: () => isRecordingSupported,
  menuKnobStyle: () => menuKnobStyle,
  menuPalette: () => menuPalette,
  menuPanelStyle: () => menuPanelStyle,
  menuPanelStyleFor: () => menuPanelStyleFor,
  menuRowStyle: () => menuRowStyle,
  menuRowStyleFor: () => menuRowStyleFor,
  normalizePageUrl: () => normalizePageUrl,
  readDocumentMenuScheme: () => readDocumentMenuScheme,
  resolveBugReportCoordinates: () => resolveBugReportCoordinates,
  resolveMenuScheme: () => resolveMenuScheme,
  shouldRequireExplicitStatusSelection: () => shouldRequireExplicitStatusSelection,
  startRecording: () => startRecording,
  useBugReportPosition: () => useBugReportPosition,
  useDevNotes: () => useDevNotes
});
module.exports = __toCommonJS(index_exports);

// src/DevNotesProvider.tsx
var import_react2 = require("react");

// src/hooks/useContainerOffset.ts
var import_react = require("react");
var sharedContainer = null;
var refCount = 0;
function getOrCreateContainer() {
  if (sharedContainer) return sharedContainer;
  const el = document.createElement("div");
  el.setAttribute("data-devnotes-layer", "");
  el.setAttribute("data-devnotes-ui", "");
  el.style.cssText = [
    "position:fixed",
    "top:0",
    "left:0",
    "width:100%",
    "height:100vh",
    // Where supported: excludes the mobile browser bar the launcher would hide behind.
    "height:100dvh",
    "pointer-events:none",
    "z-index:2147483646",
    "overflow:visible"
  ].join(";");
  return el;
}
function useDevNotesContainer() {
  const [container, setContainer] = (0, import_react.useState)(null);
  const offsetRef = (0, import_react.useRef)({ x: 0, y: 0 });
  (0, import_react.useEffect)(() => {
    const el = getOrCreateContainer();
    if (!sharedContainer) {
      sharedContainer = el;
    }
    refCount++;
    document.documentElement.appendChild(el);
    setContainer(el);
    const rect = el.getBoundingClientRect();
    offsetRef.current = { x: rect.left, y: rect.top };
    let rafId2 = null;
    const recalc = () => {
      const r = el.getBoundingClientRect();
      offsetRef.current = { x: r.left, y: r.top };
    };
    const scheduleRecalc = () => {
      if (rafId2 !== null) return;
      rafId2 = window.requestAnimationFrame(() => {
        rafId2 = null;
        recalc();
      });
    };
    const observer = new MutationObserver(scheduleRecalc);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["style", "class"]
    });
    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ["style", "class"]
    });
    window.addEventListener("resize", scheduleRecalc);
    window.addEventListener("scroll", scheduleRecalc, true);
    document.addEventListener("scroll", scheduleRecalc, true);
    window.visualViewport?.addEventListener("resize", scheduleRecalc);
    window.visualViewport?.addEventListener("scroll", scheduleRecalc);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", scheduleRecalc);
      window.removeEventListener("scroll", scheduleRecalc, true);
      document.removeEventListener("scroll", scheduleRecalc, true);
      window.visualViewport?.removeEventListener("resize", scheduleRecalc);
      window.visualViewport?.removeEventListener("scroll", scheduleRecalc);
      if (rafId2 !== null) {
        window.cancelAnimationFrame(rafId2);
        rafId2 = null;
      }
      refCount--;
      if (refCount <= 0) {
        el.parentNode?.removeChild(el);
        sharedContainer = null;
        refCount = 0;
      }
      setContainer(null);
    };
  }, []);
  const compensate = (0, import_react.useCallback)(
    (viewportX, viewportY) => {
      return {
        x: viewportX - offsetRef.current.x,
        y: viewportY - offsetRef.current.y
      };
    },
    []
  );
  return { container, compensate };
}

// src/internal/urlSecrets.ts
var REDACTED = "REDACTED";
var SECRET_WORDS = /* @__PURE__ */ new Set([
  "auth",
  "authorization",
  "bearer",
  "code",
  "cred",
  "creds",
  "hash",
  "hmac",
  "key",
  "keys",
  "nonce",
  "otp",
  "pass",
  "passcode",
  "passphrase",
  "pin",
  "pwd",
  "sid",
  "sig",
  "ticket"
]);
var SECRET_PARTS = /token|passw|secret|session|sessid|signature|credential|apikey|accesskey|jwt|saml|authcode/i;
var JSON_WEB_TOKEN = /\beyJ[\w-]{5,}\.[\w-]+/;
function isSecretName(name) {
  if (SECRET_PARTS.test(name.replace(/[-_.\s]/g, ""))) return true;
  return name.replace(/([a-z\d])([A-Z])/g, "$1 $2").split(/[^A-Za-z]+/).some((word) => SECRET_WORDS.has(word.toLowerCase()));
}
function decode(text) {
  try {
    return decodeURIComponent(text.replace(/\+/g, " "));
  } catch {
    return text;
  }
}
function containsUrlSecret(text) {
  for (let value = text, level = 0; level < 4; level += 1) {
    if (JSON_WEB_TOKEN.test(value)) return true;
    for (const [, name] of value.matchAll(/(?:^|[?&#;/])([^?&#;/=]+)=[^?&#;]/g)) {
      if (isSecretName(name)) return true;
    }
    const next = decode(value);
    if (next === value) return false;
    value = next;
  }
  return false;
}
function redactQuery(query) {
  const params = new URLSearchParams();
  new URLSearchParams(query).forEach((value, name) => {
    const secret = value !== "" && (isSecretName(name) || containsUrlSecret(value));
    params.append(name, secret ? REDACTED : value);
  });
  return params.toString();
}

// src/internal/bugAnchors.ts
var normalizePageUrl = (value) => {
  const trimmed = value.trim();
  if (!trimmed) return "";
  const [pathAndQuery] = trimmed.split("#");
  const [rawPath, queryString] = pathAndQuery.split("?");
  const withoutTrailing = rawPath.replace(/\/+$/, "") || "/";
  if (queryString) {
    const normalizedQuery = redactQuery(queryString);
    if (normalizedQuery) {
      return `${withoutTrailing}?${normalizedQuery}`;
    }
  }
  return withoutTrailing;
};
var ELEMENT_SELECTOR_MAX_DEPTH = 8;
var PREFERRED_ATTRIBUTES = ["data-bug-anchor", "data-testid", "data-id", "data-role", "aria-label"];
var cssEscape = typeof CSS !== "undefined" && typeof CSS.escape === "function" ? CSS.escape : (value) => value.replace(/([ #.;?+<>~*:()[\]\\])/g, "\\$1");
var clamp = (value, min = 0, max = 1) => Math.min(Math.max(value, min), max);
var isNumber = (value) => typeof value === "number" && !Number.isNaN(value);
var parseNumberish = (value) => {
  if (isNumber(value)) return value;
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
};
var shouldIgnoreClass = (className) => {
  return !className || className.startsWith("css-");
};
var buildSelectorSegment = (element) => {
  if (element.id) {
    return `#${cssEscape(element.id)}`;
  }
  for (const attr of PREFERRED_ATTRIBUTES) {
    const attrValue = element.getAttribute(attr);
    if (attrValue) {
      return `${element.tagName.toLowerCase()}[${attr}="${cssEscape(attrValue)}"]`;
    }
  }
  const stableClass = Array.from(element.classList).find(
    (className) => !shouldIgnoreClass(className)
  );
  const base = stableClass ? `${element.tagName.toLowerCase()}.${cssEscape(stableClass)}` : element.tagName.toLowerCase();
  if (!element.parentElement) {
    return base;
  }
  let index = 1;
  let sibling = element.previousElementSibling;
  while (sibling) {
    if (sibling.tagName === element.tagName) {
      index += 1;
    }
    sibling = sibling.previousElementSibling;
  }
  return `${base}:nth-of-type(${index})`;
};
var buildElementSelector = (element) => {
  if (!element || typeof document === "undefined") {
    return null;
  }
  const segments = [];
  let current = element;
  let depth = 0;
  while (current && depth < ELEMENT_SELECTOR_MAX_DEPTH) {
    const segment = buildSelectorSegment(current);
    segments.unshift(segment);
    if (segment.startsWith("#") || segment.includes("[")) {
      break;
    }
    current = current.parentElement;
    depth += 1;
  }
  if (!segments.length) {
    return null;
  }
  return segments.join(" > ");
};
var disablePointerEvents = (elements) => {
  const restored = [];
  elements.forEach((element) => {
    if (!element) return;
    restored.push({ element, pointerEvents: element.style.pointerEvents });
    element.style.pointerEvents = "none";
  });
  return () => {
    restored.forEach(({ element, pointerEvents }) => {
      element.style.pointerEvents = pointerEvents;
    });
  };
};
var calculateBugPositionFromPoint = ({
  clientX,
  clientY,
  elementsToIgnore = []
}) => {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return {
      x: clientX,
      y: clientY,
      targetSelector: null,
      targetRelativeX: null,
      targetRelativeY: null
    };
  }
  const restorePointerEvents = disablePointerEvents(elementsToIgnore);
  let target = document.elementFromPoint(clientX, clientY);
  restorePointerEvents();
  if (target && (target.hasAttribute("data-bug-dot") || target.closest("[data-bug-dot]"))) {
    target = target.closest("[data-bug-dot]");
  }
  let targetSelector = null;
  let targetRelativeX = null;
  let targetRelativeY = null;
  if (target && target !== document.documentElement && target !== document.body) {
    targetSelector = buildElementSelector(target);
    const rect = target.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      targetRelativeX = clamp((clientX - rect.left) / rect.width);
      targetRelativeY = clamp((clientY - rect.top) / rect.height);
    }
  }
  return {
    x: clientX + window.scrollX,
    y: clientY + window.scrollY,
    targetSelector,
    targetRelativeX,
    targetRelativeY
  };
};
var resolveStoredCoordinates = (x, y) => {
  if (typeof window === "undefined") {
    return { x, y };
  }
  if (x <= 100 && y <= 100) {
    return {
      x: x / 100 * window.innerWidth,
      y: y / 100 * window.innerHeight
    };
  }
  return {
    x: x - window.scrollX,
    y: y - window.scrollY
  };
};
var isElementVisible = (element) => {
  if (element === document.body || element === document.documentElement) {
    return true;
  }
  const style = window.getComputedStyle(element);
  if (style.display === "none" || style.visibility === "hidden") {
    return false;
  }
  if (element.offsetParent === null && style.position !== "fixed") {
    return false;
  }
  const rect = element.getBoundingClientRect();
  if (rect.width === 0 && rect.height === 0) {
    return false;
  }
  return true;
};
var resolveBugReportCoordinates = (report) => {
  if (typeof document !== "undefined") {
    const relativeX = parseNumberish(report.target_relative_x);
    const relativeY = parseNumberish(report.target_relative_y);
    if (report.target_selector && relativeX !== null && relativeY !== null) {
      let element = null;
      try {
        element = document.querySelector(report.target_selector);
      } catch {
      }
      if (element) {
        if (!isElementVisible(element)) {
          return null;
        }
        const rect = element.getBoundingClientRect();
        const x = rect.left + rect.width * relativeX;
        const y = rect.top + rect.height * relativeY;
        return { x, y };
      }
    }
  }
  return resolveStoredCoordinates(report.x_position, report.y_position);
};

// src/internal/storyRecorder.ts
var MAX_LABEL_LENGTH = 60;
var MAX_VALUE_LENGTH = 120;
var stepCounter = 0;
var nextStepId = () => {
  stepCounter += 1;
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `step-${Date.now()}-${stepCounter}`;
};
var truncate = (value, max) => value.length > max ? `${value.slice(0, max - 1).trimEnd()}\u2026` : value;
var collapseWhitespace = (value) => value.replace(/\s+/g, " ").trim();
var currentPageUrl = () => {
  if (typeof window === "undefined") return "";
  return normalizePageUrl(`${window.location.pathname}${window.location.search}`);
};
var describeElement = (element) => {
  if (!element) return "element";
  const aria = element.getAttribute("aria-label");
  if (aria && aria.trim()) return truncate(collapseWhitespace(aria), MAX_LABEL_LENGTH);
  const labelledBy = element.getAttribute("aria-labelledby");
  if (labelledBy) {
    const labelEl = document.getElementById(labelledBy);
    const text2 = labelEl?.textContent && collapseWhitespace(labelEl.textContent);
    if (text2) return truncate(text2, MAX_LABEL_LENGTH);
  }
  if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement || element instanceof HTMLSelectElement) {
    if (element.id) {
      const explicit = document.querySelector(`label[for="${CSS?.escape ? CSS.escape(element.id) : element.id}"]`);
      const text2 = explicit?.textContent && collapseWhitespace(explicit.textContent);
      if (text2) return truncate(text2, MAX_LABEL_LENGTH);
    }
    const wrappingLabel = element.closest("label");
    const wrapText = wrappingLabel?.textContent && collapseWhitespace(wrappingLabel.textContent);
    if (wrapText) return truncate(wrapText, MAX_LABEL_LENGTH);
    const placeholder = element.placeholder;
    if (placeholder && placeholder.trim()) return truncate(collapseWhitespace(placeholder), MAX_LABEL_LENGTH);
    const name = element.getAttribute("name");
    if (name) return truncate(name, MAX_LABEL_LENGTH);
  }
  const text = element.textContent && collapseWhitespace(element.textContent);
  if (text) return truncate(text, MAX_LABEL_LENGTH);
  const title = element.getAttribute("title");
  if (title && title.trim()) return truncate(collapseWhitespace(title), MAX_LABEL_LENGTH);
  const alt = element.getAttribute("alt");
  if (alt && alt.trim()) return truncate(collapseWhitespace(alt), MAX_LABEL_LENGTH);
  return element.tagName.toLowerCase();
};
var describeRole = (element) => {
  const tag = element.tagName.toLowerCase();
  const role = element.getAttribute("role");
  if (tag === "a") return "link";
  if (tag === "button" || role === "button") return "button";
  if (tag === "select" || role === "combobox") return "dropdown";
  if (tag === "input") {
    const type = element.type;
    if (type === "checkbox") return "checkbox";
    if (type === "radio") return "radio option";
    if (type === "submit" || type === "button") return "button";
    return "field";
  }
  if (tag === "textarea") return "field";
  if (role === "tab") return "tab";
  if (role === "menuitem") return "menu item";
  return "element";
};
var isInteractiveClickTarget = (element) => {
  if (element.closest(
    "[data-devnotes-ui],[data-bug-form],[data-bug-dot],[data-bug-menu],[data-pending-dot],[data-devnotes-recorder]"
  )) {
    return false;
  }
  return true;
};
var maskValue = (element, raw) => {
  const type = element instanceof HTMLInputElement ? element.type : "";
  if (type === "password") return "\u2022".repeat(Math.min(raw.length, 8));
  return truncate(raw, MAX_VALUE_LENGTH);
};
var startStoryRecording = (onStep) => {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return { stop: () => {
    } };
  }
  const emit = (partial) => {
    onStep({
      id: nextStepId(),
      page_url: partial.page_url ?? currentPageUrl(),
      ...partial
    });
  };
  const resolveClickTarget = (raw) => {
    const interactive = raw.closest(
      'button,a,[role="button"],[role="tab"],[role="menuitem"],input,select,label,[onclick]'
    );
    return interactive || raw;
  };
  const handleClick = (event) => {
    const raw = event.target;
    if (!raw || !isInteractiveClickTarget(raw)) return;
    const target = resolveClickTarget(raw);
    if (target instanceof HTMLTextAreaElement) return;
    if (target instanceof HTMLInputElement) {
      const type = target.type;
      if (type !== "checkbox" && type !== "radio" && type !== "submit" && type !== "button") {
        return;
      }
    }
    const label = describeElement(target);
    const role = describeRole(target);
    emit({
      action: "click",
      body: label && label !== role ? `Click the "${label}" ${role}` : `Click the ${role}`,
      selector: buildElementSelector(target),
      value: null,
      x: event.clientX + window.scrollX,
      y: event.clientY + window.scrollY
    });
  };
  const handleChange = (event) => {
    const target = event.target;
    if (!target || !isInteractiveClickTarget(target)) return;
    const rect = target.getBoundingClientRect();
    const x = rect.left + rect.width / 2 + window.scrollX;
    const y = rect.top + rect.height / 2 + window.scrollY;
    const selector = buildElementSelector(target);
    const label = describeElement(target);
    if (target instanceof HTMLSelectElement) {
      const chosen = target.selectedOptions?.[0]?.textContent;
      const value = chosen ? collapseWhitespace(chosen) : target.value;
      emit({
        action: "select",
        body: `Select "${truncate(value, MAX_VALUE_LENGTH)}" in the "${label}" dropdown`,
        selector,
        value,
        x,
        y
      });
      return;
    }
    if (target instanceof HTMLInputElement) {
      const type = target.type;
      if (type === "checkbox" || type === "radio") {
        return;
      }
      const raw = target.value ?? "";
      if (!raw.trim()) return;
      const value = maskValue(target, raw);
      emit({
        action: "input",
        body: `Enter "${value}" into the "${label}" field`,
        selector,
        value,
        x,
        y
      });
      return;
    }
    if (target instanceof HTMLTextAreaElement) {
      const raw = target.value ?? "";
      if (!raw.trim()) return;
      const value = truncate(raw, MAX_VALUE_LENGTH);
      emit({
        action: "input",
        body: `Enter "${value}" into the "${label}" field`,
        selector,
        value,
        x,
        y
      });
    }
  };
  let lastPath = currentPageUrl();
  const handleNavigation = () => {
    const next = currentPageUrl();
    if (next === lastPath) return;
    lastPath = next;
    emit({
      action: "navigate",
      body: `Navigate to ${next || "/"}`,
      selector: null,
      value: next,
      x: null,
      y: null,
      page_url: next
    });
  };
  const originalPushState = window.history.pushState;
  const originalReplaceState = window.history.replaceState;
  const patchedPushState = (...args) => {
    originalPushState.apply(window.history, args);
    handleNavigation();
  };
  const patchedReplaceState = (...args) => {
    originalReplaceState.apply(window.history, args);
    handleNavigation();
  };
  window.history.pushState = patchedPushState;
  window.history.replaceState = patchedReplaceState;
  document.addEventListener("click", handleClick, true);
  document.addEventListener("change", handleChange, true);
  window.addEventListener("popstate", handleNavigation);
  window.addEventListener("hashchange", handleNavigation);
  return {
    stop: () => {
      document.removeEventListener("click", handleClick, true);
      document.removeEventListener("change", handleChange, true);
      window.removeEventListener("popstate", handleNavigation);
      window.removeEventListener("hashchange", handleNavigation);
      if (window.history.pushState === patchedPushState) {
        window.history.pushState = originalPushState;
      }
      if (window.history.replaceState === patchedReplaceState) {
        window.history.replaceState = originalReplaceState;
      }
    }
  };
};

// src/internal/core-types.ts
var USER_STORY_TYPE_NAME = "User Stories (Test Cases)";

// src/internal/appIdentity.ts
function toSafeHttpUrl(value) {
  if (typeof value !== "string" || !value.trim()) return null;
  try {
    const url = new URL(value.trim());
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}
function normalizeAppIdentity(app) {
  const name = typeof app?.name === "string" ? app.name.trim() : "";
  if (!app || !name) return null;
  const description = typeof app.description === "string" ? app.description.trim() : "";
  const url = toSafeHttpUrl(app.url);
  const repositoryUrl = toSafeHttpUrl(app.repositoryUrl);
  const appStoreUrl = toSafeHttpUrl(app.appStoreUrl);
  return {
    name,
    ...description ? { description } : {},
    ...url ? { url } : {},
    ...repositoryUrl ? { repositoryUrl } : {},
    ...appStoreUrl ? { appStoreUrl } : {}
  };
}

// src/DevNotesProvider.tsx
var import_jsx_runtime = require("react/jsx-runtime");
var DevNotesContext = (0, import_react2.createContext)(null);
function DevNotesProvider({ adapter, user, config, children }) {
  const { container: dotContainer, compensate } = useDevNotesContainer();
  const storagePrefix = config?.storagePrefix || "devnotes";
  const defaultGetPagePath = () => `${window.location.pathname}${window.location.search}`;
  const getPagePathRef = (0, import_react2.useRef)(config?.getPagePath || defaultGetPagePath);
  getPagePathRef.current = config?.getPagePath || defaultGetPagePath;
  const getPagePath = (0, import_react2.useCallback)(() => getPagePathRef.current(), []);
  const onNotify = config?.onNotify;
  const aiProvider = config?.disableAi ? void 0 : config?.aiProvider;
  const requireAi = Boolean(config?.requireAi && aiProvider);
  const role = config?.role ?? "admin";
  const appKey = JSON.stringify(normalizeAppIdentity(config?.app));
  const app = (0, import_react2.useMemo)(() => JSON.parse(appKey), [appKey]);
  const onCreateUserStory = config?.onCreateUserStory;
  const fetchUserStories = config?.fetchUserStories;
  const canRecordUserStory = Boolean(onCreateUserStory);
  const SHOW_BUGS_ALWAYS_KEY = `${storagePrefix}_show_bugs_always`;
  const HIDE_RESOLVED_CLOSED_KEY = `${storagePrefix}_hide_resolved_closed`;
  const SHOW_STEP_DOTS_KEY = `${storagePrefix}_show_step_dots`;
  const STORY_DOTS_KEY = `${storagePrefix}_user_story_dots`;
  const [isEnabled, setIsEnabled] = (0, import_react2.useState)(false);
  const [showTasksAlways, setShowBugsAlwaysState] = (0, import_react2.useState)(() => {
    try {
      return localStorage.getItem(SHOW_BUGS_ALWAYS_KEY) === "true";
    } catch {
      return false;
    }
  });
  const [hideResolvedClosed, setHideResolvedClosedState] = (0, import_react2.useState)(() => {
    try {
      const stored = localStorage.getItem(HIDE_RESOLVED_CLOSED_KEY);
      return stored === null ? true : stored === "true";
    } catch {
      return true;
    }
  });
  const [showStepDots, setShowStepDotsState] = (0, import_react2.useState)(() => {
    try {
      const stored = localStorage.getItem(SHOW_STEP_DOTS_KEY);
      return stored === null ? true : stored === "true";
    } catch {
      return true;
    }
  });
  const [isRecordingStory, setIsRecordingStory] = (0, import_react2.useState)(false);
  const [recordedSteps, setRecordedSteps] = (0, import_react2.useState)([]);
  const [savingStory, setSavingStory] = (0, import_react2.useState)(false);
  const [storyError, setStoryError] = (0, import_react2.useState)(null);
  const [userStoryStepDots, setUserStoryStepDots] = (0, import_react2.useState)([]);
  const recorderRef = (0, import_react2.useRef)(null);
  const ensuredStoryTypeRef = (0, import_react2.useRef)(false);
  const [tasks, setBugReports] = (0, import_react2.useState)([]);
  const [taskTypes, setBugReportTypes] = (0, import_react2.useState)([]);
  const [taskLists, setTaskLists] = (0, import_react2.useState)([]);
  const [userProfiles, setUserProfiles] = (0, import_react2.useState)({});
  const userProfilesRef = (0, import_react2.useRef)({});
  const [unreadCounts, setUnreadCounts] = (0, import_react2.useState)({});
  const [collaborators, setCollaborators] = (0, import_react2.useState)([]);
  const [loading, setLoading] = (0, import_react2.useState)(false);
  const [error, setError] = (0, import_react2.useState)(null);
  const [forgeStatus, setForgeStatus] = (0, import_react2.useState)(null);
  const loadingRef = (0, import_react2.useRef)(false);
  const [capabilities, setCapabilities] = (0, import_react2.useState)({
    ai: Boolean(aiProvider),
    appLink: true
  });
  const [appLinkStatus, setAppLinkStatus] = (0, import_react2.useState)(null);
  const [currentRoutePath, setCurrentRoutePath] = (0, import_react2.useState)(() => {
    try {
      return getPagePath();
    } catch {
      if (typeof window !== "undefined") return `${window.location.pathname}${window.location.search}`;
      return "/";
    }
  });
  const setShowTasksAlways = (0, import_react2.useCallback)(
    (show) => {
      setShowBugsAlwaysState(show);
      try {
        localStorage.setItem(SHOW_BUGS_ALWAYS_KEY, String(show));
      } catch {
      }
    },
    [SHOW_BUGS_ALWAYS_KEY]
  );
  const setHideResolvedClosed = (0, import_react2.useCallback)(
    (hide) => {
      setHideResolvedClosedState(hide);
      try {
        localStorage.setItem(HIDE_RESOLVED_CLOSED_KEY, String(hide));
      } catch {
      }
    },
    [HIDE_RESOLVED_CLOSED_KEY]
  );
  const setShowStepDots = (0, import_react2.useCallback)(
    (show) => {
      setShowStepDotsState(show);
      try {
        localStorage.setItem(SHOW_STEP_DOTS_KEY, String(show));
      } catch {
      }
    },
    [SHOW_STEP_DOTS_KEY]
  );
  const persistStepDots = (0, import_react2.useCallback)(
    (dots) => {
      try {
        localStorage.setItem(STORY_DOTS_KEY, JSON.stringify(dots));
      } catch {
      }
    },
    [STORY_DOTS_KEY]
  );
  const startUserStoryRecording = (0, import_react2.useCallback)(() => {
    if (!canRecordUserStory) return;
    setStoryError(null);
    setRecordedSteps([]);
    recorderRef.current?.stop();
    recorderRef.current = startStoryRecording((step) => {
      setRecordedSteps((prev) => [...prev, step]);
    });
    setIsRecordingStory(true);
  }, [canRecordUserStory]);
  const stopUserStoryRecording = (0, import_react2.useCallback)(() => {
    recorderRef.current?.stop();
    recorderRef.current = null;
    setIsRecordingStory(false);
  }, []);
  const cancelUserStoryRecording = (0, import_react2.useCallback)(() => {
    recorderRef.current?.stop();
    recorderRef.current = null;
    setIsRecordingStory(false);
    setRecordedSteps([]);
    setStoryError(null);
  }, []);
  const updateRecordedStep = (0, import_react2.useCallback)((id, body) => {
    setRecordedSteps((prev) => prev.map((s) => s.id === id ? { ...s, body } : s));
  }, []);
  const deleteRecordedStep = (0, import_react2.useCallback)((id) => {
    setRecordedSteps((prev) => prev.filter((s) => s.id !== id));
  }, []);
  const moveRecordedStep = (0, import_react2.useCallback)((id, direction) => {
    setRecordedSteps((prev) => {
      const index = prev.findIndex((s) => s.id === id);
      if (index === -1) return prev;
      const target = direction === "up" ? index - 1 : index + 1;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }, []);
  const saveUserStory = (0, import_react2.useCallback)(
    async (input) => {
      if (!onCreateUserStory) {
        setStoryError("Saving user stories is not configured for this app.");
        return false;
      }
      const title = input.title.trim();
      if (!title) {
        setStoryError("Add a title before saving.");
        return false;
      }
      if (recordedSteps.length === 0) {
        setStoryError("Record at least one step before saving.");
        return false;
      }
      setSavingStory(true);
      setStoryError(null);
      const draft = {
        title,
        description_md: input.description_md?.trim() || null,
        test_url: input.test_url?.trim() || null,
        steps: recordedSteps.map((s) => ({
          body: s.body,
          url: s.page_url || null,
          page_url: s.page_url || null,
          x_position: s.x,
          y_position: s.y,
          target_selector: s.selector
        }))
      };
      let result;
      try {
        result = await onCreateUserStory(draft);
      } catch (err) {
        setSavingStory(false);
        setStoryError(err?.message || "Failed to save the user story.");
        return false;
      }
      setSavingStory(false);
      if (result?.error) {
        setStoryError(result.error);
        return false;
      }
      const slug = result?.slug || title;
      const newDots = recordedSteps.map((s, i) => ({
        id: `${slug}:${s.id}`,
        storySlug: slug,
        storyTitle: title,
        index: i + 1,
        body: s.body,
        page_url: s.page_url || null,
        x_position: s.x,
        y_position: s.y,
        target_selector: s.selector
      }));
      setUserStoryStepDots((prev) => {
        const merged = [...prev.filter((d) => d.storySlug !== slug), ...newDots];
        persistStepDots(merged);
        return merged;
      });
      setRecordedSteps([]);
      setIsRecordingStory(false);
      recorderRef.current?.stop();
      recorderRef.current = null;
      return true;
    },
    [onCreateUserStory, recordedSteps, persistStepDots]
  );
  const createUserStory = (0, import_react2.useCallback)(
    async (draft) => {
      if (!onCreateUserStory) {
        return { error: "Saving user stories is not configured for this app." };
      }
      let result;
      try {
        result = await onCreateUserStory(draft);
      } catch (err) {
        return { error: err?.message || "Failed to save the user story." };
      }
      if (result?.error) return result;
      const slug = result?.slug || draft.title;
      const newDots = draft.steps.map((s, i) => ({
        id: `${slug}:${i}`,
        storySlug: slug,
        storyTitle: draft.title,
        index: i + 1,
        body: s.body,
        page_url: s.page_url ?? s.url ?? null,
        x_position: s.x_position ?? null,
        y_position: s.y_position ?? null,
        target_selector: s.target_selector ?? null
      }));
      setUserStoryStepDots((prev) => {
        const merged = [...prev.filter((d) => d.storySlug !== slug), ...newDots];
        persistStepDots(merged);
        return merged;
      });
      return result;
    },
    [onCreateUserStory, persistStepDots]
  );
  (0, import_react2.useEffect)(() => {
    if (typeof window === "undefined") return void 0;
    const updateRoutePath = () => {
      try {
        setCurrentRoutePath(getPagePath());
      } catch {
        setCurrentRoutePath(`${window.location.pathname}${window.location.search}`);
      }
    };
    updateRoutePath();
    const originalPushState = window.history.pushState;
    const originalReplaceState = window.history.replaceState;
    const patchedPushState = (...args) => {
      originalPushState.apply(window.history, args);
      updateRoutePath();
    };
    const patchedReplaceState = (...args) => {
      originalReplaceState.apply(window.history, args);
      updateRoutePath();
    };
    window.history.pushState = patchedPushState;
    window.history.replaceState = patchedReplaceState;
    window.addEventListener("popstate", updateRoutePath);
    window.addEventListener("hashchange", updateRoutePath);
    return () => {
      window.history.pushState = originalPushState;
      window.history.replaceState = originalReplaceState;
      window.removeEventListener("popstate", updateRoutePath);
      window.removeEventListener("hashchange", updateRoutePath);
    };
  }, [getPagePath]);
  const visibleTasks = (0, import_react2.useMemo)(() => {
    if (role === "reporter") {
      return tasks.filter((report) => report.created_by === user.id);
    }
    return tasks;
  }, [tasks, role, user.id]);
  const currentPageTasks = (0, import_react2.useMemo)(() => {
    const toPath = (url) => url.split("#")[0].split("?")[0].replace(/\/+$/, "") || "/";
    const currentPath = toPath(currentRoutePath);
    return visibleTasks.filter((report) => toPath(report.page_url) === currentPath);
  }, [visibleTasks, currentRoutePath]);
  const currentPageStepDots = (0, import_react2.useMemo)(() => {
    const toPath = (url) => (url || "").split("#")[0].split("?")[0].replace(/\/+$/, "") || "/";
    const currentPath = toPath(currentRoutePath);
    return userStoryStepDots.filter(
      (dot) => dot.x_position != null && dot.y_position != null && toPath(dot.page_url) === currentPath
    );
  }, [userStoryStepDots, currentRoutePath]);
  (0, import_react2.useEffect)(() => {
    let cancelled = false;
    try {
      const stored = localStorage.getItem(STORY_DOTS_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) setUserStoryStepDots(parsed);
      }
    } catch {
    }
    if (fetchUserStories) {
      fetchUserStories().then((stories) => {
        if (cancelled || !Array.isArray(stories)) return;
        const dots = [];
        stories.forEach((story) => {
          (story.steps || []).forEach((step, i) => {
            dots.push({
              id: `${story.slug}:${step.id ?? i}`,
              storySlug: story.slug,
              storyTitle: story.title,
              index: i + 1,
              body: step.body,
              page_url: step.page_url ?? null,
              x_position: step.x_position ?? null,
              y_position: step.y_position ?? null,
              target_selector: step.target_selector ?? null
            });
          });
        });
        setUserStoryStepDots(dots);
        try {
          localStorage.setItem(STORY_DOTS_KEY, JSON.stringify(dots));
        } catch {
        }
      }).catch((err) => console.error("[DevNotes] Error loading user stories:", err));
    }
    return () => {
      cancelled = true;
    };
  }, []);
  (0, import_react2.useEffect)(() => {
    return () => {
      recorderRef.current?.stop();
      recorderRef.current = null;
    };
  }, []);
  (0, import_react2.useEffect)(() => {
    if (!canRecordUserStory || ensuredStoryTypeRef.current) return;
    if (taskTypes.length === 0) return;
    const exists = taskTypes.some(
      (t) => t.name.trim().toLowerCase() === USER_STORY_TYPE_NAME.toLowerCase()
    );
    ensuredStoryTypeRef.current = true;
    if (!exists) {
      adapter.createTaskType(USER_STORY_TYPE_NAME).then((created) => setBugReportTypes((prev) => [...prev, created])).catch(
        (err) => console.error("[DevNotes] Failed to ensure user story type:", err)
      );
    }
  }, [canRecordUserStory, taskTypes, adapter]);
  (0, import_react2.useEffect)(() => {
    userProfilesRef.current = userProfiles;
  }, [userProfiles]);
  const loadProfilesForReports = (0, import_react2.useCallback)(
    async (reports) => {
      if (!reports.length) return;
      const profileIds = /* @__PURE__ */ new Set();
      reports.forEach((report) => {
        if (report.created_by) profileIds.add(report.created_by);
        if (report.assigned_to) profileIds.add(report.assigned_to);
        if (report.resolved_by) profileIds.add(report.resolved_by);
      });
      const idsToFetch = Array.from(profileIds).filter((id) => !userProfilesRef.current[id]);
      if (idsToFetch.length === 0) return;
      try {
        const profiles = await adapter.fetchProfiles(idsToFetch);
        setUserProfiles((prev) => {
          const next = { ...prev };
          profiles.forEach((profile) => {
            next[profile.id] = profile;
          });
          return next;
        });
      } catch (err) {
        console.error("[DevNotes] Error loading profiles:", err);
      }
    },
    [adapter]
  );
  const loadUnreadCounts = (0, import_react2.useCallback)(async () => {
    try {
      const counts = await adapter.fetchUnreadCounts();
      setUnreadCounts(counts);
    } catch (err) {
      console.error("[DevNotes] Error loading unread counts:", err);
    }
  }, [adapter]);
  const markMessagesAsRead = (0, import_react2.useCallback)(
    async (reportId, messageIds) => {
      if (messageIds.length === 0) return;
      const uniqueIds = Array.from(new Set(messageIds));
      try {
        await adapter.markMessagesAsRead(uniqueIds);
        setUnreadCounts((prev) => {
          if (!prev[reportId]) return prev;
          const next = { ...prev };
          const nextValue = Math.max(0, (next[reportId] || 0) - uniqueIds.length);
          if (nextValue === 0) {
            delete next[reportId];
          } else {
            next[reportId] = nextValue;
          }
          return next;
        });
      } catch (err) {
        console.error("[DevNotes] Error marking messages as read:", err);
      }
    },
    [adapter]
  );
  const loadTasks = (0, import_react2.useCallback)(async () => {
    if (loadingRef.current) return;
    loadingRef.current = true;
    setLoading(true);
    setError(null);
    try {
      const data = await adapter.fetchTasks();
      setBugReports(data);
      setForgeStatus(adapter.getForgeStatus());
      await Promise.all([loadProfilesForReports(data), loadUnreadCounts()]);
    } catch (err) {
      console.error("[DevNotes] Error loading bug reports:", err);
      setError(err.message);
      setForgeStatus(err?.forge ?? adapter.getForgeStatus());
    } finally {
      loadingRef.current = false;
      setLoading(false);
    }
  }, [adapter, loadProfilesForReports, loadUnreadCounts]);
  const loadTaskTypes = (0, import_react2.useCallback)(async () => {
    try {
      const data = await adapter.fetchTaskTypes();
      setBugReportTypes(data);
    } catch (err) {
      console.error("[DevNotes] Error loading bug report types:", err);
    }
  }, [adapter]);
  const loadTaskLists = (0, import_react2.useCallback)(async () => {
    try {
      const data = await adapter.fetchTaskLists();
      setTaskLists(data);
    } catch (err) {
      console.error("[DevNotes] Error loading task lists:", err);
    }
  }, [adapter]);
  const loadCollaborators = (0, import_react2.useCallback)(async () => {
    try {
      const data = await adapter.fetchCollaborators();
      setCollaborators(data);
    } catch (err) {
      console.error("[DevNotes] Error loading collaborators:", err);
    }
  }, [adapter]);
  const refreshCapabilities = (0, import_react2.useCallback)(async () => {
    try {
      const data = await adapter.fetchCapabilities();
      setCapabilities(data);
    } catch (err) {
      console.error("[DevNotes] Error loading capabilities:", err);
    } finally {
      setForgeStatus(adapter.getForgeStatus());
    }
  }, [adapter]);
  const refreshAppLinkStatus = (0, import_react2.useCallback)(async () => {
    try {
      const data = await adapter.getAppLinkStatus();
      setAppLinkStatus(data);
    } catch (err) {
      console.error("[DevNotes] Error loading app link status:", err);
      setAppLinkStatus(null);
    }
  }, [adapter]);
  const createTask = (0, import_react2.useCallback)(
    async (report) => {
      setLoading(true);
      setError(null);
      try {
        const data = await adapter.createTask(report);
        if (!data || !data.id) {
          throw new Error("Task creation returned an invalid response.");
        }
        setBugReports((prev) => [data, ...prev]);
        setForgeStatus(adapter.getForgeStatus());
        await loadProfilesForReports([data]);
        void loadTasks();
        return data;
      } catch (err) {
        console.error("[DevNotes] Error creating bug report:", err);
        setError(err.message);
        setForgeStatus(err?.forge ?? adapter.getForgeStatus());
        return null;
      } finally {
        setLoading(false);
      }
    },
    [adapter, loadProfilesForReports, loadTasks]
  );
  const updateTask = (0, import_react2.useCallback)(
    async (id, updates) => {
      setLoading(true);
      setError(null);
      try {
        const data = await adapter.updateTask(id, updates);
        if (!data || !data.id) {
          throw new Error("Task update returned an invalid response.");
        }
        setBugReports(
          (prev) => prev.map(
            (report) => report.id === id ? { ...report, ...data, creator: report.creator || data.creator } : report
          )
        );
        await loadProfilesForReports([data]);
        if (updates.status === "Closed" && onNotify) {
          const originalReport = tasks.find((r) => r.id === id);
          const authorEmail = originalReport?.creator?.email;
          const authorName = originalReport?.creator?.full_name || "there";
          const reportTitle = originalReport?.title || data.title || "Untitled";
          const closerName = userProfilesRef.current[user.id]?.full_name || "A team member";
          if (authorEmail && originalReport?.created_by !== user.id) {
            onNotify({
              type: "bug_closed",
              recipientEmail: authorEmail,
              subject: `Dev Note Closed: ${reportTitle}`,
              textBody: `Hi ${authorName},

Your dev note "${reportTitle}" has been closed by ${closerName}.

Thank you,
Dev Notes`,
              htmlBody: `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
  <h2 style="color: #333;">Dev Note Closed</h2>
  <p>Hi ${authorName},</p>
  <p>Your dev note <strong>"${reportTitle}"</strong> has been closed by <strong>${closerName}</strong>.</p>
  <p>Thank you,<br>Dev Notes</p>
</div>`
            });
          }
        }
        return data;
      } catch (err) {
        console.error("[DevNotes] Error updating bug report:", err);
        setError(err.message);
        return null;
      } finally {
        setLoading(false);
      }
    },
    [adapter, loadProfilesForReports, tasks, user.id, onNotify]
  );
  const deleteTask = (0, import_react2.useCallback)(
    async (id) => {
      setLoading(true);
      setError(null);
      try {
        await adapter.deleteTask(id);
        setBugReports((prev) => prev.filter((report) => report.id !== id));
        return true;
      } catch (err) {
        console.error("[DevNotes] Error deleting bug report:", err);
        setError(err.message);
        return false;
      } finally {
        setLoading(false);
      }
    },
    [adapter]
  );
  const createTaskList = (0, import_react2.useCallback)(
    async (name) => {
      const trimmed = name.trim();
      if (!trimmed) return null;
      try {
        const data = await adapter.createTaskList(trimmed);
        setTaskLists((prev) => [...prev, data].sort((a, b) => a.name.localeCompare(b.name)));
        return data;
      } catch (err) {
        console.error("[DevNotes] Error creating task list:", err);
        return null;
      }
    },
    [adapter]
  );
  const addTaskType = (0, import_react2.useCallback)(
    async (name) => {
      try {
        const data = await adapter.createTaskType(name);
        setBugReportTypes((prev) => [...prev, data].sort((a, b) => a.name.localeCompare(b.name)));
        return data;
      } catch (err) {
        console.error("[DevNotes] Error adding bug report type:", err);
        return null;
      }
    },
    [adapter]
  );
  const deleteTaskType = (0, import_react2.useCallback)(
    async (id) => {
      try {
        await adapter.deleteTaskType(id);
        setBugReportTypes((prev) => prev.filter((type) => type.id !== id));
        return true;
      } catch (err) {
        console.error("[DevNotes] Error deleting bug report type:", err);
        return false;
      }
    },
    [adapter]
  );
  (0, import_react2.useEffect)(() => {
    loadTasks();
    loadTaskTypes();
    loadTaskLists();
    loadCollaborators();
    refreshCapabilities();
    refreshAppLinkStatus();
  }, [
    loadTasks,
    loadTaskTypes,
    loadTaskLists,
    loadCollaborators,
    refreshCapabilities,
    refreshAppLinkStatus
  ]);
  (0, import_react2.useEffect)(() => {
    if (typeof window === "undefined") return void 0;
    const refresh = () => {
      loadTasks();
      refreshCapabilities();
    };
    const onFocus = () => refresh();
    const onVisibility = () => {
      if (document.visibilityState === "visible") refresh();
    };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibility);
    const intervalId = window.setInterval(refresh, 6e4);
    return () => {
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibility);
      window.clearInterval(intervalId);
    };
  }, [loadTasks, refreshCapabilities]);
  const value = (0, import_react2.useMemo)(
    () => ({
      isEnabled,
      setIsEnabled,
      showTasksAlways,
      setShowTasksAlways,
      hideResolvedClosed,
      setHideResolvedClosed,
      showStepDots,
      setShowStepDots,
      canRecordUserStory,
      isRecordingStory,
      recordedSteps,
      savingStory,
      storyError,
      startUserStoryRecording,
      stopUserStoryRecording,
      cancelUserStoryRecording,
      updateRecordedStep,
      deleteRecordedStep,
      moveRecordedStep,
      saveUserStory,
      createUserStory,
      userStoryStepDots,
      currentPageStepDots,
      tasks: visibleTasks,
      bugReports: visibleTasks,
      taskTypes,
      bugReportTypes: taskTypes,
      taskLists,
      userProfiles,
      unreadCounts,
      currentPageTasks,
      currentPageBugReports: currentPageTasks,
      collaborators,
      loadTasks,
      loadBugReports: loadTasks,
      loadTaskTypes,
      loadBugReportTypes: loadTaskTypes,
      loadTaskLists,
      createTask,
      createBugReport: createTask,
      updateTask,
      updateBugReport: updateTask,
      deleteTask,
      deleteBugReport: deleteTask,
      createTaskList,
      addTaskType,
      addBugReportType: addTaskType,
      deleteTaskType,
      deleteBugReportType: deleteTaskType,
      loadUnreadCounts,
      markMessagesAsRead,
      user,
      adapter,
      capabilities,
      appLinkStatus,
      refreshCapabilities,
      refreshAppLinkStatus,
      onNotify,
      aiProvider,
      requireAi,
      role,
      loading,
      error,
      forgeStatus,
      forgeError: forgeStatus?.connected === false ? forgeStatus.error : null,
      app,
      storagePrefix,
      dotContainer,
      compensate,
      showBugsAlways: showTasksAlways,
      setShowBugsAlways: setShowTasksAlways
    }),
    [
      isEnabled,
      setIsEnabled,
      showTasksAlways,
      setShowTasksAlways,
      hideResolvedClosed,
      setHideResolvedClosed,
      showStepDots,
      setShowStepDots,
      canRecordUserStory,
      isRecordingStory,
      recordedSteps,
      savingStory,
      storyError,
      startUserStoryRecording,
      stopUserStoryRecording,
      cancelUserStoryRecording,
      updateRecordedStep,
      deleteRecordedStep,
      moveRecordedStep,
      saveUserStory,
      createUserStory,
      userStoryStepDots,
      currentPageStepDots,
      visibleTasks,
      taskTypes,
      taskLists,
      userProfiles,
      unreadCounts,
      currentPageTasks,
      collaborators,
      loadTasks,
      loadTaskTypes,
      loadTaskLists,
      createTask,
      updateTask,
      deleteTask,
      createTaskList,
      addTaskType,
      deleteTaskType,
      loadUnreadCounts,
      markMessagesAsRead,
      user,
      adapter,
      capabilities,
      appLinkStatus,
      refreshCapabilities,
      refreshAppLinkStatus,
      onNotify,
      aiProvider,
      requireAi,
      role,
      loading,
      error,
      forgeStatus,
      app,
      storagePrefix,
      dotContainer,
      compensate
    ]
  );
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DevNotesContext.Provider, { value, children });
}
var defaultContextValue = {
  isEnabled: false,
  setIsEnabled: () => {
  },
  showTasksAlways: false,
  setShowTasksAlways: () => {
  },
  showBugsAlways: false,
  setShowBugsAlways: () => {
  },
  hideResolvedClosed: true,
  setHideResolvedClosed: () => {
  },
  showStepDots: true,
  setShowStepDots: () => {
  },
  canRecordUserStory: false,
  isRecordingStory: false,
  recordedSteps: [],
  savingStory: false,
  storyError: null,
  startUserStoryRecording: () => {
  },
  stopUserStoryRecording: () => {
  },
  cancelUserStoryRecording: () => {
  },
  updateRecordedStep: () => {
  },
  deleteRecordedStep: () => {
  },
  moveRecordedStep: () => {
  },
  saveUserStory: async () => false,
  createUserStory: async () => ({ error: "DevNotes provider is not mounted." }),
  userStoryStepDots: [],
  currentPageStepDots: [],
  tasks: [],
  bugReports: [],
  taskTypes: [],
  bugReportTypes: [],
  taskLists: [],
  userProfiles: {},
  unreadCounts: {},
  currentPageTasks: [],
  currentPageBugReports: [],
  collaborators: [],
  loadTasks: async () => {
  },
  loadBugReports: async () => {
  },
  loadTaskTypes: async () => {
  },
  loadBugReportTypes: async () => {
  },
  loadTaskLists: async () => {
  },
  createTask: async () => null,
  createBugReport: async () => null,
  updateTask: async () => null,
  updateBugReport: async () => null,
  deleteTask: async () => false,
  deleteBugReport: async () => false,
  createTaskList: async () => null,
  addTaskType: async () => null,
  addBugReportType: async () => null,
  deleteTaskType: async () => false,
  deleteBugReportType: async () => false,
  loadUnreadCounts: async () => {
  },
  markMessagesAsRead: async () => {
  },
  user: { id: "", email: "" },
  adapter: null,
  capabilities: { ai: false, appLink: true },
  appLinkStatus: null,
  refreshCapabilities: async () => {
  },
  refreshAppLinkStatus: async () => {
  },
  aiProvider: void 0,
  requireAi: false,
  role: "none",
  loading: false,
  error: null,
  forgeStatus: null,
  forgeError: null,
  app: null,
  storagePrefix: "devnotes",
  dotContainer: null,
  compensate: (vx, vy) => ({ x: vx, y: vy })
};
function useDevNotes() {
  const context = (0, import_react2.useContext)(DevNotesContext);
  return context || defaultContextValue;
}
var DevNotesProvider_default = DevNotesContext;

// src/menuTheme.ts
var menuPalette = {
  light: {
    panelBg: "#ffffff",
    panelBorder: "#e5e7eb",
    text: "#1f2937",
    muted: "#6b7280",
    hover: "#f3f4f6",
    divider: "#e5e7eb",
    switchOff: "#d1d5db",
    trigger: "#374151",
    shadow: "0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -4px rgba(0,0,0,0.1)",
    badgeBg: "#fee2e2",
    badgeText: "#b91c1c"
  },
  dark: {
    panelBg: "#161616",
    panelBorder: "#333333",
    text: "#e5e5e5",
    muted: "#a3a3a3",
    hover: "#1f1f1f",
    divider: "#333333",
    switchOff: "#404040",
    trigger: "#e5e5e5",
    shadow: "0 16px 32px -8px rgba(0,0,0,0.55)",
    badgeBg: "#3f1d1d",
    badgeText: "#fca5a5"
  }
};
function resolveMenuScheme(root, prefersDark = false) {
  if (root) {
    if (root.classList.contains("dark")) return "dark";
    if (root.classList.contains("light")) return "light";
    const named = root.getAttribute("data-theme") || root.getAttribute("data-color-mode");
    if (named === "dark" || named === "light") return named;
  }
  return prefersDark ? "dark" : "light";
}
function readDocumentMenuScheme() {
  if (typeof document === "undefined") return "light";
  const prefersDark = typeof window !== "undefined" && Boolean(window.matchMedia?.("(prefers-color-scheme: dark)").matches);
  return resolveMenuScheme(document.documentElement, prefersDark);
}

// src/menuLayout.ts
var menuPanelStyle = {
  position: "absolute",
  display: "flex",
  flexDirection: "column",
  flexWrap: "nowrap",
  alignItems: "stretch",
  width: 320,
  zIndex: 50,
  borderRadius: 8,
  border: "1px solid #e5e7eb",
  backgroundColor: "#ffffff",
  paddingTop: 8,
  paddingBottom: 8,
  boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -4px rgba(0,0,0,0.1)",
  boxSizing: "border-box"
};
function menuPanelStyleFor(scheme) {
  const p = menuPalette[scheme];
  return {
    ...menuPanelStyle,
    backgroundColor: p.panelBg,
    border: `1px solid ${p.panelBorder}`,
    color: p.text,
    boxShadow: p.shadow,
    colorScheme: scheme
  };
}
function menuRowStyleFor(scheme) {
  const p = menuPalette[scheme];
  return {
    ...menuRowStyle,
    color: p.text,
    background: "transparent",
    border: "none",
    borderRadius: 0,
    boxShadow: "none",
    appearance: "none",
    justifyContent: "space-between",
    textAlign: "left"
  };
}
function menuDividerStyleFor(scheme) {
  return {
    ...menuDividerStyle,
    background: menuPalette[scheme].divider
  };
}
function menuHeadingStyleFor(scheme) {
  return {
    margin: 0,
    fontSize: 12,
    fontWeight: 600,
    color: menuPalette[scheme].muted,
    letterSpacing: "0.04em"
  };
}
function menuSwitchStyleFor(scheme, on, onColor = "#22c55e") {
  return {
    ...menuSwitchStyle(on, onColor),
    background: on ? onColor : menuPalette[scheme].switchOff
  };
}
var menuRowStyle = {
  position: "relative",
  display: "flex",
  flexDirection: "row",
  flexWrap: "nowrap",
  flex: "0 0 auto",
  alignSelf: "stretch",
  width: "100%",
  minWidth: "100%",
  maxWidth: "100%",
  alignItems: "center",
  justifyContent: "flex-start",
  gap: 12,
  padding: "8px 16px",
  margin: 0,
  fontSize: 14,
  lineHeight: "20px",
  textAlign: "left",
  color: "#1f2937",
  background: "transparent",
  border: "none",
  cursor: "pointer",
  boxSizing: "border-box",
  float: "none",
  clear: "both"
};
var menuRowLabelStyle = {
  display: "inline-flex",
  alignItems: "center",
  gap: 8,
  whiteSpace: "nowrap"
};
var menuDividerStyle = {
  height: 1,
  margin: "4px 0",
  flex: "0 0 auto",
  alignSelf: "stretch",
  background: "#e5e7eb"
};
function menuSwitchStyle(on, onColor = "#22c55e") {
  return {
    position: "relative",
    display: "inline-block",
    height: 20,
    width: 36,
    minWidth: 36,
    minHeight: 20,
    flexShrink: 0,
    borderRadius: 9999,
    cursor: "pointer",
    background: on ? onColor : "#d1d5db",
    overflow: "visible",
    boxSizing: "border-box",
    transition: "background-color 200ms"
  };
}
function menuKnobStyle(on) {
  return {
    position: "absolute",
    top: 2,
    left: on ? 18 : 2,
    display: "block",
    height: 16,
    width: 16,
    minWidth: 16,
    minHeight: 16,
    maxWidth: 16,
    margin: 0,
    borderRadius: 9999,
    background: "#ffffff",
    boxShadow: "0 1px 3px rgba(0,0,0,0.35)",
    transform: "none",
    pointerEvents: "none",
    transition: "left 200ms"
  };
}
function parsePxPair(padding) {
  if (typeof padding !== "string") return { y: 0, x: 0 };
  const parts = padding.trim().split(/\s+/);
  const y = Number.parseFloat(parts[0] ?? "0");
  const x = Number.parseFloat(parts[1] ?? parts[0] ?? "0");
  return { y: Number.isFinite(y) ? y : 0, x: Number.isFinite(x) ? x : 0 };
}
function rowHeightFromStyle(row) {
  const pad = parsePxPair(row.padding);
  const line = typeof row.lineHeight === "number" ? row.lineHeight : Number.parseFloat(String(row.lineHeight ?? 0));
  return pad.y * 2 + (Number.isFinite(line) ? line : 0);
}
function computeMenuRowBoxes(rowCount, panelWidth = 320) {
  const panel = menuPanelStyle;
  const row = menuRowStyle;
  const height = rowHeightFromStyle(row);
  const stacked = panel.display === "flex" && panel.flexDirection === "column";
  const fullWidth = row.width === "100%" || row.minWidth === "100%";
  const boxes = [];
  for (let i = 0; i < rowCount; i += 1) {
    boxes.push({
      top: stacked ? i * height : 0,
      left: stacked && fullWidth ? 0 : i * panelWidth,
      width: panelWidth,
      height
    });
  }
  return boxes;
}
function boxesOverlap(a, b) {
  return !(a.left + a.width <= b.left || b.left + b.width <= a.left || a.top + a.height <= b.top || b.top + b.height <= a.top);
}

// src/DevNotesButton.tsx
var import_react15 = require("react");
var import_react_dom3 = require("react-dom");

// src/DevNotesLauncher.tsx
var import_react3 = require("react");
var import_fi = require("react-icons/fi");

// src/internal/launcherPosition.ts
var LAUNCHER_SIZE = 48;
var LAUNCHER_EDGE = 12;
var DEFAULT_LAUNCHER_POSITION = { left: 16, bottom: 16 };
var storageKey = (storagePrefix) => `${storagePrefix}_launcher_position`;
function clampLauncherPosition(position, viewport) {
  const clamp2 = (value, extent) => Math.max(LAUNCHER_EDGE, Math.min(value, extent - LAUNCHER_SIZE - LAUNCHER_EDGE));
  return {
    left: clamp2(position.left, viewport.width),
    bottom: clamp2(position.bottom, viewport.height)
  };
}
function readLauncherPosition(storagePrefix) {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey(storagePrefix)) || "null");
    return Number.isFinite(stored?.left) && Number.isFinite(stored?.bottom) ? { left: stored.left, bottom: stored.bottom } : null;
  } catch {
    return null;
  }
}
function storeLauncherPosition(storagePrefix, position) {
  try {
    if (position) localStorage.setItem(storageKey(storagePrefix), JSON.stringify(position));
    else localStorage.removeItem(storageKey(storagePrefix));
  } catch {
  }
}

// src/DevNotesLauncher.tsx
var import_jsx_runtime2 = require("react/jsx-runtime");
var DRAG_THRESHOLD = 4;
var CLICK_AFTER_DRAG_MS = 300;
var KEYBOARD_STEP = 16;
var ARROW_STEPS = {
  ArrowLeft: { left: -KEYBOARD_STEP, bottom: 0 },
  ArrowRight: { left: KEYBOARD_STEP, bottom: 0 },
  ArrowUp: { left: 0, bottom: KEYBOARD_STEP },
  ArrowDown: { left: 0, bottom: -KEYBOARD_STEP }
};
function badgeStyle(background) {
  return {
    position: "absolute",
    top: -4,
    right: -4,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    minWidth: 20,
    height: 20,
    padding: "0 5px",
    boxSizing: "border-box",
    borderRadius: 9999,
    border: "2px solid #ffffff",
    background,
    color: "#ffffff",
    fontSize: 11,
    fontWeight: 700,
    lineHeight: 1
  };
}
function DevNotesLauncher({
  buttonRef,
  icon: Icon = import_fi.FiMessageSquare,
  panelOpen,
  position,
  onMove,
  onActivate
}) {
  const { dotContainer, isEnabled, tasks, forgeStatus } = useDevNotes();
  const [hovered, setHovered] = (0, import_react3.useState)(false);
  const [focused, setFocused] = (0, import_react3.useState)(false);
  const [dragging, setDragging] = (0, import_react3.useState)(false);
  const dragRef = (0, import_react3.useRef)(null);
  const dragEndedAtRef = (0, import_react3.useRef)(0);
  const measure = () => ({
    width: dotContainer?.clientWidth || window.innerWidth,
    height: dotContainer?.clientHeight || window.innerHeight
  });
  const [viewport, setViewport] = (0, import_react3.useState)(measure);
  (0, import_react3.useEffect)(() => {
    const onResize = () => setViewport(measure());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [dotContainer]);
  const shown = clampLauncherPosition(position, viewport);
  const onPointerDown = (event) => {
    if (event.button !== 0) return;
    dragEndedAtRef.current = 0;
    dragRef.current = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      from: shown,
      moved: false
    };
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
    }
  };
  const draggedTo = (event) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return null;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return null;
    drag.moved = true;
    return clampLauncherPosition(
      { left: drag.from.left + dx, bottom: drag.from.bottom - dy },
      measure()
    );
  };
  const onPointerMove = (event) => {
    const next = draggedTo(event);
    if (!next) return;
    setDragging(true);
    onMove(next, false);
  };
  const onPointerUp = (event) => {
    const next = draggedTo(event);
    dragRef.current = null;
    setDragging(false);
    if (!next) return;
    onMove(next, true);
    dragEndedAtRef.current = Date.now();
  };
  const onPointerCancel = () => {
    const drag = dragRef.current;
    dragRef.current = null;
    setDragging(false);
    if (drag?.moved) onMove(drag.from, true);
  };
  const onClick = (event) => {
    if (Date.now() - dragEndedAtRef.current < CLICK_AFTER_DRAG_MS) {
      event.preventDefault();
      return;
    }
    onActivate();
  };
  const onHandleKeyDown = (event) => {
    const step = ARROW_STEPS[event.key];
    if (!step) return;
    event.preventDefault();
    onMove(
      clampLauncherPosition(
        { left: shown.left + step.left, bottom: shown.bottom + step.bottom },
        viewport
      ),
      true
    );
  };
  const dragHandlers = { onPointerDown, onPointerMove, onPointerUp, onPointerCancel };
  const handleVisible = hovered || focused || dragging;
  const openCount = tasks.filter(
    (task) => task.status === "Open" || task.status === "In Progress" || task.status === "Needs Review"
  ).length;
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
    "div",
    {
      "data-devnotes-ui": true,
      "data-devnotes-launcher": true,
      "data-bug-menu": true,
      style: {
        position: "absolute",
        left: shown.left,
        bottom: shown.bottom,
        width: LAUNCHER_SIZE,
        height: LAUNCHER_SIZE,
        zIndex: 9990,
        pointerEvents: "auto"
      },
      onPointerEnter: () => setHovered(true),
      onPointerLeave: () => setHovered(false),
      onFocus: () => setFocused(true),
      onBlur: () => setFocused(false),
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
          "button",
          {
            ref: buttonRef,
            type: "button",
            "data-devnotes-launcher-button": true,
            "aria-label": isEnabled ? "DevNotes: stop placing a marker" : "DevNotes",
            title: isEnabled ? "Stop placing a marker" : "DevNotes",
            "aria-haspopup": "dialog",
            "aria-expanded": panelOpen,
            onClick,
            ...dragHandlers,
            style: {
              position: "relative",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              width: LAUNCHER_SIZE,
              height: LAUNCHER_SIZE,
              margin: 0,
              padding: 0,
              boxSizing: "border-box",
              borderRadius: 9999,
              border: "2px solid #ffffff",
              background: isEnabled ? "#dc2626" : "#111827",
              color: "#ffffff",
              boxShadow: "0 0 0 1px rgba(17,24,39,0.35), 0 6px 20px rgba(0,0,0,0.35)",
              cursor: dragging ? "grabbing" : "pointer",
              touchAction: "none",
              userSelect: "none"
            },
            children: [
              isEnabled ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_fi.FiX, { size: 22, color: "#ffffff" }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Icon, { size: 22, color: "#ffffff" }),
              forgeStatus?.connected === false ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { "aria-hidden": "true", title: "Forge is disconnected", style: badgeStyle("#b45309"), children: "!" }) : openCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { "aria-hidden": "true", style: badgeStyle("#dc2626"), children: openCount > 99 ? "99+" : openCount })
            ]
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
          "button",
          {
            type: "button",
            "data-devnotes-launcher-handle": true,
            "aria-label": "Move DevNotes. Drag, or use the arrow keys.",
            title: "Drag, or use the arrow keys, to move DevNotes",
            onKeyDown: onHandleKeyDown,
            ...dragHandlers,
            style: {
              position: "absolute",
              top: -10,
              left: -10,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              width: 24,
              height: 24,
              margin: 0,
              padding: 0,
              boxSizing: "border-box",
              borderRadius: 9999,
              border: "1px solid #9ca3af",
              background: "#ffffff",
              color: "#111827",
              boxShadow: "0 2px 6px rgba(0,0,0,0.3)",
              cursor: dragging ? "grabbing" : "grab",
              touchAction: "none",
              userSelect: "none",
              // Hidden, not removed: it must stay reachable with the Tab key.
              opacity: handleVisible ? 1 : 0,
              pointerEvents: handleVisible ? "auto" : "none"
            },
            children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_fi.FiMove, { size: 13, color: "#111827" })
          }
        )
      ]
    }
  );
}

// src/DevNotesOverlay.tsx
var import_react11 = require("react");
var import_react_dom2 = require("react-dom");
var import_fi8 = require("react-icons/fi");

// src/DevNotesForm.tsx
var import_react6 = require("react");
var import_fi5 = require("react-icons/fi");

// src/internal/proofCapture.ts
function isProofCaptureSupported() {
  return typeof navigator !== "undefined" && !!navigator.mediaDevices && typeof navigator.mediaDevices.getDisplayMedia === "function";
}
function isRecordingSupported() {
  return isProofCaptureSupported() && typeof MediaRecorder !== "undefined";
}
function timestamp() {
  return (/* @__PURE__ */ new Date()).toISOString().replace(/[:.]/g, "-");
}
function stopStream(stream) {
  stream.getTracks().forEach((t) => t.stop());
}
async function grabFrame(stream) {
  const video = document.createElement("video");
  video.srcObject = stream;
  video.muted = true;
  video.playsInline = true;
  await video.play();
  await new Promise((resolve) => requestAnimationFrame(() => resolve()));
  const width = video.videoWidth || 1280;
  const height = video.videoHeight || 720;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable.");
  ctx.drawImage(video, 0, 0, width, height);
  video.pause();
  video.srcObject = null;
  return canvas;
}
async function captureScreenshot() {
  if (!isProofCaptureSupported()) {
    throw new Error("Screen capture is not supported in this browser.");
  }
  const stream = await navigator.mediaDevices.getDisplayMedia({
    video: true,
    audio: false
  });
  try {
    const canvas = await grabFrame(stream);
    const blob = await new Promise(
      (resolve) => canvas.toBlob((b) => resolve(b), "image/png")
    );
    if (!blob) throw new Error("Failed to encode screenshot.");
    return { blob, filename: `proof-${timestamp()}.png`, kind: "screenshot" };
  } finally {
    stopStream(stream);
  }
}
function pickRecordingMime() {
  const candidates = [
    "video/webm;codecs=vp9",
    "video/webm;codecs=vp8",
    "video/webm",
    "video/mp4"
  ];
  if (typeof MediaRecorder === "undefined") return void 0;
  return candidates.find((c) => MediaRecorder.isTypeSupported(c));
}
async function startRecording(opts) {
  if (!isRecordingSupported()) {
    throw new Error("Screen recording is not supported in this browser.");
  }
  const stream = await navigator.mediaDevices.getDisplayMedia({
    video: true,
    audio: opts?.audio ?? false
  });
  const mime = pickRecordingMime();
  const recorder = new MediaRecorder(
    stream,
    mime ? { mimeType: mime } : void 0
  );
  const chunks = [];
  recorder.addEventListener("dataavailable", (e) => {
    if (e.data && e.data.size > 0) chunks.push(e.data);
  });
  recorder.start();
  stream.getVideoTracks()[0]?.addEventListener("ended", () => {
    if (recorder.state !== "inactive") recorder.stop();
  });
  return {
    stream,
    stop: () => new Promise((resolve, reject) => {
      recorder.addEventListener(
        "stop",
        () => {
          stopStream(stream);
          const type = recorder.mimeType || mime || "video/webm";
          const blob = new Blob(chunks, { type });
          const ext = type.includes("mp4") ? "mp4" : "webm";
          resolve({
            blob,
            filename: `proof-${timestamp()}.${ext}`,
            kind: "recording"
          });
        },
        { once: true }
      );
      recorder.addEventListener(
        "error",
        () => reject(new Error("Recording failed."))
      );
      if (recorder.state !== "inactive") recorder.stop();
    }),
    cancel: () => {
      if (recorder.state !== "inactive") recorder.stop();
      stopStream(stream);
    }
  };
}

// src/DevNotesDiscussion.tsx
var import_react4 = require("react");
var import_fi2 = require("react-icons/fi");
var import_jsx_runtime3 = require("react/jsx-runtime");
var messageCache = /* @__PURE__ */ new Map();
var MESSAGE_CACHE_MAX = 50;
var getCachedMessages = (reportId) => {
  const cached = messageCache.get(reportId);
  if (!cached) return void 0;
  messageCache.delete(reportId);
  messageCache.set(reportId, cached);
  return cached;
};
var setCachedMessages = (reportId, messages) => {
  if (messageCache.has(reportId)) {
    messageCache.delete(reportId);
  }
  messageCache.set(reportId, messages);
  while (messageCache.size > MESSAGE_CACHE_MAX) {
    const oldestKey = messageCache.keys().next().value;
    if (!oldestKey) break;
    messageCache.delete(oldestKey);
  }
};
var MENTION_ATTR = "data-dn-mention";
var MENTION_FAVORITES_KEY = "devnotes:mention-favorites";
var getEditorText = (root) => {
  let out = "";
  const nl = () => {
    if (out.length && !out.endsWith("\n")) out += "\n";
  };
  const walk = (node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      out += (node.nodeValue || "").replace(/ /g, " ");
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    const el = node;
    if (el.getAttribute(MENTION_ATTR) != null) {
      out += "@" + (el.getAttribute("data-label") || "");
      return;
    }
    if (el.tagName === "BR") {
      out += "\n";
      return;
    }
    if (el.tagName === "DIV") nl();
    Array.from(el.childNodes).forEach(walk);
  };
  Array.from(root.childNodes).forEach(walk);
  return out;
};
var detectMentionAtCaret = (root) => {
  const sel = root.ownerDocument.getSelection();
  if (!sel || sel.rangeCount === 0 || !sel.isCollapsed) return null;
  const node = sel.anchorNode;
  if (!node || node.nodeType !== Node.TEXT_NODE || !root.contains(node)) return null;
  const text = node.nodeValue || "";
  const offset = sel.anchorOffset;
  const before = text.slice(0, offset);
  const atIndex = before.lastIndexOf("@");
  if (atIndex === -1) return null;
  if (atIndex > 0 && /\S/.test(before.charAt(atIndex - 1).replace(/ /g, " "))) return null;
  const query = before.slice(atIndex + 1);
  if (/[\s ]/.test(query)) return null;
  return { node, atIndex, offset, query };
};
function DevNotesDiscussion({ report }) {
  const { user, adapter, markMessagesAsRead, userProfiles, collaborators, onNotify } = useDevNotes();
  const [messages, setMessages] = (0, import_react4.useState)([]);
  const [loadingMessages, setLoadingMessages] = (0, import_react4.useState)(true);
  const [sending, setSending] = (0, import_react4.useState)(false);
  const [newMessage, setNewMessage] = (0, import_react4.useState)("");
  const [editingMessageId, setEditingMessageId] = (0, import_react4.useState)(null);
  const [editDraft, setEditDraft] = (0, import_react4.useState)("");
  const [editLoading, setEditLoading] = (0, import_react4.useState)(false);
  const [deletingId, setDeletingId] = (0, import_react4.useState)(null);
  const editorRef = (0, import_react4.useRef)(null);
  const mentionInfoRef = (0, import_react4.useRef)(null);
  const [mentionRange, setMentionRange] = (0, import_react4.useState)(null);
  const [mentionQuery, setMentionQuery] = (0, import_react4.useState)("");
  const [mentionHighlight, setMentionHighlight] = (0, import_react4.useState)(0);
  const [mentionCaret, setMentionCaret] = (0, import_react4.useState)(null);
  const lastMentionQueryRef = (0, import_react4.useRef)(null);
  const optionRefs = (0, import_react4.useRef)([]);
  const [favoriteIds, setFavoriteIds] = (0, import_react4.useState)(() => {
    try {
      const raw = typeof window !== "undefined" && window.localStorage.getItem(MENTION_FAVORITES_KEY);
      return new Set(raw ? JSON.parse(raw) : []);
    } catch {
      return /* @__PURE__ */ new Set();
    }
  });
  const toggleFavorite = (0, import_react4.useCallback)((id) => {
    if (!id) return;
    setFavoriteIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      try {
        window.localStorage.setItem(MENTION_FAVORITES_KEY, JSON.stringify(Array.from(next)));
      } catch {
      }
      return next;
    });
  }, []);
  const [copySelf, setCopySelf] = (0, import_react4.useState)(false);
  const closeMention = (0, import_react4.useCallback)(() => {
    mentionInfoRef.current = null;
    setMentionRange(null);
    setMentionQuery("");
    setMentionHighlight(0);
    setMentionCaret(null);
    lastMentionQueryRef.current = null;
  }, []);
  const updateMentionTracking = (0, import_react4.useCallback)(() => {
    const editor = editorRef.current;
    if (!editor) return;
    const mention = detectMentionAtCaret(editor);
    if (mention) {
      mentionInfoRef.current = { node: mention.node, atIndex: mention.atIndex, offset: mention.offset };
      const nextQuery = mention.query.toLowerCase();
      setMentionRange({ start: mention.atIndex, end: mention.offset });
      setMentionQuery(nextQuery);
      if (lastMentionQueryRef.current !== nextQuery) {
        setMentionHighlight(0);
        lastMentionQueryRef.current = nextQuery;
      }
      const sel = editor.ownerDocument.getSelection();
      if (sel && sel.rangeCount > 0) {
        const rect = sel.getRangeAt(0).getBoundingClientRect();
        const host = editor.getBoundingClientRect();
        setMentionCaret({
          top: rect.top - host.top,
          left: Math.max(rect.left - host.left, 0),
          height: rect.height || 20
        });
      }
    } else {
      closeMention();
    }
  }, [closeMention]);
  const mentionCandidates = (0, import_react4.useMemo)(() => {
    const map = /* @__PURE__ */ new Map();
    collaborators.forEach((c) => {
      if (c.id) map.set(c.id, c);
    });
    Object.entries(userProfiles).forEach(([id, profile]) => {
      if (!map.has(id)) {
        map.set(id, {
          id,
          full_name: profile.full_name || null,
          email: profile.email || null
        });
      }
    });
    return Array.from(map.values()).sort((a, b) => {
      const aLabel = (a.full_name || a.email || "").toLowerCase();
      const bLabel = (b.full_name || b.email || "").toLowerCase();
      return aLabel.localeCompare(bLabel);
    });
  }, [collaborators, userProfiles]);
  const mentionOptions = (0, import_react4.useMemo)(() => {
    if (!mentionRange) return [];
    const query = mentionQuery.trim();
    const base = !query ? mentionCandidates : mentionCandidates.filter((c) => {
      const label = (c.full_name || c.email || "").toLowerCase();
      return label.includes(query);
    });
    return [...base].sort((a, b) => {
      const af = favoriteIds.has(a.id || "") ? 0 : 1;
      const bf = favoriteIds.has(b.id || "") ? 0 : 1;
      return af - bf;
    });
  }, [mentionCandidates, mentionQuery, mentionRange, favoriteIds]);
  const hasNoMentionResults = Boolean(mentionRange && mentionOptions.length === 0);
  (0, import_react4.useEffect)(() => {
    if (!mentionRange) {
      setMentionHighlight(0);
      return;
    }
    setMentionHighlight((prev) => {
      if (mentionOptions.length === 0) return 0;
      return Math.min(prev, mentionOptions.length - 1);
    });
  }, [mentionOptions, mentionRange]);
  (0, import_react4.useEffect)(() => {
    if (!mentionRange) return;
    const el = optionRefs.current[mentionHighlight];
    if (el) el.scrollIntoView({ block: "nearest" });
  }, [mentionHighlight, mentionRange, mentionOptions]);
  const buildMentionChip = (collaborator, doc) => {
    const label = collaborator.full_name || collaborator.email || "User";
    const chip = doc.createElement("span");
    chip.setAttribute(MENTION_ATTR, collaborator.id || "");
    chip.setAttribute("data-label", label);
    chip.setAttribute("contenteditable", "false");
    chip.className = "mx-0.5 inline-flex items-center gap-1 rounded-md bg-blue-100 px-1.5 py-0.5 align-baseline text-xs font-medium text-blue-700";
    const at = doc.createElement("span");
    at.className = "text-blue-400";
    at.textContent = "@";
    chip.appendChild(at);
    const name = doc.createElement("span");
    name.textContent = label;
    chip.appendChild(name);
    if (collaborator.email && collaborator.full_name) {
      const email = doc.createElement("span");
      email.className = "text-blue-400";
      email.textContent = collaborator.email;
      chip.appendChild(email);
    }
    return chip;
  };
  const insertMention = (collaborator) => {
    const editor = editorRef.current;
    const info = mentionInfoRef.current;
    if (!editor || !info) return;
    const doc = editor.ownerDocument;
    const { node, atIndex, offset } = info;
    const text = node.nodeValue || "";
    node.nodeValue = text.slice(0, atIndex);
    const afterNode = doc.createTextNode(text.slice(offset));
    const chip = buildMentionChip(collaborator, doc);
    const spacer = doc.createTextNode("\xA0");
    const parent = node.parentNode;
    if (!parent) return;
    const anchor = node.nextSibling;
    parent.insertBefore(chip, anchor);
    parent.insertBefore(spacer, anchor);
    parent.insertBefore(afterNode, anchor);
    const sel = doc.getSelection();
    if (sel) {
      const range = doc.createRange();
      range.setStart(spacer, spacer.length);
      range.collapse(true);
      sel.removeAllRanges();
      sel.addRange(range);
    }
    editor.focus();
    setNewMessage(getEditorText(editor));
    closeMention();
  };
  const loadMessages = (0, import_react4.useCallback)(
    async (reportId, { silent } = { silent: false }) => {
      if (!reportId) {
        setMessages([]);
        setLoadingMessages(false);
        return;
      }
      if (!silent) {
        setLoadingMessages(true);
      }
      try {
        const data = await adapter.fetchMessages(reportId);
        setMessages(data);
        setCachedMessages(reportId, data);
      } catch (err) {
        console.error("[DevNotes] Failed to load messages", err);
      } finally {
        if (!silent) {
          setLoadingMessages(false);
        }
      }
    },
    [adapter]
  );
  (0, import_react4.useEffect)(() => {
    if (!report?.id) {
      setMessages([]);
      setLoadingMessages(false);
      return;
    }
    const cached = getCachedMessages(report.id);
    if (cached) {
      setMessages(cached);
      setLoadingMessages(false);
      loadMessages(report.id, { silent: true });
    } else {
      loadMessages(report.id);
    }
  }, [report?.id, loadMessages]);
  (0, import_react4.useEffect)(() => {
    if (!report?.id || !messages.length) return;
    const unreadMessageIds = messages.filter((message) => message.author_id !== user?.id).map((message) => message.id);
    if (unreadMessageIds.length) {
      markMessagesAsRead(report.id, unreadMessageIds);
    }
  }, [messages, report?.id, user?.id, markMessagesAsRead]);
  const formatTimestamp = (value) => {
    const parsed = new Date(value);
    return parsed.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit"
    });
  };
  const directionBadge = (authorId) => {
    if (authorId === report.created_by) {
      return { label: "Reporter", className: "bg-purple-100 text-purple-800" };
    }
    return { label: "Team", className: "bg-blue-100 text-blue-800" };
  };
  const startEditing = (message) => {
    setEditingMessageId(message.id);
    setEditDraft(message.body);
  };
  const cancelEditing = () => {
    setEditingMessageId(null);
    setEditDraft("");
  };
  const handleEditorInput = () => {
    const editor = editorRef.current;
    if (!editor) return;
    setNewMessage(getEditorText(editor));
    updateMentionTracking();
  };
  const handleEditorKeyDown = (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      handleSendMessage();
      return;
    }
    if (mentionRange && mentionOptions.length > 0) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setMentionHighlight((prev) => (prev + 1) % mentionOptions.length);
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setMentionHighlight((prev) => prev - 1 < 0 ? mentionOptions.length - 1 : prev - 1);
        return;
      }
      if (e.key === "Enter" || e.key === "Tab") {
        e.preventDefault();
        insertMention(mentionOptions[mentionHighlight]);
        return;
      }
    }
    if (mentionRange && e.key === "Escape") {
      e.preventDefault();
      closeMention();
    }
  };
  const handleSendMessage = async () => {
    if (!newMessage.trim() || !report?.id || !user?.id) return;
    setSending(true);
    try {
      const data = await adapter.createMessage(report.id, newMessage.trim());
      setMessages((prev) => {
        const next = [...prev, data];
        if (report?.id) {
          setCachedMessages(report.id, next);
        }
        return next;
      });
      setNewMessage("");
      if (editorRef.current) editorRef.current.innerHTML = "";
      closeMention();
      if (onNotify) {
        try {
          const commenterName = data.author?.full_name || "Someone";
          const reportTitle = report.title || "Untitled";
          const snippet = data.body.length > 200 ? data.body.slice(0, 200) + "..." : data.body;
          const recipientEmails = /* @__PURE__ */ new Set();
          if (report.creator?.email && report.created_by !== user.id) {
            recipientEmails.add(report.creator.email);
          }
          const priorMessages = getCachedMessages(report.id) || [];
          for (const msg of priorMessages) {
            if (msg.author_id !== user.id && msg.author?.email) {
              recipientEmails.add(msg.author.email);
            }
          }
          const selfEmail = user.email || data.author?.email || null;
          if (copySelf && selfEmail) {
            recipientEmails.add(selfEmail);
          }
          for (const email of recipientEmails) {
            onNotify({
              type: "new_comment",
              recipientEmail: email,
              subject: `New comment on Dev Note: ${reportTitle}`,
              textBody: `Hi,

${commenterName} commented on the dev note "${reportTitle}":

"${snippet}"

Thank you,
Dev Notes`,
              htmlBody: `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
  <h2 style="color: #333;">New Comment on Dev Note</h2>
  <p><strong>${commenterName}</strong> commented on <strong>"${reportTitle}"</strong>:</p>
  <blockquote style="border-left: 3px solid #ccc; padding-left: 12px; color: #555; margin: 16px 0;">${snippet}</blockquote>
  <p>Thank you,<br>Dev Notes</p>
</div>`
            });
          }
        } catch (notifyErr) {
          console.error("[DevNotes] Error building comment notifications:", notifyErr);
        }
      }
    } catch (err) {
      console.error("[DevNotes] Failed to add message", err);
    } finally {
      setSending(false);
    }
  };
  const handleUpdateMessage = async () => {
    if (!editingMessageId || !editDraft.trim() || !user?.id) return;
    setEditLoading(true);
    try {
      const data = await adapter.updateMessage(editingMessageId, editDraft.trim());
      setMessages((prev) => {
        const next = prev.map((msg) => msg.id === data.id ? data : msg);
        if (report?.id) {
          setCachedMessages(report.id, next);
        }
        return next;
      });
      cancelEditing();
    } catch (err) {
      console.error("[DevNotes] Failed to update message", err);
    } finally {
      setEditLoading(false);
    }
  };
  const handleDeleteMessage = async (messageId) => {
    if (!user?.id) return;
    const confirmed = window.confirm("Delete this note? This cannot be undone.");
    if (!confirmed) return;
    setDeletingId(messageId);
    try {
      await adapter.deleteMessage(messageId);
      setMessages((prev) => {
        const next = prev.filter((msg) => msg.id !== messageId);
        if (report?.id) {
          setCachedMessages(report.id, next);
        }
        return next;
      });
      if (editingMessageId === messageId) {
        cancelEditing();
      }
    } catch (err) {
      console.error("[DevNotes] Failed to delete message", err);
    } finally {
      setDeletingId(null);
    }
  };
  if (!report?.id) {
    return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { "data-devnotes-ui": true, className: "rounded-2xl border border-slate-200 bg-slate-50/80 p-4 shadow-sm", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "flex items-start gap-3 rounded-xl border border-dashed border-slate-200 bg-white/80 p-4", children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-white", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_fi2.FiMessageSquare, { size: 16 }) }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "min-w-0", children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "text-sm font-semibold text-slate-900", children: "Conversation locked" }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "mt-1 text-sm leading-6 text-slate-600", children: "Save this task first to open the note thread." })
      ] })
    ] }) });
  }
  const mentionLabels = (0, import_react4.useMemo)(
    () => mentionCandidates.map((c) => ({ collaborator: c, label: (c.full_name || c.email || "").trim() })).filter((x) => x.label).sort((a, b) => b.label.length - a.label.length),
    [mentionCandidates]
  );
  const renderMessageBody = (body) => {
    if (!mentionLabels.length || !body.includes("@")) return body;
    const nodes = [];
    let buffer = "";
    let i = 0;
    while (i < body.length) {
      if (body[i] === "@") {
        const rest = body.slice(i + 1);
        const match = mentionLabels.find((x) => rest.startsWith(x.label));
        if (match) {
          if (buffer) {
            nodes.push(buffer);
            buffer = "";
          }
          const { full_name, email } = match.collaborator;
          nodes.push(
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
              "span",
              {
                title: email || void 0,
                className: "mx-0.5 inline-flex items-center gap-1 rounded-md bg-blue-50 px-1.5 py-0.5 align-baseline text-xs font-medium text-blue-700",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_fi2.FiAtSign, { size: 10, className: "shrink-0 text-blue-400" }),
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: full_name || email }),
                  full_name && email && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "text-blue-400", children: email })
                ]
              },
              i
            )
          );
          i += 1 + match.label.length;
          continue;
        }
      }
      buffer += body[i];
      i++;
    }
    if (buffer) nodes.push(buffer);
    return nodes;
  };
  const getInitials = (name) => {
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return name.slice(0, 2).toUpperCase();
  };
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { "data-devnotes-ui": true, className: "flex h-full flex-col gap-4", children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "flex-1 min-h-0 max-h-[360px] overflow-y-auto pr-1", children: loadingMessages ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "flex justify-center py-12", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "h-6 w-6 animate-spin rounded-full border-2 border-slate-300 border-t-slate-900" }) }) : messages.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "flex items-center rounded-xl border border-dashed border-slate-300 bg-white p-4", children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-700", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_fi2.FiMessageSquare, { size: 16 }) }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "ml-3", children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "text-sm font-medium text-slate-900", children: "No notes yet" }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "text-sm text-slate-600", children: "Add context, ask for help, or mention a teammate." })
      ] })
    ] }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "flex flex-col gap-3", children: messages.map((message) => {
      const badge = directionBadge(message.author_id);
      const authorLabel = message.author?.full_name || message.author?.email || (message.author_id === report.created_by ? "Reporter" : "Team");
      const canManage = user?.id && message.author_id === user.id;
      const wasUpdated = message.updated_at && new Date(message.updated_at).toISOString() !== new Date(message.created_at).toISOString();
      return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
        "div",
        {
          className: "rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md",
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "mb-2 flex items-start justify-between gap-3", children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "flex items-center gap-3", children: [
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold text-white", children: getInitials(authorLabel) }),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { children: [
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "flex items-center gap-2", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "text-sm font-semibold text-slate-900", children: authorLabel }),
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: `rounded-full px-2 py-0.5 text-[0.65rem] font-medium ${badge.className}`, children: badge.label })
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("p", { className: "text-xs text-slate-500", children: [
                    formatTimestamp(message.created_at),
                    wasUpdated && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { className: "text-slate-400", children: [
                      " ",
                      "\xB7 Updated ",
                      formatTimestamp(message.updated_at)
                    ] })
                  ] })
                ] })
              ] }),
              canManage && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "flex items-center gap-1", children: [
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                  "button",
                  {
                    type: "button",
                    className: "rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900",
                    onClick: () => startEditing(message),
                    "aria-label": "Edit note",
                    title: "Edit note",
                    children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_fi2.FiEdit2, { size: 14 })
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                  "button",
                  {
                    type: "button",
                    className: "rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-50",
                    onClick: () => handleDeleteMessage(message.id),
                    disabled: deletingId === message.id,
                    "aria-label": "Delete note",
                    title: "Delete note",
                    children: deletingId === message.id ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "h-3.5 w-3.5 animate-spin rounded-full border-2 border-slate-300 border-t-slate-700" }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_fi2.FiTrash2, { size: 14 })
                  }
                )
              ] })
            ] }),
            editingMessageId === message.id ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "mt-3 flex flex-col gap-2", children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                "textarea",
                {
                  value: editDraft,
                  onChange: (e) => setEditDraft(e.target.value),
                  rows: 4,
                  className: "w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-3 text-sm text-slate-900 outline-none focus:border-slate-900 focus:ring-1 focus:ring-slate-900/20"
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "flex justify-end gap-2", children: [
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                  "button",
                  {
                    type: "button",
                    className: "rounded-md px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900",
                    onClick: cancelEditing,
                    children: "Cancel"
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                  "button",
                  {
                    type: "button",
                    className: "rounded-md bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-50",
                    onClick: handleUpdateMessage,
                    disabled: !editDraft.trim() || editLoading,
                    children: editLoading ? "Saving..." : "Save"
                  }
                )
              ] })
            ] }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "whitespace-pre-wrap text-sm text-slate-700", children: renderMessageBody(message.body) })
          ]
        },
        message.id
      );
    }) }) }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "rounded-2xl border border-slate-200 bg-white p-3 shadow-sm", children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "relative rounded-xl border border-slate-300 bg-slate-50 transition focus-within:border-slate-900 focus-within:ring-1 focus-within:ring-slate-900/20", children: [
        !newMessage && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "pointer-events-none absolute left-3 top-3 text-sm text-slate-400", children: "Add a reply or request more info..." }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
          "div",
          {
            ref: editorRef,
            role: "textbox",
            "aria-multiline": "true",
            "aria-label": "Add a reply or request more info",
            contentEditable: true,
            suppressContentEditableWarning: true,
            onInput: handleEditorInput,
            onKeyDown: handleEditorKeyDown,
            onKeyUp: updateMentionTracking,
            onClick: updateMentionTracking,
            className: "min-h-[6.5rem] max-h-[240px] w-full overflow-y-auto whitespace-pre-wrap break-words px-3 py-3 font-sans text-sm leading-5 text-slate-900 outline-none"
          }
        ),
        mentionRange && (() => {
          const caret = mentionCaret ?? { top: 0, left: 0, height: 20 };
          const editor = editorRef.current;
          const fieldHeight = editor?.clientHeight ?? 0;
          const showAbove = fieldHeight > 0 && caret.top + caret.height + 200 > fieldHeight;
          const posStyle = showAbove ? { left: caret.left, bottom: Math.max(fieldHeight - caret.top + 4, 0) } : { left: caret.left, top: caret.top + caret.height + 4 };
          return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
            "div",
            {
              className: "absolute z-[2] max-h-[220px] min-w-[260px] max-w-[320px] overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-lg",
              style: posStyle,
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "sticky top-0 flex items-center gap-2 border-b border-slate-100 bg-white px-3 py-2 text-xs font-medium text-slate-500", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_fi2.FiAtSign, { size: 12 }),
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: "Mentions" }),
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "ml-auto", children: "Type to filter, Enter to select" })
                ] }),
                hasNoMentionResults ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "px-3 py-3", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("p", { className: "text-sm text-slate-500", children: [
                  'No collaborators match "',
                  mentionQuery,
                  '"'
                ] }) }) : mentionOptions.map((collaborator, index) => {
                  const isFav = favoriteIds.has(collaborator.id || "");
                  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
                    "div",
                    {
                      ref: (el) => {
                        optionRefs.current[index] = el;
                      },
                      className: `flex cursor-pointer items-center gap-2 px-3 py-2 transition hover:bg-slate-50 ${mentionHighlight === index ? "bg-slate-100" : ""}`,
                      onMouseDown: (e) => {
                        e.preventDefault();
                        insertMention(collaborator);
                        setMentionHighlight(index);
                      },
                      children: [
                        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "min-w-0 flex-1", children: [
                          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "truncate text-sm font-medium text-slate-900", children: collaborator.full_name || collaborator.email || "Unknown" }),
                          collaborator.email && collaborator.full_name && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "truncate text-xs text-slate-500", children: collaborator.email })
                        ] }),
                        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                          "button",
                          {
                            type: "button",
                            className: `shrink-0 rounded-md p-1 transition hover:bg-slate-200 ${isFav ? "text-amber-500" : "text-slate-300 hover:text-slate-500"}`,
                            "aria-label": isFav ? "Unfavorite teammate" : "Favorite teammate",
                            title: isFav ? "Unfavorite (stops surfacing first)" : "Favorite (surfaces first next time)",
                            onMouseDown: (e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              toggleFavorite(collaborator.id || "");
                            },
                            children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_fi2.FiStar, { size: 14, fill: isFav ? "currentColor" : "none" })
                          }
                        )
                      ]
                    },
                    collaborator.id
                  );
                })
              ]
            }
          );
        })()
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "mt-2 flex flex-wrap items-center justify-between gap-3", children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { className: "inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-600", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_fi2.FiAtSign, { size: 12, className: "shrink-0 text-slate-400" }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { children: [
            "Notes are visible to everyone with access to Dev Notes. Use",
            " ",
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "font-semibold", children: "@" }),
            " to mention a teammate."
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "flex items-center gap-3", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
            "label",
            {
              className: "inline-flex cursor-pointer select-none items-center gap-1.5 text-xs text-slate-600",
              title: "Send yourself a copy of the notification so you can confirm it was delivered",
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                  "input",
                  {
                    type: "checkbox",
                    className: "h-3.5 w-3.5 rounded border-slate-300 text-slate-900 focus:ring-slate-900/20",
                    checked: copySelf,
                    onChange: (e) => setCopySelf(e.target.checked)
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: "CC/BCC me" })
              ]
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
            "button",
            {
              type: "button",
              className: "inline-flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800 disabled:opacity-50",
              onClick: handleSendMessage,
              disabled: !newMessage.trim() || sending,
              title: "Send note",
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_fi2.FiSend, { size: 14 }),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: sending ? "Sending..." : "Send" })
              ]
            }
          )
        ] })
      ] })
    ] })
  ] });
}

// src/AiDescriptionChat.tsx
var import_react5 = require("react");
var import_fi3 = require("react-icons/fi");
var import_jsx_runtime4 = require("react/jsx-runtime");
function AiDescriptionChat({
  initialDescription,
  context,
  aiProvider,
  onAccept,
  onCancel,
  onSaveWithoutAi,
  onUserResponded
}) {
  const [conversationHistory, setConversationHistory] = (0, import_react5.useState)([]);
  const [userInput, setUserInput] = (0, import_react5.useState)("");
  const [isLoading, setIsLoading] = (0, import_react5.useState)(false);
  const [error, setError] = (0, import_react5.useState)(null);
  const [finalizedDescription, setFinalizedDescription] = (0, import_react5.useState)(null);
  const [isEditing, setIsEditing] = (0, import_react5.useState)(false);
  const [editDraft, setEditDraft] = (0, import_react5.useState)("");
  const providerOptions = aiProvider.options?.length ? aiProvider.options : [{ id: "default", label: "AI" }];
  const [selectedProviderId, setSelectedProviderId] = (0, import_react5.useState)(
    () => (typeof window !== "undefined" ? window.localStorage.getItem("devnotes_ai_provider") : null) || aiProvider.defaultOptionId || providerOptions[0]?.id || "default"
  );
  const scrollRef = (0, import_react5.useRef)(null);
  const textareaRef = (0, import_react5.useRef)(null);
  (0, import_react5.useEffect)(() => {
    if (!providerOptions.some((option) => option.id === selectedProviderId)) {
      setSelectedProviderId(aiProvider.defaultOptionId || providerOptions[0]?.id || "default");
    }
  }, [aiProvider.defaultOptionId, providerOptions, selectedProviderId]);
  const scrollToBottom = (0, import_react5.useCallback)(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, []);
  (0, import_react5.useEffect)(() => {
    scrollToBottom();
  }, [conversationHistory, finalizedDescription, scrollToBottom]);
  const callAiAssist = (0, import_react5.useCallback)(
    async (history) => {
      setIsLoading(true);
      setError(null);
      try {
        const result = await aiProvider.refineDescription({
          description: initialDescription,
          conversationHistory: history,
          providerId: selectedProviderId,
          context
        });
        if (result.type === "error") {
          throw new Error(result.message);
        }
        if (result.type === "finalized") {
          setFinalizedDescription(result.description);
          setConversationHistory((prev) => [
            ...prev,
            { role: "assistant", content: result.description }
          ]);
        } else if (result.type === "question") {
          setConversationHistory((prev) => [
            ...prev,
            { role: "assistant", content: result.message }
          ]);
        }
      } catch (err) {
        console.error("[AiDescriptionChat] Error calling AI assist:", err);
        const message = err?.message || "Failed to get AI response. Please try again.";
        setError(message);
      } finally {
        setIsLoading(false);
      }
    },
    [initialDescription, context, aiProvider, selectedProviderId]
  );
  const [hasStarted, setHasStarted] = (0, import_react5.useState)(false);
  (0, import_react5.useEffect)(() => {
    if (initialDescription.trim() && !hasStarted) {
      setHasStarted(true);
      callAiAssist([]);
    }
  }, [initialDescription, hasStarted]);
  (0, import_react5.useEffect)(() => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem("devnotes_ai_provider", selectedProviderId);
    }
  }, [selectedProviderId]);
  const handleSendReply = async () => {
    const trimmed = userInput.trim();
    if (!trimmed || isLoading) return;
    const newUserMessage = { role: "user", content: trimmed };
    const updatedHistory = [...conversationHistory, newUserMessage];
    if (!conversationHistory.some((m) => m.role === "user")) {
      onUserResponded?.();
    }
    setConversationHistory(updatedHistory);
    setUserInput("");
    await callAiAssist(updatedHistory);
  };
  const handleKeyDown = (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      handleSendReply();
    }
  };
  const handleForceFinalize = async () => {
    const forceMessage = {
      role: "user",
      content: "Please finalize the description now with whatever information you have."
    };
    const updatedHistory = [...conversationHistory, forceMessage];
    setConversationHistory(updatedHistory);
    await callAiAssist(updatedHistory);
  };
  const handleAccept = () => {
    if (isEditing && editDraft.trim()) {
      onAccept(editDraft.trim());
    } else if (finalizedDescription) {
      onAccept(finalizedDescription);
    }
  };
  const handleEdit = () => {
    setIsEditing(true);
    setEditDraft(finalizedDescription || "");
  };
  const handleRetry = async () => {
    setError(null);
    await callAiAssist(conversationHistory);
  };
  const handleSaveWithoutAi = () => {
    if (onSaveWithoutAi) {
      onSaveWithoutAi();
    } else {
      onCancel();
    }
  };
  const assistantMessageCount = conversationHistory.filter((m) => m.role === "assistant").length;
  const showFinalizeButton = !finalizedDescription && assistantMessageCount >= 3;
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "flex flex-col gap-3 rounded-xl border-2 border-purple-200 bg-gradient-to-b from-purple-50/50 to-white p-4 min-h-[200px] shadow-[0_0_0_3px_rgba(167,139,250,0.1)]", children: [
    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "flex justify-between items-center", children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "flex items-center gap-2", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_fi3.FiZap, { size: 16, className: "text-purple-600" }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "text-sm font-semibold text-purple-700", children: "AI Description Review" }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
          "select",
          {
            "aria-label": "AI provider",
            className: "rounded-full border border-purple-200 bg-purple-100 px-2 py-1 text-[0.65rem] font-semibold text-purple-700 outline-none",
            value: selectedProviderId,
            onChange: (e) => setSelectedProviderId(e.target.value),
            disabled: isLoading,
            children: providerOptions.map((option) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("option", { value: option.id, children: option.label }, option.id))
          }
        )
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
        "button",
        {
          type: "button",
          className: "inline-flex items-center gap-1 px-2 py-1 text-xs rounded hover:bg-gray-200 text-gray-600",
          onClick: onCancel,
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_fi3.FiX, { size: 12 }),
            "Close"
          ]
        }
      )
    ] }),
    !hasStarted && !initialDescription.trim() && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "flex-1 flex items-center justify-center min-h-[120px]", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "text-center", children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_fi3.FiZap, { size: 28, className: "mx-auto mb-2 text-purple-300" }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { className: "text-sm text-gray-500", children: "Add a description first, then AI will ask clarifying questions and refine it." })
    ] }) }),
    hasStarted && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
      "div",
      {
        ref: scrollRef,
        className: "flex-1 min-h-[200px] max-h-[350px] overflow-y-auto pr-1",
        children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "flex flex-col gap-3", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "flex justify-end", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "bg-purple-50 border border-purple-200 rounded-lg p-3 max-w-[85%]", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { className: "text-xs text-purple-600 font-medium mb-1", children: "Your Description" }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { className: "text-sm whitespace-pre-wrap", children: initialDescription })
          ] }) }),
          conversationHistory.map((msg, idx) => {
            const isAssistant = msg.role === "assistant";
            const isFinalMessage = finalizedDescription && idx === conversationHistory.length - 1;
            if (isFinalMessage) return null;
            return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
              "div",
              {
                className: `flex ${isAssistant ? "justify-start" : "justify-end"}`,
                children: [
                  isAssistant && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "w-6 h-6 rounded-full bg-purple-500 flex items-center justify-center text-[10px] font-bold text-white flex-shrink-0 mr-2 mt-1", children: "AI" }),
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
                    "div",
                    {
                      className: `border rounded-lg p-3 max-w-[85%] ${isAssistant ? "bg-white border-gray-200" : "bg-purple-50 border-purple-200"}`,
                      children: [
                        isAssistant && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { className: "text-xs text-purple-600 font-medium mb-1", children: "AI Assistant" }),
                        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { className: "text-sm whitespace-pre-wrap", children: msg.content })
                      ]
                    }
                  )
                ]
              },
              idx
            );
          }),
          isLoading && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "flex justify-start", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "w-6 h-6 rounded-full bg-purple-500 flex items-center justify-center text-[10px] font-bold text-white flex-shrink-0 mr-2 mt-1", children: "AI" }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "bg-white border border-gray-200 rounded-lg p-3", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "flex items-center gap-2", children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "w-4 h-4 border-2 border-purple-300 border-t-purple-500 rounded-full animate-spin" }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "text-sm text-gray-500", children: "Analyzing..." })
            ] }) })
          ] }),
          error && !isLoading && (() => {
            const isConfigError = /edge function|fetch|network/i.test(error);
            return isConfigError ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "bg-gray-50 border border-gray-200 rounded-lg p-3", children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { className: "text-sm text-gray-600 mb-2", children: "AI refinement is not available right now. You can save your description as-is, or try again." }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "flex flex-wrap gap-2", children: [
                /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
                  "button",
                  {
                    type: "button",
                    className: "inline-flex items-center gap-1 px-3 py-1.5 text-sm rounded bg-green-600 text-white hover:bg-green-700",
                    onClick: handleSaveWithoutAi,
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_fi3.FiCheck, { size: 14 }),
                      "Save without AI"
                    ]
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                  "button",
                  {
                    type: "button",
                    className: "px-2 py-1 text-xs rounded border border-gray-300 text-gray-600 hover:bg-gray-100",
                    onClick: handleRetry,
                    children: "Retry"
                  }
                )
              ] })
            ] }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "bg-red-50 border border-red-200 rounded-lg p-3", children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { className: "text-sm text-red-600 mb-2", children: error }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "flex flex-wrap gap-2", children: [
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                  "button",
                  {
                    type: "button",
                    className: "px-2 py-1 text-xs rounded border border-red-300 text-red-600 hover:bg-red-100",
                    onClick: handleRetry,
                    children: "Retry"
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
                  "button",
                  {
                    type: "button",
                    className: "inline-flex items-center gap-1 px-3 py-1.5 text-sm rounded bg-green-600 text-white hover:bg-green-700",
                    onClick: handleSaveWithoutAi,
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_fi3.FiCheck, { size: 14 }),
                      "Save without AI"
                    ]
                  }
                )
              ] })
            ] });
          })(),
          finalizedDescription && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "bg-green-50 border-2 border-green-300 rounded-lg p-4", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "flex justify-between items-center mb-2", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "flex items-center gap-2", children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "text-xs font-bold text-green-700", children: "AI-Reviewed Description" }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "text-[0.6rem] px-1.5 py-0.5 rounded bg-green-100 text-green-800", children: "Ready" })
            ] }) }),
            isEditing ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "flex flex-col gap-2", children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                "textarea",
                {
                  value: editDraft,
                  onChange: (e) => setEditDraft(e.target.value),
                  rows: 8,
                  className: "w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "flex justify-end gap-2", children: [
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                  "button",
                  {
                    type: "button",
                    className: "px-2 py-1 text-xs rounded hover:bg-gray-100",
                    onClick: () => setIsEditing(false),
                    children: "Cancel Edit"
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
                  "button",
                  {
                    type: "button",
                    className: "inline-flex items-center gap-1 px-3 py-1.5 text-sm rounded bg-green-600 text-white hover:bg-green-700 disabled:opacity-50",
                    onClick: handleAccept,
                    disabled: !editDraft.trim(),
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_fi3.FiCheck, { size: 14 }),
                      "Accept Edited"
                    ]
                  }
                )
              ] })
            ] }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { className: "text-sm whitespace-pre-wrap text-gray-800", children: finalizedDescription }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "flex justify-end gap-2 mt-3", children: [
                /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
                  "button",
                  {
                    type: "button",
                    className: "inline-flex items-center gap-1 px-3 py-1.5 text-sm rounded border border-gray-300 hover:bg-gray-100",
                    onClick: handleEdit,
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_fi3.FiEdit2, { size: 14 }),
                      "Edit"
                    ]
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
                  "button",
                  {
                    type: "button",
                    className: "inline-flex items-center gap-1 px-3 py-1.5 text-sm rounded bg-green-600 text-white hover:bg-green-700",
                    onClick: handleAccept,
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_fi3.FiCheck, { size: 14 }),
                      "Accept"
                    ]
                  }
                )
              ] })
            ] })
          ] })
        ] })
      }
    ),
    hasStarted && !finalizedDescription && !isLoading && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "flex flex-col gap-2", children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
        "textarea",
        {
          ref: textareaRef,
          placeholder: "Answer the AI's questions...",
          value: userInput,
          onChange: (e) => setUserInput(e.target.value),
          onKeyDown: handleKeyDown,
          rows: 3,
          className: "w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "flex justify-between items-center", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "text-xs text-gray-500", children: "Ctrl/Cmd + Enter to send" }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "flex items-center gap-2", children: [
          showFinalizeButton && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
            "button",
            {
              type: "button",
              className: "px-3 py-1.5 text-sm rounded border border-purple-300 text-purple-700 hover:bg-purple-50",
              onClick: handleForceFinalize,
              children: "Finalize Now"
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
            "button",
            {
              type: "button",
              className: "px-3 py-1.5 text-sm rounded bg-purple-600 text-white hover:bg-purple-700 disabled:opacity-50",
              onClick: handleSendReply,
              disabled: !userInput.trim(),
              children: "Send"
            }
          )
        ] })
      ] })
    ] })
  ] });
}

// src/internal/captureContext.ts
function deriveRouteLabelFromUrl(rawUrl) {
  const fallback = "Current Page";
  try {
    const origin = typeof window !== "undefined" ? window.location.origin : "https://localhost";
    const parsed = new URL(rawUrl || "/", origin);
    const parts = parsed.pathname.split("/").filter(Boolean);
    if (parts.length === 0) return "Home";
    const last = decodeURIComponent(parts[parts.length - 1]).replace(/[-_]+/g, " ").trim();
    if (!last) return fallback;
    return last.split(/\s+/).map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(" ");
  } catch {
    return fallback;
  }
}
function detectBrowserName(userAgent) {
  const ua = userAgent.toLowerCase();
  if (ua.includes("edg/")) return "Edge";
  if (ua.includes("opr/") || ua.includes("opera")) return "Opera";
  if (ua.includes("chrome/") && !ua.includes("edg/")) return "Chrome";
  if (ua.includes("safari/") && !ua.includes("chrome/")) return "Safari";
  if (ua.includes("firefox/")) return "Firefox";
  return "Unknown";
}
function buildFullPageUrl(normalizedUrl) {
  try {
    const url = new URL(normalizedUrl, window.location.origin);
    const { pathname, hash } = window.location;
    const samePage = normalizePageUrl(pathname) === normalizePageUrl(url.pathname);
    if (samePage && !containsUrlSecret(hash)) url.hash = hash;
    return url.href;
  } catch {
    return null;
  }
}
function buildCaptureContext(pageUrl, app) {
  if (typeof window === "undefined" || typeof navigator === "undefined") return null;
  const normalizedUrl = normalizePageUrl(pageUrl || window.location.pathname);
  let path = window.location.pathname;
  try {
    path = new URL(normalizedUrl, window.location.origin).pathname;
  } catch {
    path = normalizedUrl;
  }
  const timezone = typeof Intl !== "undefined" ? Intl.DateTimeFormat().resolvedOptions().timeZone || null : null;
  const identity = normalizeAppIdentity(app);
  const url = buildFullPageUrl(normalizedUrl);
  return {
    captured_at: (/* @__PURE__ */ new Date()).toISOString(),
    route_label: deriveRouteLabelFromUrl(normalizedUrl),
    path,
    ...url ? { url } : {},
    browser: {
      name: detectBrowserName(navigator.userAgent || ""),
      user_agent: navigator.userAgent || "unknown",
      platform: navigator.platform || null,
      language: navigator.language || null
    },
    viewport: {
      width: window.innerWidth,
      height: window.innerHeight,
      pixel_ratio: window.devicePixelRatio || 1
    },
    screen: { width: window.screen.width, height: window.screen.height },
    timezone,
    ...identity ? { app: identity } : {}
  };
}

// src/internal/aiPayload.ts
function buildAiFixPayload(params) {
  return {
    source: params.source || "@the-portland-company/devnotes",
    copied_at: params.copiedAt || (/* @__PURE__ */ new Date()).toISOString(),
    report: {
      id: params.report.id ?? null,
      title: params.report.title ?? null,
      status: params.report.status,
      severity: params.report.severity,
      task_list_id: params.report.taskListId ?? null,
      types: params.report.types,
      type_names: params.report.typeNames,
      approved: params.report.approved,
      ai_ready: params.report.aiReady
    },
    narrative: {
      description: params.narrative.description ?? null,
      expected_behavior: params.narrative.expectedBehavior ?? null,
      actual_behavior: params.narrative.actualBehavior ?? null,
      ai_description: params.narrative.aiDescription ?? null,
      response: params.narrative.response ?? null
    },
    context: {
      page_url: params.context.pageUrl,
      route_label: params.context.routeLabel,
      x_position: params.context.xPosition,
      y_position: params.context.yPosition,
      target_selector: params.context.targetSelector ?? null,
      target_relative_x: params.context.targetRelativeX ?? null,
      target_relative_y: params.context.targetRelativeY ?? null,
      capture_context: params.context.captureContext ?? null
    },
    workflow: {
      assigned_to: params.workflow.assignedTo ?? null,
      resolved_by: params.workflow.resolvedBy ?? null,
      created_by: params.workflow.createdBy,
      created_at: params.workflow.createdAt ?? null,
      updated_at: params.workflow.updatedAt ?? null
    }
  };
}
var normalizeText = (value) => {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
};
var buildNarrativeFallback = (payload) => {
  const description = normalizeText(payload.narrative.description);
  const expectedBehavior = normalizeText(payload.narrative.expected_behavior);
  const actualBehavior = normalizeText(payload.narrative.actual_behavior);
  const sections = [];
  if (description) sections.push(`Description: ${description}`);
  if (expectedBehavior) sections.push(`Expected behavior: ${expectedBehavior}`);
  if (actualBehavior) sections.push(`Actual behavior: ${actualBehavior}`);
  return {
    description,
    expected_behavior: expectedBehavior,
    actual_behavior: actualBehavior,
    derived_scope: sections.length > 0 ? sections.join("\n") : null
  };
};
function formatAiFixPayloadForCopy(payload) {
  const refinedSpec = normalizeText(payload.narrative.ai_description);
  const narrative = buildNarrativeFallback(payload);
  const aiReadyWithRefinement = Boolean(payload.report.ai_ready && refinedSpec);
  const copyPayload = {
    agent_brief: {
      objective: "Implement and verify the fix for this issue in the current codebase.",
      scope_directive: aiReadyWithRefinement ? "AI_READY: Use ai_refinement.primary_spec as the source of truth. Use narrative as supporting context only." : "NO_AI_REFINEMENT: Derive scope from narrative.description, narrative.expected_behavior, and narrative.actual_behavior.",
      implementation_notes: [
        "Follow existing project patterns and UI conventions.",
        "If required detail is missing, inspect the referenced page/component before coding.",
        "Prefer a direct fix over broad refactors."
      ]
    },
    issue: {
      report_id: payload.report.id,
      title: payload.report.title,
      severity: payload.report.severity,
      status: payload.report.status,
      type_names: payload.report.type_names,
      location: {
        page_url: payload.context.page_url,
        route_label: payload.context.route_label,
        target_selector: payload.context.target_selector
      }
    },
    ai_refinement: {
      ai_ready: payload.report.ai_ready,
      primary_spec: aiReadyWithRefinement ? refinedSpec : null
    },
    narrative,
    diagnostic_context: payload.context.capture_context ? {
      browser: payload.context.capture_context.browser.name,
      url: payload.context.capture_context.url ?? null,
      viewport: payload.context.capture_context.viewport,
      screen: payload.context.capture_context.screen ?? null,
      timezone: payload.context.capture_context.timezone
    } : null
  };
  return [
    "AI_FIX_PAYLOAD",
    "Use this payload to scope and implement the fix.",
    "```json",
    JSON.stringify(copyPayload, null, 2),
    "```"
  ].join("\n");
}

// src/version.ts
var DEVNOTES_VERSION = "0.8.0";

// src/internal/formState.ts
function getInitialTaskStatus(existingStatus) {
  return existingStatus || "Open";
}
function shouldRequireExplicitStatusSelection(hasExistingReport) {
  return hasExistingReport;
}
function getInitialNarrativeTab() {
  return "description";
}

// src/DevNotesStoryStepsBuilder.tsx
var import_fi4 = require("react-icons/fi");
var import_jsx_runtime5 = require("react/jsx-runtime");
var stepCounter2 = 0;
var makeStepId = () => `manual-${Date.now().toString(36)}-${stepCounter2 += 1}`;
function DevNotesStoryStepsBuilder({
  steps,
  onChange,
  canRecord,
  isRecording,
  onStartRecording,
  onStopRecording,
  isSuperscriptLabels,
  fieldSurfaceClass,
  controlInputClass,
  floatingLabelClass: floatingLabelClass2,
  showError
}) {
  const updateStep = (id, body) => onChange(steps.map((s) => s.id === id ? { ...s, body } : s));
  const removeStep = (id) => onChange(steps.filter((s) => s.id !== id));
  const moveStep = (id, direction) => {
    const index = steps.findIndex((s) => s.id === id);
    if (index === -1) return;
    const target = direction === "up" ? index - 1 : index + 1;
    if (target < 0 || target >= steps.length) return;
    const next = [...steps];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };
  const addStep = () => onChange([
    ...steps,
    { id: makeStepId(), body: "", page_url: null, x_position: null, y_position: null, target_selector: null }
  ]);
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { "data-devnotes-ui": true, className: "space-y-4", children: [
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
      "div",
      {
        className: "flex items-start gap-3 rounded-2xl border border-violet-200 bg-violet-50 p-3 text-sm text-violet-900",
        role: "note",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(import_fi4.FiInfo, { size: 16, className: "mt-0.5 shrink-0 text-violet-500", "aria-hidden": "true" }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "font-semibold", children: "User Story (Test Case)" }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "mt-0.5 text-violet-800", children: "Walk through the test case one step at a time. Add each step a user performs; reorder or remove as needed. Steps run in order from top to bottom." })
          ] })
        ]
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: isSuperscriptLabels ? "relative" : "", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("label", { className: floatingLabelClass2(isSuperscriptLabels), children: "Steps" }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("ol", { className: "space-y-2", "aria-label": "User story steps", children: [
        steps.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("li", { className: "rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-4 text-center text-sm text-slate-500", children: "No steps yet. Add the first step a user takes." }),
        steps.map((step, index) => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
          "li",
          {
            className: `flex items-start gap-2 rounded-xl border bg-white p-2.5 shadow-sm shadow-slate-900/5 ${showError && !step.body.trim() ? "border-rose-300" : "border-slate-200"}`,
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
                "span",
                {
                  className: "mt-1 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold text-white",
                  "aria-hidden": "true",
                  children: index + 1
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
                "input",
                {
                  type: "text",
                  className: `${fieldSurfaceClass} ${controlInputClass} flex-1`,
                  placeholder: `Step ${index + 1} \u2014 e.g. Click the "Save" button`,
                  value: step.body,
                  "aria-label": `Step ${index + 1} instruction`,
                  onChange: (e) => updateStep(step.id, e.target.value)
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "flex shrink-0 items-center gap-0.5", children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
                  "button",
                  {
                    type: "button",
                    className: "rounded-full p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30 disabled:hover:bg-transparent",
                    onClick: () => moveStep(step.id, "up"),
                    disabled: index === 0,
                    "aria-label": `Move step ${index + 1} up`,
                    children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(import_fi4.FiArrowUp, { size: 14 })
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
                  "button",
                  {
                    type: "button",
                    className: "rounded-full p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30 disabled:hover:bg-transparent",
                    onClick: () => moveStep(step.id, "down"),
                    disabled: index === steps.length - 1,
                    "aria-label": `Move step ${index + 1} down`,
                    children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(import_fi4.FiArrowDown, { size: 14 })
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
                  "button",
                  {
                    type: "button",
                    className: "rounded-full p-1.5 text-rose-500 transition hover:bg-rose-50 hover:text-rose-700",
                    onClick: () => removeStep(step.id),
                    "aria-label": `Remove step ${index + 1}`,
                    children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(import_fi4.FiTrash2, { size: 14 })
                  }
                )
              ] })
            ]
          },
          step.id
        ))
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "mt-3 flex flex-wrap items-center gap-2", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
          "button",
          {
            type: "button",
            className: "inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50",
            onClick: addStep,
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(import_fi4.FiPlus, { size: 14 }),
              " Add step"
            ]
          }
        ),
        canRecord && /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
          "button",
          {
            type: "button",
            className: `inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition ${isRecording ? "border border-rose-300 bg-rose-50 text-rose-700 hover:bg-rose-100" : "border border-violet-300 bg-violet-50 text-violet-700 hover:bg-violet-100"}`,
            onClick: isRecording ? onStopRecording : onStartRecording,
            "aria-pressed": isRecording,
            children: [
              isRecording ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(import_fi4.FiSquare, { size: 14 }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(import_fi4.FiVideo, { size: 14 }),
              isRecording ? "Stop recording" : "Record steps by interacting with the app"
            ]
          }
        )
      ] }),
      isRecording && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "mt-2 text-xs font-medium text-violet-700", children: "Recording\u2026 interact with the app and your actions will be appended as steps below." }),
      showError && steps.filter((s) => s.body.trim()).length === 0 && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "mt-3 text-xs font-medium text-rose-600", children: "Add at least one step before saving." })
    ] })
  ] });
}

// src/DevNotesForm.tsx
var import_jsx_runtime6 = require("react/jsx-runtime");
var COMPACT_BEHAVIOR_HEIGHT = 56;
var EXPANDED_BEHAVIOR_MIN_HEIGHT = 92;
var FIELD_SURFACE_CLASS = "rounded-2xl border border-slate-200 bg-white/95 shadow-sm shadow-slate-900/5 transition-colors focus-within:border-slate-400 focus-within:ring-1 focus-within:ring-slate-200";
var CONTROL_INPUT_CLASS = "w-full border-0 bg-transparent px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 outline-none";
var CONTROL_TEXTAREA_CLASS = "w-full resize-y border-0 bg-transparent px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition-[height] duration-200";
var SECTION_CARD_CLASS = "rounded-2xl border border-slate-200 bg-slate-50/80 p-4 shadow-sm shadow-slate-900/5";
var ACTION_ICON_BUTTON_CLASS = "inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm shadow-slate-900/5 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50";
var floatingLabelClass = (isSuperscript) => isSuperscript ? "absolute -top-3.5 left-3 z-[2] rounded-full border border-slate-200 bg-white px-1.5 py-0 text-[9px] leading-tight font-semibold uppercase tracking-[0.14em] text-slate-500 pointer-events-none" : "mb-2 block text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500";
function SearchableSingleSelect({
  label,
  options,
  value,
  onChange,
  placeholder,
  isSuperscript = false,
  wrapperClassName = "",
  minInputWidthClassName = "min-w-[120px]"
}) {
  const [searchTerm, setSearchTerm] = (0, import_react6.useState)("");
  const [showDropdown, setShowDropdown] = (0, import_react6.useState)(false);
  const selectedOption = (0, import_react6.useMemo)(
    () => options.find((option) => option.id === value) || null,
    [options, value]
  );
  const filteredOptions = (0, import_react6.useMemo)(() => {
    const normalized = searchTerm.trim().toLowerCase();
    return options.filter((option) => option.label.toLowerCase().includes(normalized));
  }, [options, searchTerm]);
  const handleSelect = (optionId) => {
    onChange(optionId);
    setSearchTerm("");
    setShowDropdown(false);
  };
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: `${isSuperscript ? "relative" : ""} ${wrapperClassName}`.trim(), children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
      "label",
      {
        className: isSuperscript ? floatingLabelClass(true) : floatingLabelClass(false),
        children: label
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "relative", children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: `${FIELD_SURFACE_CLASS} flex flex-wrap items-center gap-1.5 px-3 py-2`, children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(import_fi5.FiSearch, { size: 14, className: "shrink-0 text-slate-400" }),
        selectedOption && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700", children: [
          selectedOption.label,
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
            "button",
            {
              type: "button",
              className: "ml-0.5 text-slate-400 transition hover:text-slate-700",
              onClick: () => {
                onChange(null);
                setSearchTerm("");
                setShowDropdown(false);
              },
              children: "\xD7"
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
          "input",
          {
            type: "text",
            className: `flex-1 ${minInputWidthClassName} dn-flat-input !border-0 !bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400`,
            placeholder: selectedOption ? "Type to refine" : placeholder,
            value: searchTerm,
            onChange: (e) => {
              setSearchTerm(e.target.value);
              setShowDropdown(true);
            },
            onFocus: () => setShowDropdown(true),
            onBlur: () => setTimeout(() => setShowDropdown(false), 200),
            onKeyDown: (e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                if (filteredOptions.length > 0) {
                  handleSelect(filteredOptions[0].id);
                }
              }
            }
          }
        )
      ] }),
      showDropdown && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "absolute left-0 right-0 top-[calc(100%+6px)] z-20 max-h-[240px] overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-900/10", children: filteredOptions.length > 0 ? filteredOptions.map((option) => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
        "div",
        {
          className: `flex items-center justify-between px-3 py-2.5 cursor-pointer transition hover:bg-slate-50 ${option.id === value ? "bg-slate-50" : ""}`,
          onMouseDown: () => handleSelect(option.id),
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "text-sm text-slate-700", children: option.label }),
            option.id === value && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(import_fi5.FiCheck, { size: 14, className: "text-slate-500" })
          ]
        },
        option.id
      )) : /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "px-3 py-2.5", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "text-sm text-slate-500", children: "No matches" }) }) })
    ] })
  ] });
}
function DevNotesForm({
  pageUrl,
  xPosition = 0,
  yPosition = 0,
  targetSelector = null,
  targetRelativeX = null,
  targetRelativeY = null,
  existingReport,
  onSave,
  onCancel,
  onDelete,
  onArchive
}) {
  const {
    taskTypes,
    createTask,
    updateTask,
    addTaskType,
    deleteTaskType,
    taskLists,
    createTaskList,
    loading,
    userProfiles,
    collaborators,
    user,
    aiProvider,
    error: bugReportingError,
    role,
    appLinkStatus,
    canRecordUserStory,
    isRecordingStory,
    recordedSteps,
    startUserStoryRecording,
    stopUserStoryRecording,
    createUserStory,
    adapter,
    capabilities,
    app
  } = useDevNotes();
  const isAdmin = role === "admin" || role === "contributor";
  const getFirstName = (value) => {
    if (!value) return "\u2014";
    const trimmed = value.trim();
    if (!trimmed) return "\u2014";
    if (trimmed.includes("@")) {
      const localPart = trimmed.split("@")[0];
      return localPart || "\u2014";
    }
    const firstToken = trimmed.split(/\s+/)[0];
    return firstToken || "\u2014";
  };
  const availableCollaborators = (0, import_react6.useMemo)(() => {
    const map = /* @__PURE__ */ new Map();
    collaborators.forEach((c) => {
      if (c.id) {
        map.set(c.id, {
          id: c.id,
          label: getFirstName(c.full_name || c.email)
        });
      }
    });
    Object.entries(userProfiles).forEach(([id, profile]) => {
      if (!map.has(id)) {
        map.set(id, {
          id,
          label: getFirstName(profile.full_name || profile.email)
        });
      }
    });
    return Array.from(map.values()).sort((a, b) => a.label.localeCompare(b.label));
  }, [collaborators, userProfiles]);
  const [selectedTypes, setSelectedTypes] = (0, import_react6.useState)(existingReport?.types || []);
  (0, import_react6.useEffect)(() => {
    if (existingReport || selectedTypes.length > 0) return;
    if (taskTypes.length === 0) return;
    const bugType = taskTypes.find((t) => t.name.toLowerCase() === "bug");
    setSelectedTypes([(bugType || taskTypes[0]).id]);
  }, [taskTypes, existingReport, selectedTypes.length]);
  const selectedTypeName = selectedTypes.length === 1 ? taskTypes.find((t) => t.id === selectedTypes[0])?.name ?? "" : "";
  const isUserStorySelected = selectedTypeName.trim().toLowerCase() === USER_STORY_TYPE_NAME.toLowerCase();
  const useStoryBuilder = isUserStorySelected && !existingReport;
  const [storySteps, setStorySteps] = (0, import_react6.useState)([]);
  const importedRecordedIdsRef = (0, import_react6.useRef)(/* @__PURE__ */ new Set());
  (0, import_react6.useEffect)(() => {
    if (!useStoryBuilder || recordedSteps.length === 0) return;
    const fresh = recordedSteps.filter((s) => !importedRecordedIdsRef.current.has(s.id));
    if (fresh.length === 0) return;
    fresh.forEach((s) => importedRecordedIdsRef.current.add(s.id));
    setStorySteps((prev) => [
      ...prev,
      ...fresh.map((s) => ({
        id: `rec-${s.id}`,
        body: s.body,
        page_url: s.page_url || null,
        x_position: s.x,
        y_position: s.y,
        target_selector: s.selector
      }))
    ]);
  }, [recordedSteps, useStoryBuilder]);
  const [severity, setSeverity] = (0, import_react6.useState)(
    existingReport?.severity || "Medium"
  );
  const [title, setTitle] = (0, import_react6.useState)(existingReport?.title || "");
  const [description, setDescription] = (0, import_react6.useState)(existingReport?.description || "");
  const [expectedBehavior, setExpectedBehavior] = (0, import_react6.useState)(
    existingReport?.expected_behavior || ""
  );
  const [actualBehavior, setActualBehavior] = (0, import_react6.useState)(existingReport?.actual_behavior || "");
  const [status, setStatus] = (0, import_react6.useState)(
    getInitialTaskStatus(existingReport?.status)
  );
  (0, import_react6.useEffect)(() => {
    setStatus(getInitialTaskStatus(existingReport?.status));
  }, [existingReport?.id, existingReport?.status]);
  const [assignedTo, setAssignedTo] = (0, import_react6.useState)(existingReport?.assigned_to || null);
  const [resolvedBy, setResolvedBy] = (0, import_react6.useState)(existingReport?.resolved_by || null);
  const [aiReady, setAiReady] = (0, import_react6.useState)(existingReport?.ai_ready || false);
  const [aiDescription, setAiDescription] = (0, import_react6.useState)(
    existingReport?.ai_description || null
  );
  const [reportPageUrl, setReportPageUrl] = (0, import_react6.useState)(
    () => normalizePageUrl(existingReport?.page_url || pageUrl)
  );
  const defaultTaskListId = (0, import_react6.useMemo)(() => {
    const defaultList = taskLists.find((list) => list.is_default);
    return defaultList?.id || taskLists[0]?.id || "";
  }, [taskLists]);
  const [taskListId, setTaskListId] = (0, import_react6.useState)(existingReport?.task_list_id || defaultTaskListId);
  const [newTypeName, setNewTypeName] = (0, import_react6.useState)("");
  const [showTypeDropdown, setShowTypeDropdown] = (0, import_react6.useState)(false);
  const [pendingTypeName, setPendingTypeName] = (0, import_react6.useState)(null);
  const typeInputRef = (0, import_react6.useRef)(null);
  const [showCopied, setShowCopied] = (0, import_react6.useState)(false);
  const copyTimeoutRef = (0, import_react6.useRef)(null);
  const [showLinkCopied, setShowLinkCopied] = (0, import_react6.useState)(false);
  const linkCopyTimeoutRef = (0, import_react6.useRef)(null);
  const [showAiPayloadCopied, setShowAiPayloadCopied] = (0, import_react6.useState)(false);
  const aiPayloadCopyTimeoutRef = (0, import_react6.useRef)(null);
  const [taskListSearchTerm, setTaskListSearchTerm] = (0, import_react6.useState)("");
  const [showTaskListDropdown, setShowTaskListDropdown] = (0, import_react6.useState)(false);
  const [pendingTaskListName, setPendingTaskListName] = (0, import_react6.useState)(null);
  const taskListInputRef = (0, import_react6.useRef)(null);
  const descriptionRef = (0, import_react6.useRef)(null);
  const expectedBehaviorRef = (0, import_react6.useRef)(null);
  const actualBehaviorRef = (0, import_react6.useRef)(null);
  const [descriptionHeight, setDescriptionHeight] = (0, import_react6.useState)("120px");
  const [expectedBehaviorHeight, setExpectedBehaviorHeight] = (0, import_react6.useState)(
    `${expectedBehavior.trim() ? EXPANDED_BEHAVIOR_MIN_HEIGHT : COMPACT_BEHAVIOR_HEIGHT}px`
  );
  const [actualBehaviorHeight, setActualBehaviorHeight] = (0, import_react6.useState)(
    `${actualBehavior.trim() ? EXPANDED_BEHAVIOR_MIN_HEIGHT : COMPACT_BEHAVIOR_HEIGHT}px`
  );
  const [showAiChat, setShowAiChat] = (0, import_react6.useState)(false);
  const [aiUnavailable, setAiUnavailable] = (0, import_react6.useState)(false);
  const [submitError, setSubmitError] = (0, import_react6.useState)(null);
  const [isSaving, setIsSaving] = (0, import_react6.useState)(false);
  const [activeNarrativeTab, setActiveNarrativeTab] = (0, import_react6.useState)(
    getInitialNarrativeTab()
  );
  const [submitAttempted, setSubmitAttempted] = (0, import_react6.useState)(false);
  const [pendingDestructiveAction, setPendingDestructiveAction] = (0, import_react6.useState)(null);
  const [attachments, setAttachments] = (0, import_react6.useState)(
    existingReport?.attachments || []
  );
  const [captureBusy, setCaptureBusy] = (0, import_react6.useState)(
    null
  );
  const [recorder, setRecorder] = (0, import_react6.useState)(null);
  const [captureError, setCaptureError] = (0, import_react6.useState)(null);
  const proofCaptureEnabled = !!capabilities?.attachments && typeof adapter.uploadAttachment === "function" && isProofCaptureSupported();
  const uploadProof = async (blob, filename) => {
    if (typeof adapter.uploadAttachment !== "function") return;
    setCaptureBusy("upload");
    setCaptureError(null);
    try {
      const stored = await adapter.uploadAttachment(blob, filename, {
        pageUrl: normalizePageUrl(reportPageUrl),
        taskId: existingReport?.id
      });
      setAttachments((prev) => [...prev, stored]);
    } catch (err) {
      setCaptureError(err?.message || "Failed to upload proof.");
    } finally {
      setCaptureBusy(null);
    }
  };
  const handleScreenshot = async () => {
    setCaptureError(null);
    setCaptureBusy("screenshot");
    try {
      const shot = await captureScreenshot();
      await uploadProof(shot.blob, shot.filename);
    } catch (err) {
      if (err?.name !== "NotAllowedError" && err?.name !== "AbortError") {
        setCaptureError(err?.message || "Screenshot failed.");
      }
      setCaptureBusy(null);
    }
  };
  const handleToggleRecording = async () => {
    setCaptureError(null);
    if (recorder) {
      const rec = recorder;
      setRecorder(null);
      try {
        const result = await rec.stop();
        await uploadProof(result.blob, result.filename);
      } catch (err) {
        setCaptureError(err?.message || "Recording failed.");
      }
      return;
    }
    try {
      const rec = await startRecording();
      setRecorder(rec);
    } catch (err) {
      if (err?.name !== "NotAllowedError" && err?.name !== "AbortError") {
        setCaptureError(err?.message || "Could not start recording.");
      }
    }
  };
  const removeAttachment = (url) => {
    setAttachments((prev) => prev.filter((a) => a.url !== url));
  };
  const capturedContext = (0, import_react6.useMemo)(
    () => existingReport?.capture_context || buildCaptureContext(reportPageUrl, app),
    [existingReport?.capture_context, reportPageUrl, app]
  );
  const isSuperscriptLabels = true;
  const severityOptions = [
    { id: "Critical", label: "Critical" },
    { id: "High", label: "High" },
    { id: "Medium", label: "Medium" },
    { id: "Low", label: "Low" }
  ];
  const statusIcons = {
    Open: { icon: import_fi5.FiAlertCircle, colorClass: "bg-red-100 text-red-800" },
    "In Progress": { icon: import_fi5.FiLoader, colorClass: "bg-blue-100 text-blue-800" },
    "Needs Review": { icon: import_fi5.FiEye, colorClass: "bg-purple-100 text-purple-800" },
    Resolved: { icon: import_fi5.FiCheckCircle, colorClass: "bg-green-100 text-green-800" },
    Closed: { icon: import_fi5.FiArchive, colorClass: "bg-gray-100 text-gray-800" }
  };
  const statusOptions = [
    { id: "Open", label: "Open" },
    { id: "In Progress", label: "In Progress" },
    { id: "Needs Review", label: "Needs Review" },
    { id: "Resolved", label: "Resolved" },
    { id: "Closed", label: "Closed" }
  ];
  const collaboratorOptions = (0, import_react6.useMemo)(
    () => availableCollaborators.map((c) => ({
      id: c.id,
      label: c.label
    })),
    [availableCollaborators]
  );
  const formatCreatedDate = (value) => {
    const createdAt = new Date(value);
    if (Number.isNaN(createdAt.getTime())) return value;
    const monthMap = [
      "Jan.",
      "Feb.",
      "Mar.",
      "Apr.",
      "May",
      "Jun.",
      "Jul.",
      "Aug.",
      "Sep.",
      "Oct.",
      "Nov.",
      "Dec."
    ];
    const month = monthMap[createdAt.getMonth()];
    const day = createdAt.getDate();
    const year = createdAt.getFullYear();
    const hours24 = createdAt.getHours();
    const minutes = String(createdAt.getMinutes()).padStart(2, "0");
    const meridiem = hours24 >= 12 ? "PM" : "AM";
    const hours12 = hours24 % 12 || 12;
    const suffix = day % 10 === 1 && day % 100 !== 11 ? "st" : day % 10 === 2 && day % 100 !== 12 ? "nd" : day % 10 === 3 && day % 100 !== 13 ? "rd" : "th";
    return `${month} ${day}${suffix}, ${year} at ${hours12}:${minutes}${meridiem}.`;
  };
  const resizeDescriptionField = () => {
    const element = descriptionRef.current;
    if (!element) return;
    element.style.height = "auto";
    const nextHeight = Math.max(element.scrollHeight, 120);
    setDescriptionHeight(`${nextHeight}px`);
  };
  const resizeBehaviorField = (element, value, setHeight) => {
    if (!element) return;
    if (!value.trim()) {
      const compact = `${COMPACT_BEHAVIOR_HEIGHT}px`;
      element.style.height = compact;
      setHeight(compact);
      return;
    }
    element.style.height = "auto";
    const nextHeight = Math.max(element.scrollHeight, EXPANDED_BEHAVIOR_MIN_HEIGHT);
    setHeight(`${nextHeight}px`);
  };
  const composePageUrlWithTab = (value) => {
    return normalizePageUrl(value || "");
  };
  const forgeTaskUrl = (0, import_react6.useMemo)(() => {
    if (!existingReport?.id) return null;
    const baseUrl = appLinkStatus?.projectDiscovery?.baseUrl?.trim();
    if (!baseUrl) return null;
    return `${baseUrl.replace(/\/+$/, "")}/tasks/${encodeURIComponent(existingReport.id)}`;
  }, [appLinkStatus?.projectDiscovery?.baseUrl, existingReport?.id]);
  (0, import_react6.useEffect)(() => {
    setReportPageUrl(normalizePageUrl(existingReport?.page_url || pageUrl));
  }, [existingReport?.page_url, pageUrl]);
  (0, import_react6.useEffect)(() => {
    if (!existingReport?.task_list_id && defaultTaskListId && !taskListId) {
      setTaskListId(defaultTaskListId);
    }
  }, [defaultTaskListId, existingReport?.task_list_id, taskListId]);
  (0, import_react6.useEffect)(() => {
    return () => {
      if (copyTimeoutRef.current) window.clearTimeout(copyTimeoutRef.current);
      if (linkCopyTimeoutRef.current) window.clearTimeout(linkCopyTimeoutRef.current);
      if (aiPayloadCopyTimeoutRef.current) window.clearTimeout(aiPayloadCopyTimeoutRef.current);
    };
  }, []);
  (0, import_react6.useEffect)(() => {
    if ((status === "Closed" || status === "Resolved") && !resolvedBy && user?.id) {
      setResolvedBy(user.id);
    }
  }, [status, resolvedBy, user?.id]);
  (0, import_react6.useEffect)(() => {
    resizeDescriptionField();
  }, [description]);
  (0, import_react6.useEffect)(() => {
    resizeBehaviorField(expectedBehaviorRef.current, expectedBehavior, setExpectedBehaviorHeight);
  }, [expectedBehavior]);
  (0, import_react6.useEffect)(() => {
    resizeBehaviorField(actualBehaviorRef.current, actualBehavior, setActualBehaviorHeight);
  }, [actualBehavior]);
  const availableTypes = taskTypes.filter((type) => !selectedTypes.includes(type.id));
  const handleTypeSelect = (typeId) => {
    setSelectedTypes([typeId]);
    setShowTypeDropdown(false);
    setNewTypeName("");
  };
  const handleTypeRemove = (typeId) => {
    setSelectedTypes((prev) => prev.filter((id) => id !== typeId));
  };
  const createTypeFromValue = async (value) => {
    const trimmedValue = value.trim();
    if (!trimmedValue) return;
    const existingType = taskTypes.find(
      (type) => type.name.toLowerCase() === trimmedValue.toLowerCase()
    );
    if (existingType) {
      setSelectedTypes([existingType.id]);
      setNewTypeName("");
      setShowTypeDropdown(false);
      setPendingTypeName(null);
      return;
    }
    const newType = await addTaskType(trimmedValue);
    if (newType) {
      setSelectedTypes([newType.id]);
      setNewTypeName("");
      setShowTypeDropdown(false);
      setPendingTypeName(null);
    }
  };
  const handleTypeKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (pendingTypeName && e.shiftKey) {
        createTypeFromValue(pendingTypeName);
        return;
      }
      const trimmedValue = newTypeName.trim();
      if (!trimmedValue) return;
      const existingType = taskTypes.find(
        (type) => type.name.toLowerCase() === trimmedValue.toLowerCase()
      );
      if (existingType) {
        handleTypeSelect(existingType.id);
        return;
      }
      setPendingTypeName(trimmedValue);
    }
  };
  const isCanonicalUserStoryType = (type) => !!type && type.name.trim().toLowerCase() === USER_STORY_TYPE_NAME.toLowerCase();
  const handleDeleteType = async (typeId, e) => {
    e.stopPropagation();
    const typeToDelete = taskTypes.find((t) => t.id === typeId);
    if (typeToDelete?.is_default) return;
    if (isCanonicalUserStoryType(typeToDelete)) return;
    const success = await deleteTaskType(typeId);
    if (success) {
      setSelectedTypes((prev) => prev.filter((id) => id !== typeId));
    }
  };
  const handleCopyTaskId = async () => {
    if (!existingReport?.id) return;
    try {
      await navigator.clipboard.writeText(existingReport.id);
      setShowCopied(true);
      if (copyTimeoutRef.current) window.clearTimeout(copyTimeoutRef.current);
      copyTimeoutRef.current = window.setTimeout(() => setShowCopied(false), 1200);
    } catch (err) {
      console.error("[DevNotesForm] Failed to copy task id", err);
    }
  };
  const handleCopyLink = async () => {
    if (!existingReport?.id) return;
    try {
      const link = `${window.location.origin}/tasks/${existingReport.id}`;
      await navigator.clipboard.writeText(link);
      setShowLinkCopied(true);
      if (linkCopyTimeoutRef.current) window.clearTimeout(linkCopyTimeoutRef.current);
      linkCopyTimeoutRef.current = window.setTimeout(() => setShowLinkCopied(false), 1200);
    } catch (err) {
      console.error("[DevNotesForm] Failed to copy link", err);
    }
  };
  const handleCopyAiPayload = async () => {
    const typeNames = selectedTypes.map((typeId) => {
      const type = taskTypes.find((item) => item.id === typeId);
      return type?.name || typeId;
    });
    const normalizedPageUrl = normalizePageUrl(composePageUrlWithTab(reportPageUrl));
    const payload = buildAiFixPayload({
      source: "@the-portland-company/devnotes",
      report: {
        id: existingReport?.id || null,
        title: title.trim() || null,
        status: statusValue,
        severity,
        taskListId: taskListId || null,
        types: selectedTypes,
        typeNames,
        approved: existingReport?.approved || false,
        aiReady
      },
      narrative: {
        description: description.trim() || null,
        expectedBehavior: expectedBehavior.trim() || null,
        actualBehavior: actualBehavior.trim() || null,
        aiDescription: aiDescription || null,
        response: existingReport?.response || null
      },
      context: {
        pageUrl: normalizedPageUrl,
        routeLabel: capturedContext?.route_label || deriveRouteLabelFromUrl(normalizedPageUrl),
        xPosition: existingReport?.x_position ?? xPosition,
        yPosition: existingReport?.y_position ?? yPosition,
        targetSelector: existingReport?.target_selector ?? targetSelector ?? null,
        targetRelativeX: existingReport?.target_relative_x ?? targetRelativeX ?? null,
        targetRelativeY: existingReport?.target_relative_y ?? targetRelativeY ?? null,
        captureContext: capturedContext
      },
      workflow: {
        assignedTo: assignedTo || null,
        resolvedBy: resolvedBy || null,
        createdBy: existingReport?.created_by || user.id,
        createdAt: existingReport?.created_at || null,
        updatedAt: existingReport?.updated_at || null
      }
    });
    const copyText = formatAiFixPayloadForCopy(payload);
    try {
      await navigator.clipboard.writeText(copyText);
      setShowAiPayloadCopied(true);
      if (aiPayloadCopyTimeoutRef.current) {
        window.clearTimeout(aiPayloadCopyTimeoutRef.current);
      }
      aiPayloadCopyTimeoutRef.current = window.setTimeout(
        () => setShowAiPayloadCopied(false),
        1400
      );
    } catch (err) {
      console.error("[DevNotesForm] Failed to copy AI payload", err);
    }
  };
  const trimmedDescription = description.trim();
  const trimmedExpectedBehavior = expectedBehavior.trim();
  const trimmedActualBehavior = actualBehavior.trim();
  const statusValue = status || "Open";
  const statusRequired = shouldRequireExplicitStatusSelection(Boolean(existingReport)) && !status;
  const hasDescription = trimmedDescription.length > 0;
  const hasBehavior = trimmedExpectedBehavior.length > 0 || trimmedActualBehavior.length > 0;
  const hasNarrative = hasDescription || hasBehavior;
  const requiresAiBeforeCreate = Boolean(
    aiProvider && !existingReport && !aiDescription && !aiUnavailable
  );
  const missingTaskList = !existingReport && !taskListId;
  const missingType = !existingReport && selectedTypes.length === 0;
  const storyStepsValid = storySteps.some((s) => s.body.trim().length > 0);
  const submitDisabled = useStoryBuilder ? loading || !title.trim() || !storyStepsValid : loading || !hasNarrative || statusRequired;
  const submitTitle = useStoryBuilder ? !title.trim() ? "Add a title before saving" : !storyStepsValid ? "Add at least one step before saving" : "Save user story" : !hasNarrative ? "Add a description, expected behavior, or actual behavior" : missingTaskList ? "Select a task list before saving" : missingType ? "Select at least one type before saving" : statusRequired ? "Select a status before saving" : requiresAiBeforeCreate ? "Save will start AI clarification before creating the task" : existingReport ? "Update" : "Save";
  const aiSeedDescription = hasDescription ? trimmedDescription : hasBehavior ? [trimmedExpectedBehavior, trimmedActualBehavior].filter(Boolean).join("\n") : title.trim();
  const narrativeTabs = [
    { id: "description", label: "Standard Description" },
    { id: "issue-details", label: "Expected Behavior vs Actual" }
  ];
  const saveReport = async (overrides) => {
    const reportData = {
      task_list_id: taskListId,
      page_url: normalizePageUrl(composePageUrlWithTab(reportPageUrl)),
      x_position: xPosition,
      y_position: yPosition,
      target_selector: targetSelector,
      target_relative_x: targetRelativeX,
      target_relative_y: targetRelativeY,
      types: selectedTypes,
      severity,
      title: title.trim(),
      description: overrides?.description ?? trimmedDescription ?? null,
      expected_behavior: trimmedExpectedBehavior || null,
      actual_behavior: trimmedActualBehavior || null,
      response: null,
      status: statusValue,
      assigned_to: assignedTo,
      resolved_by: resolvedBy,
      approved: existingReport?.approved || false,
      ai_ready: overrides?.aiReady ?? aiReady,
      ai_description: overrides?.aiDescription ?? aiDescription,
      attachments: attachments.length ? attachments : null
    };
    let result = null;
    setSubmitError(null);
    setIsSaving(true);
    try {
      if (existingReport) {
        result = await updateTask(existingReport.id, {
          ...reportData,
          capture_context: existingReport.capture_context || capturedContext,
          assigned_to: assignedTo,
          resolved_by: resolvedBy
        });
      } else {
        result = await createTask({
          ...reportData,
          capture_context: capturedContext
        });
      }
    } catch (err) {
      result = null;
      setSubmitError(err?.message || "Failed to save. Please try again.");
    } finally {
      setIsSaving(false);
    }
    if (result) {
      setSubmitError(null);
      onSave(result);
    } else {
      setSubmitError(
        (prev) => prev || "Could not save the task. Please try again, and check that you have access to this project."
      );
    }
  };
  const handleSaveUserStory = async () => {
    setSubmitAttempted(true);
    if (!title.trim()) {
      setSubmitError("Add a title before saving.");
      return;
    }
    const steps = storySteps.filter((s) => s.body.trim());
    if (steps.length === 0) {
      setSubmitError("Add at least one step before saving.");
      return;
    }
    setSubmitError(null);
    setIsSaving(true);
    let result = null;
    try {
      result = await createUserStory({
        title: title.trim(),
        description_md: trimmedDescription || null,
        test_url: normalizePageUrl(composePageUrlWithTab(reportPageUrl)) || null,
        steps: steps.map((s) => ({
          body: s.body.trim(),
          url: s.page_url ?? null,
          page_url: s.page_url ?? null,
          x_position: s.x_position ?? null,
          y_position: s.y_position ?? null,
          target_selector: s.target_selector ?? null
        }))
      });
    } catch (err) {
      result = { error: err?.message || "Failed to save the user story." };
    } finally {
      setIsSaving(false);
    }
    if (isRecordingStory) stopUserStoryRecording();
    if (result && !result.error) {
      setSubmitError(null);
      onSave(void 0);
    } else {
      setSubmitError(result?.error || "Could not save the user story. Please try again.");
    }
  };
  const handleSubmit = async () => {
    if (useStoryBuilder) {
      await handleSaveUserStory();
      return;
    }
    setSubmitAttempted(true);
    if (!title.trim()) {
      setSubmitError("Add a title before saving.");
      return;
    }
    if (!hasNarrative) {
      setSubmitError("Add a description, expected behavior, or actual behavior.");
      return;
    }
    if (!taskListId) {
      setSubmitError("Select a task list before saving.");
      return;
    }
    if (selectedTypes.length === 0) {
      setSubmitError("Select at least one type before saving.");
      return;
    }
    if (statusRequired) {
      setSubmitError("Select a status before saving.");
      return;
    }
    setSubmitError(null);
    if (requiresAiBeforeCreate) {
      setShowAiChat(true);
      return;
    }
    await saveReport();
  };
  const getTypeName = (typeId) => {
    const type = taskTypes.find((t) => t.id === typeId);
    return type?.name || "Unknown";
  };
  const getTaskListName = (listId) => {
    const list = taskLists.find((l) => l.id === listId);
    return list?.name || "";
  };
  const handleTaskListSelect = (listId) => {
    setTaskListId(listId);
    setTaskListSearchTerm("");
    setShowTaskListDropdown(false);
    setPendingTaskListName(null);
  };
  const createTaskListFromValue = async (value) => {
    const trimmedValue = value.trim();
    if (!trimmedValue) return;
    const existingList = taskLists.find(
      (list) => list.name.toLowerCase() === trimmedValue.toLowerCase()
    );
    if (existingList) {
      setTaskListId(existingList.id);
      setTaskListSearchTerm("");
      setShowTaskListDropdown(false);
      setPendingTaskListName(null);
      return;
    }
    const created = await createTaskList(trimmedValue);
    if (created) {
      setTaskListId(created.id);
      setTaskListSearchTerm("");
      setShowTaskListDropdown(false);
      setPendingTaskListName(null);
    }
  };
  const handleTaskListKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (pendingTaskListName && e.shiftKey) {
        createTaskListFromValue(pendingTaskListName);
        return;
      }
      const trimmedValue = taskListSearchTerm.trim();
      if (!trimmedValue) return;
      const existingList = taskLists.find(
        (list) => list.name.toLowerCase() === trimmedValue.toLowerCase()
      );
      if (existingList) {
        handleTaskListSelect(existingList.id);
        return;
      }
      setPendingTaskListName(trimmedValue);
    }
  };
  const StatusIcon = statusIcons[statusValue]?.icon || import_fi5.FiAlertCircle;
  const statusColorClass = statusIcons[statusValue]?.colorClass || "bg-red-100 text-red-800";
  const renderStatusSaveActions = (position) => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "flex items-end gap-2", children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
      SearchableSingleSelect,
      {
        label: "Status",
        options: statusOptions,
        value: status,
        onChange: (value) => setStatus(value ?? null),
        placeholder: "Type to search...",
        isSuperscript: true,
        wrapperClassName: position === "header" ? "w-[240px]" : "w-[260px]",
        minInputWidthClassName: "min-w-[84px]"
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
      "button",
      {
        type: "button",
        className: "p-1.5 rounded bg-blue-600 text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500 disabled:hover:bg-slate-300 self-center",
        onClick: handleSubmit,
        disabled: submitDisabled || isSaving,
        "aria-label": existingReport ? "Update" : "Save",
        title: submitTitle,
        children: loading || isSaving ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(import_fi5.FiSave, { size: 16 })
      }
    )
  ] });
  const saveErrorMessage = submitError || bugReportingError;
  const renderSaveError = () => saveErrorMessage ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
    "p",
    {
      role: "alert",
      className: "mt-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700",
      children: saveErrorMessage
    }
  ) : null;
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { "data-devnotes-ui": true, className: "relative mx-auto w-full min-w-[320px] max-w-[1040px] rounded-3xl border border-slate-200 bg-gradient-to-b from-white via-slate-50/90 to-slate-100 p-4 shadow-[0_24px_90px_rgba(15,23,42,0.14)] md:p-6", children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "mb-5 flex items-start justify-between gap-4", children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "space-y-2", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "flex flex-wrap items-center gap-2", children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "text-base font-semibold text-slate-900 md:text-lg", children: existingReport ? "Edit Task" : "Create Task" }),
          existingReport && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
            "span",
            {
              className: `inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${statusColorClass}`,
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(StatusIcon, { size: 12 }),
                status
              ]
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { className: "max-w-2xl text-sm text-slate-500", children: existingReport ? "Review the report with clearer field grouping, comments, and workflow controls." : "Capture the issue with a clear title, narrative, and workflow context." })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "flex flex-col items-end gap-2 sm:flex-row sm:items-center", children: [
        renderStatusSaveActions("header"),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
          "button",
          {
            type: "button",
            className: ACTION_ICON_BUTTON_CLASS,
            onClick: onCancel,
            "aria-label": "Cancel",
            title: "Cancel",
            children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(import_fi5.FiX, { size: 16 })
          }
        )
      ] })
    ] }),
    existingReport && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "mb-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm shadow-slate-900/5", children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "flex flex-wrap items-center gap-2 text-xs text-slate-600", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1", children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(import_fi5.FiClock, { size: 12, className: "text-slate-400" }),
          "Created by",
          " ",
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "font-medium text-slate-700", children: getFirstName(
            existingReport.creator?.full_name || existingReport.creator?.email || "Unknown"
          ) }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "text-slate-400", children: "on" }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "text-slate-700", children: formatCreatedDate(existingReport.created_at) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
          "button",
          {
            type: "button",
            className: "inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-[11px] text-slate-700 transition hover:border-slate-300 hover:bg-slate-100",
            onClick: handleCopyTaskId,
            title: "Copy task ID",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(import_fi5.FiCopy, { size: 11, className: "text-slate-400" }),
              existingReport.id
            ]
          }
        ),
        forgeTaskUrl && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
          "a",
          {
            href: forgeTaskUrl,
            target: "_blank",
            rel: "noreferrer",
            className: "inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-700 transition hover:border-slate-300 hover:bg-slate-100",
            title: "Open task in Forge",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(import_fi5.FiExternalLink, { size: 12, className: "text-slate-400" }),
              "Open in Forge"
            ]
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
          "button",
          {
            type: "button",
            className: "inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-700 transition hover:border-slate-300 hover:bg-slate-100",
            onClick: handleCopyLink,
            title: "Copy shareable link",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(import_fi5.FiLink2, { size: 12, className: "text-slate-400" }),
              "Copy Link"
            ]
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
          "button",
          {
            type: "button",
            className: "inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-700 transition hover:border-slate-300 hover:bg-slate-100",
            onClick: handleCopyAiPayload,
            title: "Copy AI fix payload",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(import_fi5.FiCopy, { size: 12, className: "text-slate-400" }),
              "Copy AI Payload"
            ]
          }
        )
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "relative mt-2 min-h-4", children: [
        (showCopied || showLinkCopied) && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "absolute left-0 top-0 text-xs font-medium text-slate-500 animate-devnotes-fade-up pointer-events-none", children: showLinkCopied ? "Link copied!" : "Copied!" }),
        showAiPayloadCopied && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "absolute left-0 top-0 text-xs font-medium text-slate-500 animate-devnotes-fade-up pointer-events-none", children: "AI payload copied!" })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "space-y-5", children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { children: /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: isSuperscriptLabels ? "relative" : "", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("label", { className: floatingLabelClass(isSuperscriptLabels), children: [
          "Title ",
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "text-rose-500", children: "*" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
          "input",
          {
            type: "text",
            className: `${FIELD_SURFACE_CLASS} ${CONTROL_INPUT_CLASS}`,
            placeholder: "Brief description of the issue",
            value: title,
            onChange: (e) => setTitle(e.target.value)
          }
        )
      ] }) }),
      useStoryBuilder ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
        DevNotesStoryStepsBuilder,
        {
          steps: storySteps,
          onChange: setStorySteps,
          canRecord: canRecordUserStory,
          isRecording: isRecordingStory,
          onStartRecording: startUserStoryRecording,
          onStopRecording: stopUserStoryRecording,
          isSuperscriptLabels,
          fieldSurfaceClass: FIELD_SURFACE_CLASS,
          controlInputClass: CONTROL_INPUT_CLASS,
          floatingLabelClass,
          showError: submitAttempted
        }
      ) : /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "mb-4", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white p-1 shadow-sm shadow-slate-900/5", children: narrativeTabs.map((tab) => {
          const isActive = activeNarrativeTab === tab.id;
          return /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
            "button",
            {
              type: "button",
              className: `rounded-full px-4 py-1.5 text-sm font-medium transition ${isActive ? "bg-slate-900 text-white shadow-sm" : "bg-transparent text-slate-500 hover:text-slate-700"}`,
              onClick: () => setActiveNarrativeTab(tab.id),
              "aria-pressed": isActive,
              children: tab.label
            },
            tab.id
          );
        }) }) }),
        activeNarrativeTab === "description" ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "space-y-4", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: isSuperscriptLabels ? "relative" : "", children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("label", { className: floatingLabelClass(isSuperscriptLabels), children: "Description" }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
            "textarea",
            {
              ref: descriptionRef,
              className: `${FIELD_SURFACE_CLASS} ${CONTROL_TEXTAREA_CLASS}`,
              placeholder: "Detailed description (optional)",
              value: description,
              onChange: (e) => setDescription(e.target.value),
              onInput: resizeDescriptionField,
              rows: 5,
              style: { minHeight: "120px", height: descriptionHeight }
            }
          )
        ] }) }) : /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "space-y-4", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "grid grid-cols-1 gap-4 md:grid-cols-2", children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: isSuperscriptLabels ? "relative" : "", children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("label", { className: floatingLabelClass(isSuperscriptLabels), children: "Expected Behavior" }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
              "textarea",
              {
                ref: expectedBehaviorRef,
                className: `${FIELD_SURFACE_CLASS} ${CONTROL_TEXTAREA_CLASS}`,
                placeholder: "What should have happened?",
                value: expectedBehavior,
                onChange: (e) => setExpectedBehavior(e.target.value),
                onInput: (e) => resizeBehaviorField(
                  e.currentTarget,
                  e.currentTarget.value,
                  setExpectedBehaviorHeight
                ),
                rows: 2,
                style: {
                  minHeight: `${COMPACT_BEHAVIOR_HEIGHT}px`,
                  height: expectedBehaviorHeight
                }
              }
            )
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: isSuperscriptLabels ? "relative" : "", children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("label", { className: floatingLabelClass(isSuperscriptLabels), children: "Actual Behavior" }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
              "textarea",
              {
                ref: actualBehaviorRef,
                className: `${FIELD_SURFACE_CLASS} ${CONTROL_TEXTAREA_CLASS}`,
                placeholder: "What actually happened?",
                value: actualBehavior,
                onChange: (e) => setActualBehavior(e.target.value),
                onInput: (e) => resizeBehaviorField(
                  e.currentTarget,
                  e.currentTarget.value,
                  setActualBehaviorHeight
                ),
                rows: 2,
                style: {
                  minHeight: `${COMPACT_BEHAVIOR_HEIGHT}px`,
                  height: actualBehaviorHeight
                }
              }
            )
          ] })
        ] }) }),
        submitAttempted && !hasNarrative && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { className: "mt-3 text-xs font-medium text-rose-600", children: "Add a description, expected behavior, or actual behavior." })
      ] }),
      showAiChat && aiProvider && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
        AiDescriptionChat,
        {
          initialDescription: aiSeedDescription,
          context: {
            title,
            page_url: normalizePageUrl(reportPageUrl),
            route_label: capturedContext?.route_label || deriveRouteLabelFromUrl(reportPageUrl),
            severity,
            types: selectedTypes,
            target_selector: targetSelector ?? void 0,
            expected_behavior: expectedBehavior || void 0,
            actual_behavior: actualBehavior || void 0,
            capture_context: capturedContext || void 0
          },
          aiProvider,
          onAccept: async (refined) => {
            setDescription(refined);
            setAiDescription(refined);
            setAiReady(true);
            setShowAiChat(false);
            if (!existingReport) {
              await saveReport({
                description: refined,
                aiDescription: refined,
                aiReady: true
              });
            }
          },
          onSaveWithoutAi: async () => {
            setAiUnavailable(true);
            setShowAiChat(false);
            if (!existingReport) {
              await saveReport({ aiReady: false });
            }
          },
          onUserResponded: () => setAiReady(true),
          onCancel: () => setShowAiChat(false)
        }
      ),
      aiDescription && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("section", { className: "rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4 shadow-sm shadow-emerald-900/5", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "flex items-center justify-between gap-3", children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "text-[11px] font-semibold uppercase tracking-[0.18em] text-emerald-700", children: "AI-Reviewed Description" }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
            "button",
            {
              type: "button",
              className: "text-xs font-medium text-rose-600 transition hover:text-rose-700",
              onClick: () => {
                setAiDescription(null);
                setAiReady(false);
              },
              children: "Remove"
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { className: "mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-800", children: aiDescription }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "mt-3 flex items-center justify-end", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
          "button",
          {
            type: "button",
            className: "inline-flex items-center gap-1 rounded-full border border-violet-200 bg-white px-3 py-1.5 text-xs font-medium text-violet-700 transition hover:border-violet-300 hover:bg-violet-50",
            onClick: handleCopyAiPayload,
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(import_fi5.FiCopy, { size: 12 }),
              "Copy AI Fix Payload"
            ]
          }
        ) }),
        showAiPayloadCopied && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { className: "mt-2 text-right text-xs font-medium text-violet-700", children: "AI payload copied!" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("section", { className: SECTION_CARD_CLASS, children: /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: isSuperscriptLabels ? "relative" : "", children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("label", { className: floatingLabelClass(isSuperscriptLabels), children: "Type" }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "relative", children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: `${FIELD_SURFACE_CLASS} flex flex-wrap items-center gap-1.5 px-3 py-2`, children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(import_fi5.FiSearch, { size: 14, className: "shrink-0 text-slate-400" }),
              selectedTypes.map((typeId) => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
                "span",
                {
                  className: "inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700",
                  children: [
                    getTypeName(typeId),
                    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
                      "button",
                      {
                        type: "button",
                        className: "ml-0.5 text-slate-400 transition hover:text-slate-700",
                        onClick: () => handleTypeRemove(typeId),
                        children: "\xD7"
                      }
                    )
                  ]
                },
                typeId
              )),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
                "input",
                {
                  ref: typeInputRef,
                  type: "text",
                  className: "flex-1 min-w-[120px] dn-flat-input !border-0 !bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400",
                  placeholder: "Type to search or add...",
                  value: newTypeName,
                  onChange: (e) => {
                    setPendingTypeName(null);
                    setNewTypeName(e.target.value);
                    setShowTypeDropdown(true);
                  },
                  onFocus: () => setShowTypeDropdown(true),
                  onBlur: () => setTimeout(() => setShowTypeDropdown(false), 200),
                  onKeyDown: handleTypeKeyDown
                }
              )
            ] }),
            showTypeDropdown && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "absolute left-0 right-0 top-[calc(100%+6px)] z-20 max-h-[220px] overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-900/10", children: [
              availableTypes.filter(
                (type) => type.name.toLowerCase().includes(newTypeName.toLowerCase())
              ).map((type) => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
                "div",
                {
                  className: "flex items-center justify-between px-3 py-2.5 cursor-pointer transition hover:bg-slate-50",
                  onMouseDown: () => handleTypeSelect(type.id),
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "text-sm text-slate-700", children: type.name }),
                    !type.is_default && !isCanonicalUserStoryType(type) && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
                      "button",
                      {
                        type: "button",
                        className: "rounded-full p-1 text-rose-500 transition hover:bg-rose-50 hover:text-rose-700",
                        "aria-label": "Delete type",
                        onMouseDown: (e) => handleDeleteType(type.id, e),
                        children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(import_fi5.FiTrash2, { size: 12 })
                      }
                    )
                  ]
                },
                type.id
              )),
              newTypeName.trim() && !taskTypes.some(
                (t) => t.name.toLowerCase() === newTypeName.trim().toLowerCase()
              ) && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
                "div",
                {
                  className: "cursor-pointer border-t border-slate-100 bg-slate-50 px-3 py-2.5 text-sm text-violet-700 transition hover:bg-violet-50",
                  onMouseDown: () => setPendingTypeName(newTypeName.trim()),
                  children: [
                    '+ Queue "',
                    newTypeName.trim(),
                    '" for approval'
                  ]
                }
              ),
              availableTypes.length === 0 && !newTypeName.trim() && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "px-3 py-2.5 text-sm text-slate-500", children: "No more types available" })
            ] }),
            pendingTypeName && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "absolute left-0 top-[calc(100%+8px)] z-30 rounded-2xl border border-amber-200 bg-white p-3 shadow-xl shadow-slate-900/10", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "flex flex-col gap-3", children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("p", { className: "text-xs font-medium text-slate-700", children: [
                'Add "',
                pendingTypeName,
                '"? Press Shift+Enter or approve.'
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "flex justify-end gap-2", children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
                  "button",
                  {
                    type: "button",
                    className: "rounded-full border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50",
                    onClick: () => setPendingTypeName(null),
                    children: "Cancel"
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
                  "button",
                  {
                    type: "button",
                    className: "rounded-full border border-amber-300 bg-amber-400 px-3 py-1.5 text-xs font-medium text-slate-900 transition hover:bg-amber-500",
                    onClick: () => createTypeFromValue(pendingTypeName),
                    children: "Approve"
                  }
                )
              ] })
            ] }) })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
          SearchableSingleSelect,
          {
            label: "Severity",
            options: severityOptions,
            value: severity,
            onChange: (value) => {
              if (!value) return;
              setSeverity(value);
            },
            placeholder: "Search severity...",
            isSuperscript: isSuperscriptLabels
          }
        ),
        isAdmin && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: isSuperscriptLabels ? "relative" : "", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "space-y-3", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
          SearchableSingleSelect,
          {
            label: "Assignee",
            options: [{ id: "", label: "Unassigned" }, ...collaboratorOptions],
            value: assignedTo ?? "",
            onChange: (value) => setAssignedTo(value || null),
            placeholder: "Search assignee...",
            isSuperscript: isSuperscriptLabels
          }
        ) }) }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: isSuperscriptLabels ? "relative" : "", children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("label", { className: floatingLabelClass(isSuperscriptLabels), children: "Task List" }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "relative", children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: `${FIELD_SURFACE_CLASS} flex flex-wrap items-center gap-1.5 px-3 py-2`, children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(import_fi5.FiSearch, { size: 14, className: "shrink-0 text-slate-400" }),
              taskListId && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700", children: [
                getTaskListName(taskListId),
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
                  "button",
                  {
                    type: "button",
                    className: "ml-0.5 text-slate-400 transition hover:text-slate-700",
                    onClick: () => setTaskListId(""),
                    children: "\xD7"
                  }
                )
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
                "input",
                {
                  ref: taskListInputRef,
                  type: "text",
                  className: "flex-1 min-w-[120px] dn-flat-input !border-0 !bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400",
                  placeholder: "Type to search or add...",
                  value: taskListSearchTerm,
                  onChange: (e) => {
                    setPendingTaskListName(null);
                    setTaskListSearchTerm(e.target.value);
                    setShowTaskListDropdown(true);
                  },
                  onFocus: () => setShowTaskListDropdown(true),
                  onBlur: () => setTimeout(() => setShowTaskListDropdown(false), 200),
                  onKeyDown: handleTaskListKeyDown
                }
              )
            ] }),
            showTaskListDropdown && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "absolute left-0 right-0 top-[calc(100%+6px)] z-20 max-h-[220px] overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-900/10", children: [
              taskLists.filter(
                (list) => list.name.toLowerCase().includes(taskListSearchTerm.toLowerCase())
              ).map((list) => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
                "div",
                {
                  className: `flex items-center justify-between px-3 py-2.5 cursor-pointer transition hover:bg-slate-50 ${list.id === taskListId ? "bg-slate-50" : ""}`,
                  onMouseDown: () => handleTaskListSelect(list.id),
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
                      "span",
                      {
                        className: `text-sm text-slate-700 ${list.id === taskListId ? "font-medium" : ""}`,
                        children: list.name
                      }
                    ),
                    list.is_default && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500", children: "Default" })
                  ]
                },
                list.id
              )),
              taskListSearchTerm.trim() && !taskLists.some(
                (list) => list.name.toLowerCase() === taskListSearchTerm.trim().toLowerCase()
              ) && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
                "div",
                {
                  className: "cursor-pointer border-t border-slate-100 bg-slate-50 px-3 py-2.5 text-sm text-violet-700 transition hover:bg-violet-50",
                  onMouseDown: () => setPendingTaskListName(taskListSearchTerm.trim()),
                  children: [
                    '+ Queue "',
                    taskListSearchTerm.trim(),
                    '" for approval'
                  ]
                }
              ),
              taskLists.length === 0 && !taskListSearchTerm.trim() && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "px-3 py-2.5 text-sm text-slate-500", children: "No task lists available" })
            ] }),
            pendingTaskListName && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "absolute left-0 top-[calc(100%+8px)] z-30 rounded-2xl border border-amber-200 bg-white p-3 shadow-xl shadow-slate-900/10", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "flex flex-col gap-3", children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("p", { className: "text-xs font-medium text-slate-700", children: [
                'Add "',
                pendingTaskListName,
                '"? Press Shift+Enter or approve.'
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "flex justify-end gap-2", children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
                  "button",
                  {
                    type: "button",
                    className: "rounded-full border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50",
                    onClick: () => setPendingTaskListName(null),
                    children: "Cancel"
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
                  "button",
                  {
                    type: "button",
                    className: "rounded-full border border-amber-300 bg-amber-400 px-3 py-1.5 text-xs font-medium text-slate-900 transition hover:bg-amber-500",
                    onClick: () => createTaskListFromValue(pendingTaskListName),
                    children: "Approve"
                  }
                )
              ] })
            ] }) })
          ] })
        ] }),
        (() => {
          const showResolvedBy = Boolean(existingReport) && (statusValue === "Closed" || statusValue === "Resolved") && isAdmin;
          return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "grid grid-cols-1 gap-4 md:grid-cols-2", children: [
            showResolvedBy && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
              SearchableSingleSelect,
              {
                label: "Resolved By",
                options: [{ id: "", label: "Not Set" }, ...collaboratorOptions],
                value: resolvedBy ?? "",
                onChange: (value) => setResolvedBy(value || null),
                placeholder: "Search resolver...",
                isSuperscript: isSuperscriptLabels
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: `${isSuperscriptLabels ? "relative" : ""} ${showResolvedBy ? "" : "md:col-span-2"}`, children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("label", { className: floatingLabelClass(isSuperscriptLabels), children: "Page URL" }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: FIELD_SURFACE_CLASS, children: /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "relative flex items-center", children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
                  "input",
                  {
                    type: "text",
                    className: `w-full border-0 bg-transparent py-2 pl-3 pr-10 text-sm text-slate-900 outline-none placeholder:text-slate-400 ${!existingReport ? "cursor-not-allowed text-slate-500" : ""}`,
                    value: reportPageUrl,
                    onChange: (e) => setReportPageUrl(e.target.value),
                    readOnly: !existingReport
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
                  "a",
                  {
                    href: composePageUrlWithTab(reportPageUrl),
                    target: "_blank",
                    rel: "noreferrer",
                    className: "absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700",
                    title: "Open in new tab",
                    children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(import_fi5.FiExternalLink, { size: 14 })
                  }
                )
              ] }) })
            ] })
          ] });
        })()
      ] }) }),
      existingReport && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(DevNotesDiscussion, { report: existingReport }) }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "flex flex-col-reverse gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:items-center sm:justify-between", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "relative flex flex-wrap items-center gap-3", children: existingReport && (onDelete || onArchive) ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(import_jsx_runtime6.Fragment, { children: [
          onArchive && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
            "button",
            {
              type: "button",
              className: ACTION_ICON_BUTTON_CLASS,
              onClick: () => setPendingDestructiveAction("archive"),
              disabled: loading,
              "aria-label": "Archive",
              title: "Archive",
              children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(import_fi5.FiArchive, { size: 16 })
            }
          ),
          onDelete && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
            "button",
            {
              type: "button",
              className: `${ACTION_ICON_BUTTON_CLASS} text-rose-500 hover:text-rose-700`,
              onClick: () => setPendingDestructiveAction("delete"),
              disabled: loading,
              "aria-label": "Delete",
              title: "Delete",
              children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(import_fi5.FiTrash2, { size: 16 })
            }
          ),
          pendingDestructiveAction && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "absolute bottom-[calc(100%+8px)] left-0 z-30 min-w-[260px] rounded-2xl border border-slate-200 bg-white p-3 shadow-xl shadow-slate-900/10", children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { className: "text-sm text-slate-800", children: pendingDestructiveAction === "delete" ? "Delete this dev note permanently?" : "Archive this dev note by setting its status to Closed?" }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "mt-3 flex justify-end gap-2", children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
                "button",
                {
                  type: "button",
                  className: "rounded-full border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50",
                  onClick: () => setPendingDestructiveAction(null),
                  children: "Cancel"
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
                "button",
                {
                  type: "button",
                  className: `rounded-full px-3 py-1.5 text-xs font-medium text-white transition ${pendingDestructiveAction === "delete" ? "bg-rose-500 hover:bg-rose-600" : "bg-slate-700 hover:bg-slate-800"}`,
                  onClick: async () => {
                    const action = pendingDestructiveAction;
                    setPendingDestructiveAction(null);
                    if (action === "delete") {
                      await onDelete?.();
                      return;
                    }
                    await onArchive?.();
                  },
                  children: pendingDestructiveAction === "delete" ? "Delete" : "Archive"
                }
              )
            ] })
          ] })
        ] }) : null }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "flex items-center gap-2", children: renderStatusSaveActions("footer") })
      ] }),
      proofCaptureEnabled && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "mt-3 border-t border-slate-200 pt-3", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "flex items-center gap-2 flex-wrap", children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "text-xs font-medium text-slate-500", children: "Proof" }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
            "button",
            {
              type: "button",
              onClick: handleScreenshot,
              disabled: captureBusy !== null || recorder !== null,
              className: "inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-slate-300 text-xs text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed",
              title: "Capture a screenshot of a screen, window, or tab",
              children: [
                captureBusy === "screenshot" ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(import_fi5.FiLoader, { size: 13, className: "animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(import_fi5.FiCamera, { size: 13 }),
                "Screenshot"
              ]
            }
          ),
          isRecordingSupported() && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
            "button",
            {
              type: "button",
              onClick: handleToggleRecording,
              disabled: captureBusy !== null,
              className: `inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border text-xs disabled:opacity-50 disabled:cursor-not-allowed ${recorder ? "border-red-300 text-red-700 hover:bg-red-50" : "border-slate-300 text-slate-700 hover:bg-slate-50"}`,
              title: recorder ? "Stop recording and attach" : "Record your screen and attach",
              children: [
                recorder ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(import_fi5.FiSquare, { size: 13 }) : /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(import_fi5.FiVideo, { size: 13 }),
                recorder ? "Stop recording" : "Record"
              ]
            }
          ),
          captureBusy === "upload" && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "inline-flex items-center gap-1 text-xs text-slate-500", children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(import_fi5.FiLoader, { size: 12, className: "animate-spin" }),
            " Uploading\u2026"
          ] })
        ] }),
        captureError && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { className: "mt-1 text-xs text-red-600", children: captureError }),
        attachments.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("ul", { className: "mt-2 space-y-1", children: attachments.map((a) => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
          "li",
          {
            className: "flex items-center justify-between gap-2 text-xs text-slate-600 bg-slate-50 rounded px-2 py-1",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
                "a",
                {
                  href: a.url,
                  target: "_blank",
                  rel: "noreferrer",
                  className: "truncate hover:underline",
                  children: a.name
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
                "button",
                {
                  type: "button",
                  onClick: () => removeAttachment(a.url),
                  className: "text-slate-400 hover:text-red-600 shrink-0",
                  "aria-label": `Remove ${a.name}`,
                  title: "Remove",
                  children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(import_fi5.FiX, { size: 13 })
                }
              )
            ]
          },
          a.url
        )) })
      ] }),
      renderSaveError(),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "mt-2 text-right text-[10px] font-medium tracking-wide text-slate-400", children: [
        "DevNotes v",
        DEVNOTES_VERSION
      ] })
    ] })
  ] });
}

// src/DevNotesDot.tsx
var import_react8 = require("react");
var import_fi6 = require("react-icons/fi");

// src/hooks/useBugReportPosition.ts
var import_react7 = require("react");
var subscribers = /* @__PURE__ */ new Set();
var cleanupGlobalListeners = null;
var rafId = null;
var schedulePositionUpdate = () => {
  if (typeof window === "undefined") return;
  if (rafId !== null) return;
  rafId = window.requestAnimationFrame(() => {
    rafId = null;
    subscribers.forEach((subscriber) => {
      try {
        subscriber();
      } catch {
      }
    });
  });
};
var ensureGlobalListeners = () => {
  if (cleanupGlobalListeners || typeof window === "undefined" || typeof document === "undefined") {
    return;
  }
  const handleUpdate = () => {
    schedulePositionUpdate();
  };
  const observer = new MutationObserver(handleUpdate);
  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
  window.addEventListener("resize", handleUpdate);
  window.addEventListener("scroll", handleUpdate, true);
  document.addEventListener("scroll", handleUpdate, true);
  cleanupGlobalListeners = () => {
    window.removeEventListener("resize", handleUpdate);
    window.removeEventListener("scroll", handleUpdate, true);
    document.removeEventListener("scroll", handleUpdate, true);
    observer.disconnect();
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    cleanupGlobalListeners = null;
  };
};
var subscribeToPositionUpdates = (subscriber) => {
  subscribers.add(subscriber);
  ensureGlobalListeners();
  return () => {
    subscribers.delete(subscriber);
    if (subscribers.size === 0 && cleanupGlobalListeners) {
      cleanupGlobalListeners();
    }
  };
};
var useBugReportPosition = (report) => {
  const calculate = (0, import_react7.useCallback)(() => {
    if (!report) return null;
    return resolveBugReportCoordinates(report);
  }, [report]);
  const [position, setPosition] = (0, import_react7.useState)(() => calculate());
  (0, import_react7.useEffect)(() => {
    setPosition(calculate());
  }, [calculate]);
  (0, import_react7.useEffect)(() => {
    if (!report) return void 0;
    return subscribeToPositionUpdates(() => {
      setPosition(calculate());
    });
  }, [report, calculate]);
  return position;
};

// src/DevNotesDot.tsx
var import_jsx_runtime7 = require("react/jsx-runtime");
var statusConfig = {
  Open: { color: "red", bgClass: "bg-red-500", bgHoverClass: "bg-red-600", icon: import_fi6.FiAlertCircle },
  "In Progress": { color: "blue", bgClass: "bg-blue-500", bgHoverClass: "bg-blue-600", icon: import_fi6.FiLoader },
  "Needs Review": { color: "purple", bgClass: "bg-purple-500", bgHoverClass: "bg-purple-600", icon: import_fi6.FiEye },
  Resolved: { color: "green", bgClass: "bg-green-500", bgHoverClass: "bg-green-600", icon: import_fi6.FiCheckCircle },
  Closed: { color: "gray", bgClass: "bg-gray-500", bgHoverClass: "bg-gray-600", icon: import_fi6.FiArchive }
};
var severityBadgeColors = {
  Critical: "bg-red-100 text-red-800",
  High: "bg-orange-100 text-orange-800",
  Medium: "bg-yellow-100 text-yellow-800",
  Low: "bg-green-100 text-green-800"
};
var MIN_DRAG_DISTANCE = 5;
var DEFAULT_DOT_Z_INDEX = 9998;
var resolveAttachedElementZIndex = (selector) => {
  if (!selector || typeof document === "undefined" || typeof window === "undefined") return null;
  const targetElement = document.querySelector(selector);
  if (!targetElement) return null;
  let currentElement = targetElement;
  while (currentElement && currentElement !== document.body && currentElement !== document.documentElement) {
    const computed = window.getComputedStyle(currentElement).zIndex;
    if (computed !== "auto") {
      const parsed = Number.parseInt(computed, 10);
      if (!Number.isNaN(parsed)) {
        return parsed;
      }
    }
    currentElement = currentElement.parentElement;
  }
  return 0;
};
function DevNotesDot({ report }) {
  const { deleteTask, taskTypes, updateTask, compensate } = useDevNotes();
  const [isFormOpen, setIsFormOpen] = (0, import_react8.useState)(false);
  const [isDragging, setIsDragging] = (0, import_react8.useState)(false);
  const [dragPosition, setDragPosition] = (0, import_react8.useState)(null);
  const [pendingMove, setPendingMove] = (0, import_react8.useState)(null);
  const [showTooltip, setShowTooltip] = (0, import_react8.useState)(false);
  const dragStartRef = (0, import_react8.useRef)(null);
  const didDragRef = (0, import_react8.useRef)(false);
  const dotRef = (0, import_react8.useRef)(null);
  const handleDelete = async () => {
    const success = await deleteTask(report.id);
    if (success) {
      setIsFormOpen(false);
    }
  };
  const getTypeNames = (0, import_react8.useCallback)(() => {
    return report.types.map((typeId) => {
      const type = taskTypes.find((t) => t.id === typeId);
      return type?.name || "Unknown";
    }).join(", ");
  }, [report.types, taskTypes]);
  const persistPosition = (0, import_react8.useCallback)(
    async (clientX, clientY) => {
      const payload = calculateBugPositionFromPoint({
        clientX,
        clientY,
        elementsToIgnore: [dotRef.current]
      });
      await updateTask(report.id, {
        x_position: payload.x,
        y_position: payload.y,
        target_selector: payload.targetSelector,
        target_relative_x: payload.targetRelativeX,
        target_relative_y: payload.targetRelativeY,
        page_url: normalizePageUrl(`${window.location.pathname}${window.location.search}`)
      });
    },
    [report.id, updateTask]
  );
  const anchoredPosition = useBugReportPosition(report);
  const resolvedPosition = anchoredPosition ?? resolveBugReportCoordinates(report);
  const handleDragStart = (0, import_react8.useCallback)(
    (event) => {
      event.preventDefault();
      event.stopPropagation();
      didDragRef.current = false;
      const currentPosition = dragPosition || resolvedPosition;
      if (!currentPosition) return;
      dragStartRef.current = {
        x: event.clientX,
        y: event.clientY,
        dotX: currentPosition.x,
        dotY: currentPosition.y,
        hasMoved: false
      };
      setIsDragging(true);
      setDragPosition(currentPosition);
    },
    [dragPosition, resolvedPosition]
  );
  const handleDragMove = (0, import_react8.useCallback)(
    (event) => {
      if (!isDragging || !dragStartRef.current) return;
      const deltaX = event.clientX - dragStartRef.current.x;
      const deltaY = event.clientY - dragStartRef.current.y;
      if (!dragStartRef.current.hasMoved && Math.sqrt(deltaX * deltaX + deltaY * deltaY) > MIN_DRAG_DISTANCE) {
        dragStartRef.current.hasMoved = true;
      }
      setDragPosition({
        x: dragStartRef.current.dotX + deltaX,
        y: dragStartRef.current.dotY + deltaY
      });
    },
    [isDragging]
  );
  const handleDragEnd = (0, import_react8.useCallback)(
    (event) => {
      if (!isDragging || !dragStartRef.current) return;
      const hasMoved = dragStartRef.current.hasMoved;
      didDragRef.current = hasMoved;
      setIsDragging(false);
      dragStartRef.current = null;
      if (hasMoved && event) {
        setPendingMove({ clientX: event.clientX, clientY: event.clientY });
      } else {
        setDragPosition(null);
        if (!pendingMove) {
          setIsFormOpen(true);
        }
      }
    },
    [isDragging, pendingMove]
  );
  const confirmMove = (0, import_react8.useCallback)(async () => {
    if (!pendingMove) return;
    await persistPosition(pendingMove.clientX, pendingMove.clientY);
    setPendingMove(null);
    setDragPosition(null);
  }, [pendingMove, persistPosition]);
  const cancelMove = (0, import_react8.useCallback)(() => {
    setPendingMove(null);
    setDragPosition(null);
  }, []);
  (0, import_react8.useEffect)(() => {
    if (!isDragging) return void 0;
    window.addEventListener("mousemove", handleDragMove);
    window.addEventListener("mouseup", handleDragEnd);
    return () => {
      window.removeEventListener("mousemove", handleDragMove);
      window.removeEventListener("mouseup", handleDragEnd);
    };
  }, [isDragging, handleDragMove, handleDragEnd]);
  if (!resolvedPosition && !dragPosition) {
    return null;
  }
  const displayPosition = dragPosition || resolvedPosition;
  const attachedElementZIndex = resolveAttachedElementZIndex(report.target_selector);
  const dotZIndex = attachedElementZIndex !== null ? attachedElementZIndex + 1 : DEFAULT_DOT_Z_INDEX;
  const config = statusConfig[report.status] || statusConfig.Open;
  const StatusIcon = config.icon;
  const handleKeyDown = (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setIsFormOpen(true);
    }
  };
  const creatorName = report.creator?.full_name || report.creator?.email || report.created_by || "Unknown";
  const descriptionPreview = report.description?.trim() || "No description provided.";
  const createdLabel = new Date(report.created_at).toLocaleString();
  const needsApproval = !report.approved && !report.ai_ready;
  const compensated = compensate(displayPosition.x, displayPosition.y);
  return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(import_jsx_runtime7.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
      "div",
      {
        "data-devnotes-ui": true,
        className: "group",
        style: {
          position: "absolute",
          left: `${compensated.x}px`,
          top: `${compensated.y}px`,
          transform: "translate(-50%, -50%)",
          zIndex: isDragging ? dotZIndex + 1 : dotZIndex
        },
        onMouseEnter: () => !isFormOpen && !isDragging && setShowTooltip(true),
        onMouseLeave: () => setShowTooltip(false),
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
            "div",
            {
              ref: dotRef,
              className: `${isDragging ? `${config.bgHoverClass} w-8 h-8` : `${config.bgClass} w-6 h-6`} rounded-full border-[3px] border-white flex items-center justify-center transition-all duration-150 ${isDragging ? "shadow-[0_4px_16px_rgba(0,0,0,0.4)] cursor-grabbing" : "shadow-[0_2px_8px_rgba(0,0,0,0.3)] cursor-pointer hover:scale-[1.2] hover:shadow-[0_4px_12px_rgba(0,0,0,0.4)]"}`,
              onMouseDown: handleDragStart,
              onClick: (event) => {
                event.preventDefault();
                event.stopPropagation();
                if (didDragRef.current) {
                  didDragRef.current = false;
                  return;
                }
                if (pendingMove) return;
                setIsFormOpen(true);
              },
              onKeyDown: handleKeyDown,
              tabIndex: 0,
              role: "button",
              children: [
                isDragging ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(import_fi6.FiMove, { color: "white", size: 14 }) : /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(StatusIcon, { color: "white", size: 12 }),
                needsApproval && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "absolute -top-2 -right-2 text-base font-bold text-orange-500 pointer-events-none leading-none", children: "*" })
              ]
            }
          ),
          showTooltip && !pendingMove && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-[280px] bg-gray-800 text-white rounded-lg p-3 shadow-xl z-[2147483647] pointer-events-none", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "font-bold text-sm mb-1", children: report.title }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "flex items-center gap-2 mb-1 flex-wrap", children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: `text-xs px-1.5 py-0.5 rounded ${severityBadgeColors[report.severity] || "bg-gray-100 text-gray-800"}`, children: report.severity }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: `text-xs px-1.5 py-0.5 rounded flex items-center gap-1 ${config.color === "red" ? "bg-red-100 text-red-800" : config.color === "blue" ? "bg-blue-100 text-blue-800" : config.color === "purple" ? "bg-purple-100 text-purple-800" : config.color === "green" ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}`, children: [
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(StatusIcon, { size: 10 }),
                report.status
              ] }),
              report.approved && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "text-xs px-1.5 py-0.5 rounded bg-green-100 text-green-800", children: "Approved" }),
              report.ai_ready && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "text-xs px-1.5 py-0.5 rounded bg-purple-100 text-purple-800", children: "AI Ready" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "text-xs text-gray-300", children: getTypeNames() }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "text-xs text-gray-200 mt-2", children: descriptionPreview }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "text-xs text-gray-300 mt-2", children: [
              "Created by ",
              creatorName,
              " on ",
              createdLabel
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "text-xs text-gray-400 mt-1", children: "Click to view/edit or drag to reposition" }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-800" })
          ] }),
          pendingMove && !isDragging && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "absolute top-full left-1/2 -translate-x-1/2 mt-2 flex gap-1.5", style: { pointerEvents: "auto" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
              "button",
              {
                className: "w-8 h-8 rounded-full bg-green-500 hover:bg-green-600 flex items-center justify-center shadow-lg border-2 border-white cursor-pointer transition-colors",
                onClick: (e) => {
                  e.stopPropagation();
                  confirmMove();
                },
                title: "Confirm new position",
                children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(import_fi6.FiCheck, { color: "white", size: 14 })
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
              "button",
              {
                className: "w-8 h-8 rounded-full bg-red-500 hover:bg-red-600 flex items-center justify-center shadow-lg border-2 border-white cursor-pointer transition-colors",
                onClick: (e) => {
                  e.stopPropagation();
                  cancelMove();
                },
                title: "Cancel move",
                children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(import_fi6.FiX, { color: "white", size: 14 })
              }
            )
          ] })
        ]
      }
    ),
    isFormOpen && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(import_jsx_runtime7.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
        "div",
        {
          "data-devnotes-ui": true,
          style: { position: "absolute", inset: 0, background: "rgba(0,0,0,0.3)", zIndex: 9998, pointerEvents: "auto" },
          onClick: () => setIsFormOpen(false)
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { "data-devnotes-ui": true, style: { position: "absolute", inset: 0, zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none", padding: 16 }, children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "pointer-events-auto max-h-[calc(100vh-32px)] overflow-y-auto rounded-lg bg-white shadow-xl", "data-bug-form": true, children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
        DevNotesForm,
        {
          pageUrl: report.page_url,
          xPosition: report.x_position,
          yPosition: report.y_position,
          targetSelector: report.target_selector ?? null,
          targetRelativeX: report.target_relative_x ?? null,
          targetRelativeY: report.target_relative_y ?? null,
          existingReport: report,
          onSave: () => setIsFormOpen(false),
          onCancel: () => setIsFormOpen(false),
          onDelete: handleDelete
        }
      ) }) })
    ] })
  ] });
}

// src/DevNotesStepDot.tsx
var import_react9 = require("react");
var import_jsx_runtime8 = require("react/jsx-runtime");
function stepColor(index) {
  const lightness = Math.min(42 + (index - 1) * 7, 74);
  return `hsl(214, 84%, ${lightness}%)`;
}
function resolvePosition(dot) {
  if (dot.x_position == null || dot.y_position == null) return null;
  if (typeof document !== "undefined" && dot.target_selector) {
    let element = null;
    try {
      element = document.querySelector(dot.target_selector);
    } catch {
      element = null;
    }
    if (element && isElementVisible(element)) {
      const rect = element.getBoundingClientRect();
      return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    }
  }
  return resolveStoredCoordinates(dot.x_position, dot.y_position);
}
function DevNotesStepDot({ dot, onOpenStory }) {
  const { compensate } = useDevNotes();
  const [showTooltip, setShowTooltip] = (0, import_react9.useState)(false);
  const clickable = Boolean(onOpenStory);
  const position = resolvePosition(dot);
  if (!position) return null;
  const compensated = compensate(position.x, position.y);
  const color = stepColor(dot.index);
  return /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(
    "div",
    {
      "data-devnotes-ui": true,
      "data-devnotes-step-dot": true,
      style: {
        position: "absolute",
        left: `${compensated.x}px`,
        top: `${compensated.y}px`,
        transform: "translate(-50%, -50%)",
        zIndex: 9993,
        pointerEvents: "auto"
      },
      onMouseEnter: () => setShowTooltip(true),
      onMouseLeave: () => setShowTooltip(false),
      onClick: clickable ? () => onOpenStory?.(dot) : void 0,
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
          "div",
          {
            className: "flex items-center justify-center rounded-full border-2 border-white font-semibold text-white",
            style: {
              width: 22,
              height: 22,
              backgroundColor: color,
              fontSize: 11,
              boxShadow: "0 2px 6px rgba(0,0,0,0.3)",
              cursor: clickable ? "pointer" : "default"
            },
            title: clickable ? `Open story: ${dot.storyTitle}` : void 0,
            children: dot.index
          }
        ),
        showTooltip && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-[240px] rounded-lg bg-gray-800 p-2.5 text-white shadow-xl pointer-events-none z-[2147483647]", children: [
          /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "text-[10px] font-semibold uppercase tracking-wide text-blue-300", children: [
            dot.storyTitle,
            " \xB7 Step ",
            dot.index
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "mt-1 text-xs text-gray-100", children: dot.body }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-800" })
        ] })
      ]
    }
  );
}

// src/DevNotesStoryRecorder.tsx
var import_react10 = require("react");
var import_react_dom = require("react-dom");
var import_fi7 = require("react-icons/fi");
var import_jsx_runtime9 = require("react/jsx-runtime");
function DevNotesStoryRecorder() {
  const {
    canRecordUserStory,
    isRecordingStory,
    recordedSteps,
    savingStory,
    storyError,
    stopUserStoryRecording,
    cancelUserStoryRecording,
    updateRecordedStep,
    deleteRecordedStep,
    moveRecordedStep,
    saveUserStory,
    dotContainer
  } = useDevNotes();
  const [title, setTitle] = (0, import_react10.useState)("");
  const [testUrl, setTestUrl] = (0, import_react10.useState)("");
  const [description, setDescription] = (0, import_react10.useState)("");
  if (!canRecordUserStory || !dotContainer) return null;
  const reviewing = !isRecordingStory && recordedSteps.length > 0;
  const handleSave = async () => {
    const ok = await saveUserStory({
      title,
      description_md: description,
      test_url: testUrl
    });
    if (ok) {
      setTitle("");
      setTestUrl("");
      setDescription("");
    }
  };
  const handleCancel = () => {
    cancelUserStoryRecording();
    setTitle("");
    setTestUrl("");
    setDescription("");
  };
  return (0, import_react_dom.createPortal)(
    /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { "data-devnotes-ui": true, "data-devnotes-recorder": true, children: [
      isRecordingStory && /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(
        "div",
        {
          style: {
            position: "fixed",
            bottom: 24,
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 2147483646,
            pointerEvents: "auto"
          },
          className: "flex items-center gap-3 rounded-full bg-blue-600 px-5 py-2.5 text-white shadow-xl",
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("span", { className: "relative flex h-3 w-3", children: [
              /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" }),
              /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "relative inline-flex h-3 w-3 rounded-full bg-white" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("span", { className: "text-sm font-medium", children: [
              "Recording test case \xB7 ",
              recordedSteps.length,
              " ",
              recordedSteps.length === 1 ? "step" : "steps"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(
              "button",
              {
                type: "button",
                onClick: stopUserStoryRecording,
                className: "inline-flex items-center gap-1 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold transition hover:bg-white/30",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(import_fi7.FiSquare, { size: 12 }),
                  " Stop & Review"
                ]
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
              "button",
              {
                type: "button",
                onClick: handleCancel,
                "aria-label": "Cancel recording",
                className: "inline-flex h-6 w-6 items-center justify-center rounded-full transition hover:bg-white/20",
                children: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(import_fi7.FiX, { size: 14 })
              }
            )
          ]
        }
      ),
      reviewing && /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(import_jsx_runtime9.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
          "div",
          {
            style: {
              position: "fixed",
              inset: 0,
              background: "rgba(0,0,0,0.4)",
              zIndex: 2147483646,
              pointerEvents: "auto"
            },
            onClick: handleCancel
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
          "div",
          {
            style: {
              position: "fixed",
              inset: 0,
              zIndex: 2147483647,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 16,
              pointerEvents: "none"
            },
            children: /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(
              "div",
              {
                className: "pointer-events-auto flex max-h-[calc(100vh-32px)] w-full max-w-[560px] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "flex items-center justify-between border-b border-slate-200 px-5 py-4", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "flex items-center gap-2", children: [
                      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(import_fi7.FiVideo, { className: "text-blue-600" }),
                      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "text-base font-semibold text-slate-900", children: "New User Story (Test Case)" })
                    ] }),
                    /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
                      "button",
                      {
                        type: "button",
                        onClick: handleCancel,
                        "aria-label": "Close",
                        className: "inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100",
                        children: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(import_fi7.FiX, { size: 16 })
                      }
                    )
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "flex-1 overflow-y-auto px-5 py-4", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("label", { className: "mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500", children: [
                      "Title ",
                      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "text-rose-500", children: "*" })
                    ] }),
                    /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
                      "input",
                      {
                        type: "text",
                        value: title,
                        onChange: (e) => setTitle(e.target.value),
                        placeholder: "e.g. User can create a survey",
                        className: "mb-4 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-400"
                      }
                    ),
                    /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("label", { className: "mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500", children: "Test URL" }),
                    /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
                      "input",
                      {
                        type: "text",
                        value: testUrl,
                        onChange: (e) => setTestUrl(e.target.value),
                        placeholder: "Starting URL for the test (optional)",
                        className: "mb-4 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-400"
                      }
                    ),
                    /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("label", { className: "mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500", children: "Description" }),
                    /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
                      "textarea",
                      {
                        value: description,
                        onChange: (e) => setDescription(e.target.value),
                        placeholder: "What does this test case verify? (optional)",
                        rows: 2,
                        className: "mb-4 w-full resize-none rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-400"
                      }
                    ),
                    /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { className: "mb-2 flex items-center justify-between", children: /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("span", { className: "text-[11px] font-semibold uppercase tracking-wide text-slate-500", children: [
                      "Steps (",
                      recordedSteps.length,
                      ")"
                    ] }) }),
                    /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("ol", { className: "space-y-2", children: recordedSteps.map((step, i) => /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(
                      "li",
                      {
                        className: "flex items-start gap-2 rounded-lg border border-slate-200 bg-slate-50 p-2",
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
                            "span",
                            {
                              className: "mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold text-white",
                              style: {
                                backgroundColor: `hsl(214, 84%, ${Math.min(42 + i * 7, 74)}%)`
                              },
                              children: i + 1
                            }
                          ),
                          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
                            "textarea",
                            {
                              value: step.body,
                              onChange: (e) => updateRecordedStep(step.id, e.target.value),
                              rows: 1,
                              className: "min-h-[28px] flex-1 resize-y rounded border border-transparent bg-transparent px-1 py-0.5 text-sm text-slate-800 outline-none focus:border-slate-300 focus:bg-white"
                            }
                          ),
                          /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "flex shrink-0 flex-col", children: [
                            /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
                              "button",
                              {
                                type: "button",
                                onClick: () => moveRecordedStep(step.id, "up"),
                                disabled: i === 0,
                                "aria-label": "Move step up",
                                className: "text-slate-400 transition hover:text-slate-700 disabled:opacity-30",
                                children: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(import_fi7.FiChevronUp, { size: 14 })
                              }
                            ),
                            /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
                              "button",
                              {
                                type: "button",
                                onClick: () => moveRecordedStep(step.id, "down"),
                                disabled: i === recordedSteps.length - 1,
                                "aria-label": "Move step down",
                                className: "text-slate-400 transition hover:text-slate-700 disabled:opacity-30",
                                children: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(import_fi7.FiChevronDown, { size: 14 })
                              }
                            )
                          ] }),
                          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
                            "button",
                            {
                              type: "button",
                              onClick: () => deleteRecordedStep(step.id),
                              "aria-label": "Delete step",
                              className: "mt-0.5 shrink-0 text-rose-400 transition hover:text-rose-600",
                              children: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(import_fi7.FiTrash2, { size: 13 })
                            }
                          )
                        ]
                      },
                      step.id
                    )) })
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "border-t border-slate-200 px-5 py-3", children: [
                    storyError && /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("p", { className: "mb-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700", children: storyError }),
                    /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "flex items-center justify-end gap-2", children: [
                      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
                        "button",
                        {
                          type: "button",
                          onClick: handleCancel,
                          className: "rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50",
                          children: "Discard"
                        }
                      ),
                      /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(
                        "button",
                        {
                          type: "button",
                          onClick: handleSave,
                          disabled: savingStory || !title.trim() || recordedSteps.length === 0,
                          className: "inline-flex items-center gap-2 rounded-full bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300",
                          children: [
                            savingStory ? /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { className: "h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" }) : /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(import_fi7.FiSave, { size: 14 }),
                            "Save to Specs"
                          ]
                        }
                      )
                    ] })
                  ] })
                ]
              }
            )
          }
        )
      ] })
    ] }),
    dotContainer
  );
}

// src/DevNotesOverlay.tsx
var import_jsx_runtime10 = require("react/jsx-runtime");
function DevNotesOverlay({
  openReportId,
  onOpenReportClose
} = {}) {
  const {
    isEnabled,
    setIsEnabled,
    showTasksAlways,
    hideResolvedClosed,
    tasks,
    currentPageTasks,
    deleteTask,
    updateTask,
    dotContainer,
    compensate,
    role,
    user,
    showStepDots,
    currentPageStepDots
  } = useDevNotes();
  const [pendingDot, setPendingDot] = (0, import_react11.useState)(null);
  const [showPendingForm, setShowPendingForm] = (0, import_react11.useState)(false);
  const [openedReport, setOpenedReport] = (0, import_react11.useState)(null);
  const pendingDotRef = (0, import_react11.useRef)(null);
  const [isDragging, setIsDragging] = (0, import_react11.useState)(false);
  const dragStartRef = (0, import_react11.useRef)(null);
  const didDragRef = (0, import_react11.useRef)(false);
  const justEnabledRef = (0, import_react11.useRef)(false);
  (0, import_react11.useEffect)(() => {
    if (isEnabled) {
      justEnabledRef.current = true;
      const timer = setTimeout(() => {
        justEnabledRef.current = false;
      }, 300);
      return () => clearTimeout(timer);
    }
    justEnabledRef.current = false;
    return void 0;
  }, [isEnabled]);
  (0, import_react11.useEffect)(() => {
    if (openReportId) {
      const report = tasks.find((r) => r.id === openReportId);
      if (report) {
        setOpenedReport(report);
      }
    }
  }, [openReportId, tasks]);
  (0, import_react11.useEffect)(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        if (showPendingForm) {
          setShowPendingForm(false);
        } else if (pendingDot) {
          setPendingDot(null);
        } else if (isEnabled) {
          setIsEnabled(false);
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isEnabled, setIsEnabled, pendingDot, showPendingForm]);
  (0, import_react11.useEffect)(() => {
    if (isEnabled && !showPendingForm) {
      const hostCursor = document.body.style.cursor;
      document.body.style.cursor = "crosshair";
      return () => {
        document.body.style.cursor = hostCursor;
      };
    }
    return void 0;
  }, [isEnabled, showPendingForm]);
  const handleCloseOpenedReport = (0, import_react11.useCallback)(() => {
    setOpenedReport(null);
    onOpenReportClose?.();
  }, [onOpenReportClose]);
  const handleDeleteOpenedReport = (0, import_react11.useCallback)(async () => {
    if (openedReport) {
      await deleteTask(openedReport.id);
      setOpenedReport(null);
      onOpenReportClose?.();
    }
  }, [openedReport, deleteTask, onOpenReportClose]);
  const handleArchiveOpenedReport = (0, import_react11.useCallback)(async () => {
    if (!openedReport) return;
    const archived = await updateTask(openedReport.id, {
      status: "Closed",
      resolved_by: openedReport.resolved_by || user.id
    });
    if (archived) {
      setOpenedReport(null);
      onOpenReportClose?.();
    }
  }, [openedReport, updateTask, onOpenReportClose, user.id]);
  (0, import_react11.useEffect)(() => {
    if (!isEnabled || showPendingForm) return void 0;
    const handleDocumentClick = (e) => {
      if (justEnabledRef.current) return;
      const target = e.target;
      if (target.closest("[data-devnotes-ui]") || target.closest("[data-bug-form]") || target.closest("[data-bug-dot]") || target.closest("[data-bug-menu]") || target.closest("[data-pending-dot]")) {
        return;
      }
      const position = calculateBugPositionFromPoint({
        clientX: e.clientX,
        clientY: e.clientY
      });
      setPendingDot(position);
    };
    document.addEventListener("click", handleDocumentClick);
    return () => document.removeEventListener("click", handleDocumentClick);
  }, [isEnabled, showPendingForm]);
  const handleSave = (0, import_react11.useCallback)((_report) => {
    setPendingDot(null);
    setShowPendingForm(false);
  }, []);
  const handleCancel = (0, import_react11.useCallback)(() => {
    setPendingDot(null);
    setShowPendingForm(false);
  }, []);
  const handlePendingDotClick = (0, import_react11.useCallback)((e) => {
    e.stopPropagation();
    if (didDragRef.current) {
      didDragRef.current = false;
      return;
    }
    setIsDragging(false);
    setShowPendingForm(true);
  }, []);
  const handleDragStart = (0, import_react11.useCallback)(
    (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (!pendingDot) return;
      didDragRef.current = false;
      setIsDragging(true);
      dragStartRef.current = {
        x: e.clientX,
        y: e.clientY,
        dotX: pendingDot.x,
        dotY: pendingDot.y
      };
    },
    [pendingDot]
  );
  const handleDragMove = (0, import_react11.useCallback)(
    (e) => {
      if (!isDragging || !dragStartRef.current || !pendingDot) return;
      const deltaX = e.clientX - dragStartRef.current.x;
      const deltaY = e.clientY - dragStartRef.current.y;
      if (Math.abs(deltaX) > 3 || Math.abs(deltaY) > 3) {
        didDragRef.current = true;
      }
      setPendingDot(
        (prev) => prev ? {
          ...prev,
          x: dragStartRef.current.dotX + deltaX,
          y: dragStartRef.current.dotY + deltaY
        } : prev
      );
    },
    [isDragging, pendingDot]
  );
  const handleDragEnd = (0, import_react11.useCallback)((event) => {
    setIsDragging(false);
    dragStartRef.current = null;
    if (event && didDragRef.current) {
      const position = calculateBugPositionFromPoint({
        clientX: event.clientX,
        clientY: event.clientY,
        elementsToIgnore: [pendingDotRef.current]
      });
      setPendingDot(position);
    }
  }, []);
  (0, import_react11.useEffect)(() => {
    if (isDragging) {
      window.addEventListener("mousemove", handleDragMove);
      window.addEventListener("mouseup", handleDragEnd);
      return () => {
        window.removeEventListener("mousemove", handleDragMove);
        window.removeEventListener("mouseup", handleDragEnd);
      };
    }
    return void 0;
  }, [isDragging, handleDragMove, handleDragEnd]);
  const visiblePageReports = (0, import_react11.useMemo)(
    () => currentPageTasks.filter((report) => {
      if (hideResolvedClosed) {
        return report.status !== "Closed" && report.status !== "Resolved";
      }
      return true;
    }),
    [currentPageTasks, hideResolvedClosed]
  );
  const renderOpenedReportModal = () => {
    if (!openedReport) return null;
    return /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(import_jsx_runtime10.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
        "div",
        {
          style: { position: "absolute", inset: 0, background: "rgba(0,0,0,0.3)", zIndex: 9997, pointerEvents: "auto" },
          onClick: handleCloseOpenedReport
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { style: { position: "absolute", inset: 0, zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none", padding: 16 }, children: /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
        "div",
        {
          className: "pointer-events-auto max-h-[calc(100vh-32px)] overflow-y-auto rounded-lg bg-white shadow-xl",
          "data-bug-form": true,
          children: /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
            DevNotesForm,
            {
              pageUrl: openedReport.page_url,
              xPosition: openedReport.x_position,
              yPosition: openedReport.y_position,
              targetSelector: openedReport.target_selector ?? null,
              targetRelativeX: openedReport.target_relative_x ?? null,
              targetRelativeY: openedReport.target_relative_y ?? null,
              existingReport: openedReport,
              onSave: handleCloseOpenedReport,
              onCancel: handleCloseOpenedReport,
              onDelete: handleDeleteOpenedReport,
              onArchive: handleArchiveOpenedReport
            }
          )
        }
      ) })
    ] });
  };
  if (role === "none") return null;
  const sharedLayer = /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(import_jsx_runtime10.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(DevNotesStoryRecorder, {}),
    showStepDots && dotContainer && (0, import_react_dom2.createPortal)(
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(import_jsx_runtime10.Fragment, { children: currentPageStepDots.map((dot) => /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
        DevNotesStepDot,
        {
          dot,
          onOpenStory: (d) => {
            const parent = tasks.find(
              (t) => t.title === d.storyTitle || t.id === d.storySlug
            );
            if (parent) setOpenedReport(parent);
          }
        },
        dot.id
      )) }),
      dotContainer
    )
  ] });
  if (!isEnabled) {
    return /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(import_jsx_runtime10.Fragment, { children: [
      sharedLayer,
      dotContainer && (0, import_react_dom2.createPortal)(
        /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(import_jsx_runtime10.Fragment, { children: [
          showTasksAlways && visiblePageReports.map((report) => /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { "data-bug-dot": true, style: { pointerEvents: "auto" }, children: /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(DevNotesDot, { report }) }, report.id)),
          renderOpenedReportModal()
        ] }),
        dotContainer
      )
    ] });
  }
  if (!dotContainer) return sharedLayer;
  const pendingViewport = pendingDot ? compensate(
    pendingDot.x - (typeof window !== "undefined" ? window.scrollX : 0),
    pendingDot.y - (typeof window !== "undefined" ? window.scrollY : 0)
  ) : null;
  return /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(import_jsx_runtime10.Fragment, { children: [
    sharedLayer,
    (0, import_react_dom2.createPortal)(
      /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(import_jsx_runtime10.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(
          "div",
          {
            style: { position: "absolute", bottom: 16, left: "50%", transform: "translateX(-50%)", zIndex: 9989, maxWidth: "calc(100% - 152px)", pointerEvents: "auto" },
            className: "bg-red-500 text-white px-4 py-2 rounded-full shadow-lg flex items-center gap-2",
            children: [
              pendingDot && !showPendingForm ? /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(import_fi8.FiMove, {}) : /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(import_fi8.FiCrosshair, {}),
              /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: "text-sm font-medium", children: pendingDot && !showPendingForm ? "Click pin to add details, or click elsewhere to reposition" : "Click anywhere to create a task" })
            ]
          }
        ),
        visiblePageReports.map((report) => /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { "data-bug-dot": true, style: { pointerEvents: "auto" }, children: /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(DevNotesDot, { report }) }, report.id)),
        pendingDot && pendingViewport && /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
          "div",
          {
            "data-pending-dot": true,
            ref: pendingDotRef,
            className: `w-8 h-8 rounded-full border-[3px] border-white z-[9998] flex items-center justify-center transition-all duration-150 ${isDragging ? "bg-red-600 shadow-[0_4px_16px_rgba(0,0,0,0.4)] cursor-grabbing" : "bg-red-500 shadow-[0_2px_8px_rgba(0,0,0,0.3)] cursor-grab animate-devnotes-pulse hover:scale-110"}`,
            style: {
              position: "absolute",
              left: `${pendingViewport.x}px`,
              top: `${pendingViewport.y}px`,
              transform: "translate(-50%, -50%)",
              pointerEvents: "auto"
            },
            onMouseDown: handleDragStart,
            onClick: handlePendingDotClick,
            title: "Drag to reposition, click to add details",
            children: /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(import_fi8.FiMove, { color: "white", size: 14 })
          }
        ),
        pendingDot && /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(import_jsx_runtime10.Fragment, { children: [
          showPendingForm && /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
            "div",
            {
              style: { position: "absolute", inset: 0, background: "rgba(0,0,0,0.3)", zIndex: 9997, pointerEvents: "auto" },
              onClick: handleCancel
            }
          ),
          showPendingForm && /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { style: { position: "absolute", inset: 0, zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none", padding: 16 }, children: /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
            "div",
            {
              className: "pointer-events-auto max-h-[calc(100vh-32px)] overflow-y-auto rounded-lg bg-white shadow-xl",
              "data-bug-form": true,
              children: /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
                DevNotesForm,
                {
                  pageUrl: `${window.location.pathname}${window.location.search}`,
                  xPosition: pendingDot.x,
                  yPosition: pendingDot.y,
                  targetSelector: pendingDot.targetSelector,
                  targetRelativeX: pendingDot.targetRelativeX,
                  targetRelativeY: pendingDot.targetRelativeY,
                  onSave: handleSave,
                  onCancel: handleCancel
                }
              )
            }
          ) })
        ] }),
        openedReport && !pendingDot && renderOpenedReportModal()
      ] }),
      dotContainer
    )
  ] });
}

// src/DevNotesPanel.tsx
var import_react14 = require("react");
var import_fi11 = require("react-icons/fi");

// src/panelStyles.ts
var panelHeadingStyle = {
  margin: "0 0 6px",
  fontSize: 15,
  fontWeight: 600,
  lineHeight: 1.4,
  color: "#111827"
};
var panelTextStyle = {
  margin: "0 0 12px",
  fontSize: 14,
  lineHeight: 1.55,
  color: "#4b5563"
};
var panelButtonStyle = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 8,
  minHeight: 40,
  padding: "8px 14px",
  boxSizing: "border-box",
  border: "1px solid #d1d5db",
  borderRadius: 8,
  background: "#ffffff",
  color: "#1f2937",
  fontSize: 14,
  fontWeight: 500,
  cursor: "pointer"
};
var panelPrimaryButtonStyle = {
  ...panelButtonStyle,
  border: "1px solid #1d4ed8",
  background: "#1d4ed8",
  color: "#ffffff"
};

// src/DevNotesAbout.tsx
var import_jsx_runtime11 = require("react/jsx-runtime");
var listStyle = {
  ...panelTextStyle,
  margin: 0,
  paddingLeft: 20,
  listStyle: "disc"
};
var itemStyle = { marginBottom: 6 };
function DevNotesAbout() {
  const { app, aiProvider, canRecordUserStory, capabilities } = useDevNotes();
  const collected = [
    "What you write: the title, description, expected and actual behavior, type, severity, status, assignee, and any comments.",
    "The full page address, where you put the marker, and a technical description of the page element under it. Values in the address that look like secrets, such as tokens and passwords, are removed.",
    "Your browser name and full browser identifier, operating system platform, language, time zone, screen size, window size and pixel density, and the time.",
    "Your name, email address and user ID, as this app knows them.",
    ...app ? ["The app details shown above."] : [],
    ...capabilities.attachments ? [
      "Screenshots and screen recordings, only when you press the button and choose what to share. They are uploaded as soon as you take them, before the report is saved. Recordings have no sound."
    ] : [],
    ...canRecordUserStory ? [
      "When you record a user story: what you click, the text you enter, the options you choose and the pages you open, until you stop. Password fields are masked. Nothing is sent until you save it."
    ] : [],
    ...aiProvider ? [
      "When you use the AI review: your draft, your answers and the page and browser details above go to this app's AI provider."
    ] : []
  ];
  const notCollected = [
    "Your screen, unless you take a screenshot or recording yourself.",
    "Sound or camera.",
    canRecordUserStory ? "Your clicks and typing in this app, unless you start a user story recording." : "Your clicks and typing in this app.",
    "Cookies, passwords, console messages or network traffic."
  ];
  return /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { style: { maxWidth: 600, display: "flex", flexDirection: "column", gap: 24 }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("section", { children: [
      /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("h3", { style: panelHeadingStyle, children: "What DevNotes is for" }),
      /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("p", { style: { ...panelTextStyle, margin: 0 }, children: "DevNotes lets you report a problem or an idea from the exact place you noticed it, with enough evidence that a developer can act on it without asking you a follow-up question." })
    ] }),
    app && /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("section", { children: [
      /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("h3", { style: panelHeadingStyle, children: "This app" }),
      /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("p", { style: { ...panelTextStyle, margin: "0 0 6px", color: "#111827", fontWeight: 500 }, children: app.name }),
      app.description && /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("p", { style: panelTextStyle, children: app.description }),
      /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(AppLink, { label: "Website", url: app.url }),
      /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(AppLink, { label: "App store", url: app.appStoreUrl }),
      /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(AppLink, { label: "Source repository", url: app.repositoryUrl })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("section", { children: [
      /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("h3", { style: panelHeadingStyle, children: "What a report includes" }),
      /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("ul", { style: listStyle, children: collected.map((item, index) => /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("li", { style: itemStyle, children: item }, index)) })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("section", { children: [
      /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("h3", { style: panelHeadingStyle, children: "What DevNotes does not collect" }),
      /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("ul", { style: listStyle, children: notCollected.map((item, index) => /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("li", { style: itemStyle, children: item }, index)) })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("section", { children: [
      /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("h3", { style: panelHeadingStyle, children: "Where it goes" }),
      /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("p", { style: panelTextStyle, children: "Reports go through this app's own server and are saved in Focus: Forge. The team may also be emailed about new reports. This browser remembers your DevNotes settings, the icon's position and recorded step markers." }),
      /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("p", { style: { ...panelTextStyle, margin: 0 }, children: [
        "Version ",
        DEVNOTES_VERSION
      ] })
    ] })
  ] });
}
function AppLink({ label, url }) {
  const href = toSafeHttpUrl(url);
  if (!href) return null;
  return /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("p", { style: { ...panelTextStyle, margin: "0 0 4px", overflowWrap: "anywhere" }, children: [
    label,
    ":",
    " ",
    /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(
      "a",
      {
        href,
        target: "_blank",
        rel: "noopener noreferrer",
        style: { color: "#1d4ed8", textDecoration: "underline" },
        children: href
      }
    )
  ] });
}

// src/DevNotesForgeBanner.tsx
var import_react12 = require("react");
var import_fi9 = require("react-icons/fi");
var import_jsx_runtime12 = require("react/jsx-runtime");
function buildForgeDebugPrompt(err) {
  return `The Politogy VRM DevNotes panel cannot reach Focus Forge. Debug and fix the backend Forge connection.
Error: ${err.message}
Forge path: ${err.path}  HTTP status: ${err.status ?? "n/a"}  Code: ${err.code}
Backend: core/react/backend/main.ts (handleDevNotesApiForgeOnly, fetchFocusForge). Forge base: FOCUS_FORGE_BASE_URL. Check FOCUS_FORGE_PAT, Forge reachability/timeout, and pagination of /api/sync/comments and /api/mobile/tasks.`;
}
var wrapStyle = {
  display: "flex",
  flexDirection: "column",
  gap: 8,
  padding: "10px 12px",
  borderRadius: 8,
  border: "1px solid #fecaca",
  background: "#fef2f2",
  color: "#991b1b",
  fontSize: 13,
  lineHeight: 1.4,
  boxSizing: "border-box"
};
function DevNotesForgeBanner({ style }) {
  const { forgeStatus } = useDevNotes();
  const [copied, setCopied] = (0, import_react12.useState)(false);
  const disconnected = forgeStatus?.connected === false;
  if (!disconnected) return null;
  const err = forgeStatus?.error || {
    path: "",
    status: null,
    code: "UNKNOWN",
    message: "Focus Forge is unreachable."
  };
  const handleCopy = async () => {
    const prompt = buildForgeDebugPrompt(err);
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2e3);
    } catch {
    }
  };
  return /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { "data-devnotes-ui": true, role: "alert", style: { ...wrapStyle, ...style }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { style: { display: "flex", alignItems: "flex-start", gap: 8 }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(import_fi9.FiAlertTriangle, { size: 16, style: { flexShrink: 0, marginTop: 1, color: "#dc2626" } }),
      /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("span", { style: { fontWeight: 500 }, children: [
        "Forge is disconnected. ",
        /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("span", { style: { fontWeight: 400 }, children: err.message })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("div", { children: /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)(
      "button",
      {
        type: "button",
        onClick: handleCopy,
        style: {
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          padding: "4px 10px",
          fontSize: 12,
          fontWeight: 500,
          borderRadius: 6,
          border: "1px solid #fca5a5",
          background: copied ? "#dcfce7" : "#ffffff",
          color: copied ? "#15803d" : "#991b1b",
          cursor: "pointer"
        },
        children: [
          copied ? /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(import_fi9.FiCheck, { size: 12 }) : /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(import_fi9.FiCopy, { size: 12 }),
          copied ? "Copied!" : "Copy debug prompt"
        ]
      }
    ) })
  ] });
}

// src/DevNotesTaskListContent.tsx
var import_fi10 = require("react-icons/fi");
var import_jsx_runtime13 = require("react/jsx-runtime");
var STATUS_STYLES = {
  Open: { background: "#fee2e2", color: "#b91c1c" },
  "In Progress": { background: "#dbeafe", color: "#1d4ed8" },
  "Needs Review": { background: "#f3e8ff", color: "#7e22ce" },
  Resolved: { background: "#dcfce7", color: "#15803d" },
  Closed: { background: "#f3f4f6", color: "#4b5563" }
};
var SEVERITY_STYLES = {
  Critical: { background: "#ef4444", color: "#ffffff" },
  High: { background: "#ffedd5", color: "#c2410c" },
  Medium: { background: "#fef9c3", color: "#a16207" },
  Low: { background: "#f3f4f6", color: "#4b5563" }
};
var pill = (extra) => ({
  display: "inline-block",
  padding: "2px 8px",
  borderRadius: 9999,
  fontSize: 12,
  fontWeight: 500,
  whiteSpace: "nowrap",
  ...extra
});
var thStyle = {
  padding: "8px 12px",
  fontWeight: 500,
  fontSize: 11,
  textTransform: "uppercase",
  letterSpacing: "0.05em",
  color: "#6b7280",
  textAlign: "left"
};
var tdStyle = {
  padding: "10px 12px",
  borderTop: "1px solid #f3f4f6",
  verticalAlign: "top"
};
var controlStyle = {
  padding: "8px 8px",
  fontSize: 14,
  border: "1px solid #e5e7eb",
  borderRadius: 6,
  background: "#ffffff",
  color: "#111827",
  outline: "none",
  boxSizing: "border-box"
};
function DevNotesTaskListContent({
  data,
  onNavigateToPage
}) {
  const {
    loading,
    unreadCounts,
    deleteTask,
    updateTask,
    user,
    visibleReportIds,
    stats,
    accessibleReports,
    filteredReports,
    searchQuery,
    setSearchQuery,
    filterStatus,
    setFilterStatus,
    filterSeverity,
    setFilterSeverity,
    showClosed,
    setShowClosed,
    sortField,
    sortDir,
    handleSort,
    selectedReport,
    setSelectedReport,
    getStaleMeta,
    getProfileName,
    getPageLabel,
    formatDate,
    tasks,
    appLinkStatus
  } = data;
  const discovery = appLinkStatus?.projectDiscovery;
  const forgeBaseUrl = toSafeHttpUrl(discovery?.baseUrl);
  const forgeProjectUrl = forgeBaseUrl && discovery?.projectId ? `${forgeBaseUrl.replace(/\/+$/, "")}/projects/${encodeURIComponent(discovery.projectId)}` : null;
  const SortIcon = ({ field }) => {
    if (sortField !== field) return null;
    return sortDir === "desc" ? /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(import_fi10.FiChevronDown, { size: 12 }) : /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(import_fi10.FiChevronUp, { size: 12 });
  };
  const sortableHeader = (label, field, extra) => /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(
    "th",
    {
      style: { ...thStyle, cursor: "pointer", userSelect: "none", ...extra },
      onClick: () => handleSort(field),
      children: /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("span", { style: { display: "inline-flex", alignItems: "center", gap: 4 }, children: [
        label,
        " ",
        /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(SortIcon, { field })
      ] })
    }
  );
  if (selectedReport) {
    return /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(
      DevNotesForm,
      {
        pageUrl: selectedReport.page_url,
        xPosition: selectedReport.x_position,
        yPosition: selectedReport.y_position,
        targetSelector: selectedReport.target_selector ?? null,
        targetRelativeX: selectedReport.target_relative_x ?? null,
        targetRelativeY: selectedReport.target_relative_y ?? null,
        existingReport: selectedReport,
        onSave: () => setSelectedReport(null),
        onCancel: () => setSelectedReport(null),
        onArchive: async () => {
          await updateTask(selectedReport.id, {
            status: "Closed",
            resolved_by: selectedReport.resolved_by || user.id
          });
          setSelectedReport(null);
        },
        onDelete: async () => {
          await deleteTask(selectedReport.id);
          setSelectedReport(null);
        }
      }
    );
  }
  if (loading && tasks.length === 0 || visibleReportIds === null) {
    return /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("div", { style: { display: "flex", justifyContent: "center", padding: "48px 0" }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("style", { children: "@keyframes devnotes-spin{to{transform:rotate(360deg)}}" }),
      /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(
        "div",
        {
          style: {
            width: 24,
            height: 24,
            border: "2px solid #d1d5db",
            borderTopColor: "#4b5563",
            borderRadius: "50%",
            animation: "devnotes-spin 0.8s linear infinite"
          }
        }
      )
    ] });
  }
  return /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 16 }, children: [
    forgeProjectUrl && /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("div", { style: { display: "flex", alignItems: "center", justifyContent: "flex-end" }, children: forgeProjectUrl && /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)(
      "a",
      {
        href: forgeProjectUrl,
        target: "_blank",
        rel: "noreferrer",
        title: "Open project in Forge",
        style: {
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          padding: "5px 10px",
          borderRadius: 9999,
          border: "1px solid #e2e8f0",
          background: "#f8fafc",
          color: "#334155",
          fontSize: 12,
          fontWeight: 500,
          textDecoration: "none",
          whiteSpace: "nowrap"
        },
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(import_fi10.FiExternalLink, { size: 12, style: { color: "#94a3b8" } }),
          "View in Forge"
        ]
      }
    ) }),
    /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(
      "div",
      {
        style: {
          display: "grid",
          gridTemplateColumns: "repeat(6, minmax(0, 1fr))",
          gap: 8
        },
        children: [
          ["Open", stats.open, "#dc2626"],
          ["In Progress", stats.inProgress, "#2563eb"],
          ["Review", stats.needsReview, "#9333ea"],
          ["Resolved", stats.resolved, "#16a34a"],
          ["Closed", stats.closed, "#6b7280"],
          ["Total", stats.total, "#374151"]
        ].map(([label, count, color]) => /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)(
          "div",
          {
            style: {
              textAlign: "center",
              borderRadius: 8,
              border: "1px solid #f3f4f6",
              padding: "8px 0"
            },
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("div", { style: { fontSize: 20, fontWeight: 700, color }, children: count }),
              /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("div", { style: { fontSize: 10.5, color: "#6b7280" }, children: label })
            ]
          },
          label
        ))
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("div", { style: { display: "flex", flexWrap: "wrap", gap: 8 }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("div", { style: { position: "relative", flex: 1, minWidth: 180 }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(
          import_fi10.FiSearch,
          {
            size: 14,
            style: { position: "absolute", left: 10, top: 10, color: "#9ca3af" }
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(
          "input",
          {
            type: "text",
            placeholder: "Search tasks...",
            value: searchQuery,
            onChange: (e) => setSearchQuery(e.target.value),
            style: { ...controlStyle, width: "100%", paddingLeft: 32, paddingRight: 12 }
          }
        )
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)(
        "select",
        {
          value: filterStatus,
          onChange: (e) => setFilterStatus(e.target.value),
          style: controlStyle,
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("option", { value: "all", children: "All Statuses" }),
            /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("option", { value: "Open", children: "Open" }),
            /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("option", { value: "In Progress", children: "In Progress" }),
            /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("option", { value: "Needs Review", children: "Needs Review" }),
            /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("option", { value: "Resolved", children: "Resolved" })
          ]
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)(
        "select",
        {
          value: filterSeverity,
          onChange: (e) => setFilterSeverity(e.target.value),
          style: controlStyle,
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("option", { value: "all", children: "All Severities" }),
            /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("option", { value: "Critical", children: "Critical" }),
            /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("option", { value: "High", children: "High" }),
            /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("option", { value: "Medium", children: "Medium" }),
            /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("option", { value: "Low", children: "Low" })
          ]
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(
        "button",
        {
          type: "button",
          onClick: () => setShowClosed((v) => !v),
          style: {
            padding: "8px 12px",
            fontSize: 14,
            borderRadius: 6,
            cursor: "pointer",
            border: showClosed ? "1px solid #1f2937" : "1px solid #e5e7eb",
            background: showClosed ? "#1f2937" : "#ffffff",
            color: showClosed ? "#ffffff" : "#4b5563"
          },
          children: showClosed ? "Show Active" : "Show Closed"
        }
      )
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("div", { style: { fontSize: 12, color: "#6b7280" }, children: [
      filteredReports.length,
      " of ",
      showClosed ? stats.closed : stats.total - stats.closed,
      " ",
      showClosed ? "closed" : "active",
      " tasks"
    ] }),
    filteredReports.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)(
      "div",
      {
        style: {
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          padding: "48px 0",
          color: "#9ca3af"
        },
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(import_fi10.FiAlertTriangle, { size: 32, style: { marginBottom: 12 } }),
          /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("p", { style: { fontSize: 14, margin: 0, textAlign: "center", maxWidth: 420 }, children: accessibleReports.length === 0 ? "No visible tasks yet. You will only see tasks you own, are assigned to, commented on, or were mentioned in." : "No tasks match your filters." })
        ]
      }
    ) : /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("div", { style: { border: "1px solid #e5e7eb", borderRadius: 8, overflowX: "auto" }, children: /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("table", { style: { width: "100%", fontSize: 14, borderCollapse: "collapse" }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("tr", { style: { background: "#f9fafb" }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("th", { style: thStyle, children: "Title" }),
        sortableHeader("Status", "status"),
        sortableHeader("Severity", "severity"),
        /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("th", { style: thStyle, children: "Page" }),
        /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("th", { style: thStyle, children: "Assigned" }),
        sortableHeader("Freshness", "stale"),
        sortableHeader("Date", "created_at")
      ] }) }),
      /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("tbody", { children: filteredReports.map((report) => {
        const unread = unreadCounts[report.id] || 0;
        const stale = getStaleMeta(report);
        return /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)(
          "tr",
          {
            style: { cursor: "pointer" },
            onClick: () => setSelectedReport(report),
            onMouseEnter: (e) => {
              e.currentTarget.style.background = "#f9fafb";
            },
            onMouseLeave: (e) => {
              e.currentTarget.style.background = "";
            },
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("td", { style: { ...tdStyle, maxWidth: 280 }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 8 }, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(
                    "span",
                    {
                      style: {
                        fontWeight: 500,
                        color: "#111827",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap"
                      },
                      children: report.title
                    }
                  ),
                  unread > 0 && /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(
                    "span",
                    {
                      style: pill({
                        background: "#f3e8ff",
                        color: "#7e22ce",
                        fontSize: 10,
                        fontWeight: 700,
                        minWidth: 18,
                        textAlign: "center",
                        padding: "0 6px"
                      }),
                      children: unread
                    }
                  ),
                  stale.isStale && /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)(
                    "span",
                    {
                      style: {
                        ...pill({ background: "#fef3c7", color: "#92400e", fontSize: 10, fontWeight: 600 }),
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 4
                      },
                      children: [
                        /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(import_fi10.FiClock, { size: 10 }),
                        "Stale ",
                        stale.ageDays,
                        "d"
                      ]
                    }
                  )
                ] }),
                report.types.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("div", { style: { display: "flex", gap: 4, marginTop: 2 }, children: report.types.slice(0, 2).map((t) => /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(
                  "span",
                  {
                    style: {
                      fontSize: 9.6,
                      padding: "2px 6px",
                      borderRadius: 4,
                      background: "#f3f4f6",
                      color: "#6b7280"
                    },
                    children: t
                  },
                  t
                )) })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("td", { style: tdStyle, children: /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("span", { style: pill(STATUS_STYLES[report.status] || { background: "#f3f4f6", color: "#4b5563" }), children: report.status }) }),
              /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("td", { style: tdStyle, children: /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("span", { style: pill(SEVERITY_STYLES[report.severity] || { background: "#f3f4f6", color: "#4b5563" }), children: report.severity }) }),
              /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("td", { style: tdStyle, children: /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 4, fontSize: 12, color: "#6b7280" }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(
                  "span",
                  {
                    style: {
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                      maxWidth: 140
                    },
                    children: getPageLabel(report.page_url)
                  }
                ),
                onNavigateToPage && /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(
                  "button",
                  {
                    type: "button",
                    title: "Go to page",
                    onClick: (e) => {
                      e.stopPropagation();
                      onNavigateToPage(report.page_url, report.id);
                    },
                    style: {
                      flexShrink: 0,
                      padding: 2,
                      borderRadius: 4,
                      border: "none",
                      background: "transparent",
                      color: "#9ca3af",
                      cursor: "pointer",
                      display: "inline-flex"
                    },
                    children: /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(import_fi10.FiExternalLink, { size: 12 })
                  }
                )
              ] }) }),
              /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("td", { style: { ...tdStyle, fontSize: 12, color: "#6b7280" }, children: getProfileName(report.assigned_to) || "\u2014" }),
              /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("td", { style: tdStyle, children: stale.isStale ? /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)(
                "span",
                {
                  style: {
                    ...pill({ background: "#fef3c7", color: "#92400e" }),
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 4
                  },
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(import_fi10.FiClock, { size: 11 }),
                    stale.ageDays,
                    "d stale"
                  ]
                }
              ) : /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("span", { style: pill({ background: "#ecfdf5", color: "#047857" }), children: "Fresh" }) }),
              /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("td", { style: { ...tdStyle, fontSize: 12, color: "#6b7280", whiteSpace: "nowrap" }, children: formatDate(report.created_at) })
            ]
          },
          report.id
        );
      }) })
    ] }) })
  ] });
}

// src/hooks/useTaskListData.ts
var import_react13 = require("react");
var STALE_DAYS = 7;
var MS_PER_DAY = 24 * 60 * 60 * 1e3;
function useTaskListData() {
  const {
    tasks,
    loading,
    userProfiles,
    unreadCounts,
    deleteTask,
    updateTask,
    user,
    appLinkStatus
  } = useDevNotes();
  const [searchQuery, setSearchQuery] = (0, import_react13.useState)("");
  const [filterStatus, setFilterStatus] = (0, import_react13.useState)("all");
  const [filterSeverity, setFilterSeverity] = (0, import_react13.useState)("all");
  const [showClosed, setShowClosed] = (0, import_react13.useState)(false);
  const [selectedReport, setSelectedReport] = (0, import_react13.useState)(null);
  const [sortField, setSortField] = (0, import_react13.useState)("stale");
  const [sortDir, setSortDir] = (0, import_react13.useState)("desc");
  const [visibleReportIds, setVisibleReportIds] = (0, import_react13.useState)(null);
  (0, import_react13.useEffect)(() => {
    setVisibleReportIds(new Set(tasks.map((report) => report.id)));
  }, [tasks]);
  const getStaleMeta = (report) => {
    const updatedTs = new Date(report.updated_at || report.created_at).getTime();
    if (Number.isNaN(updatedTs)) {
      return { isStale: false, ageDays: 0 };
    }
    const ageDays = Math.max(0, Math.floor((Date.now() - updatedTs) / MS_PER_DAY));
    const isCompleted = report.status === "Resolved" || report.status === "Closed";
    return {
      isStale: !isCompleted && ageDays >= STALE_DAYS,
      ageDays
    };
  };
  const stats = (0, import_react13.useMemo)(() => ({
    total: (visibleReportIds ? tasks.filter((r) => visibleReportIds.has(r.id)) : []).length,
    open: (visibleReportIds ? tasks.filter((r) => visibleReportIds.has(r.id) && r.status === "Open") : []).length,
    inProgress: (visibleReportIds ? tasks.filter((r) => visibleReportIds.has(r.id) && r.status === "In Progress") : []).length,
    needsReview: (visibleReportIds ? tasks.filter((r) => visibleReportIds.has(r.id) && r.status === "Needs Review") : []).length,
    resolved: (visibleReportIds ? tasks.filter((r) => visibleReportIds.has(r.id) && r.status === "Resolved") : []).length,
    closed: (visibleReportIds ? tasks.filter((r) => visibleReportIds.has(r.id) && r.status === "Closed") : []).length
  }), [tasks, visibleReportIds]);
  const accessibleReports = (0, import_react13.useMemo)(
    () => visibleReportIds ? tasks.filter((report) => visibleReportIds.has(report.id)) : [],
    [tasks, visibleReportIds]
  );
  const filteredReports = (0, import_react13.useMemo)(() => {
    const severityOrder = { Critical: 0, High: 1, Medium: 2, Low: 3 };
    const statusOrder = { Open: 0, "In Progress": 1, "Needs Review": 2, Resolved: 3, Closed: 4 };
    return accessibleReports.filter((r) => {
      if (!showClosed && r.status === "Closed") return false;
      if (showClosed && r.status !== "Closed") return false;
      if (filterStatus !== "all" && r.status !== filterStatus) return false;
      if (filterSeverity !== "all" && r.severity !== filterSeverity) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return r.title.toLowerCase().includes(q) || r.description?.toLowerCase().includes(q) || r.page_url.toLowerCase().includes(q);
      }
      return true;
    }).sort((a, b) => {
      let cmp = 0;
      if (sortField === "stale") {
        const staleA = getStaleMeta(a);
        const staleB = getStaleMeta(b);
        if (staleA.isStale !== staleB.isStale) {
          cmp = Number(staleA.isStale) - Number(staleB.isStale);
        } else {
          cmp = staleA.ageDays - staleB.ageDays;
          if (cmp === 0) {
            cmp = new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
          }
        }
      } else if (sortField === "severity") {
        cmp = (severityOrder[a.severity] ?? 9) - (severityOrder[b.severity] ?? 9);
      } else if (sortField === "status") {
        cmp = (statusOrder[a.status] ?? 9) - (statusOrder[b.status] ?? 9);
      } else {
        cmp = new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      }
      return sortDir === "desc" ? -cmp : cmp;
    });
  }, [accessibleReports, searchQuery, filterStatus, filterSeverity, showClosed, sortField, sortDir]);
  const getProfileName = (id) => {
    if (!id) return null;
    const p = userProfiles[id];
    if (!p) return null;
    if (p.full_name) {
      const first = p.full_name.split(/\s+/)[0];
      return first;
    }
    if (p.email) return p.email.split("@")[0];
    return null;
  };
  const getPageLabel = (pageUrl) => {
    const cleaned = pageUrl.split("?")[0].split("#")[0].replace(/\/+$/, "");
    const parts = cleaned.split("/").filter(Boolean);
    if (parts.length === 0) return "Home";
    return decodeURIComponent(parts[parts.length - 1]).replace(/[-_]/g, " ");
  };
  const formatDate = (d) => new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const handleSort = (field) => {
    if (sortField === field) {
      setSortDir((d) => d === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDir("desc");
    }
  };
  return {
    // raw context passthroughs needed by row actions / detail form
    tasks,
    loading,
    unreadCounts,
    updateTask,
    deleteTask,
    user,
    appLinkStatus,
    // visibility / derived data
    visibleReportIds,
    stats,
    accessibleReports,
    filteredReports,
    // filter + sort state
    searchQuery,
    setSearchQuery,
    filterStatus,
    setFilterStatus,
    filterSeverity,
    setFilterSeverity,
    showClosed,
    setShowClosed,
    sortField,
    sortDir,
    handleSort,
    // selection
    selectedReport,
    setSelectedReport,
    // helpers
    getStaleMeta,
    getProfileName,
    getPageLabel,
    formatDate
  };
}

// src/DevNotesPanel.tsx
var import_jsx_runtime14 = require("react/jsx-runtime");
var TABS = [
  { id: "report", label: "Report" },
  { id: "tasks", label: "Tasks" },
  { id: "about", label: "About" },
  { id: "settings", label: "Settings" }
];
var FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [contenteditable="true"], [tabindex]';
function DevNotesPanel({
  onClose,
  onSettings,
  onNavigateToPage,
  launcherMoved,
  onResetLauncher
}) {
  const [tab, setTab] = (0, import_react14.useState)("report");
  const taskData = useTaskListData();
  const { selectedReport, setSelectedReport } = taskData;
  const panelRef = (0, import_react14.useRef)(null);
  const tabRefs = (0, import_react14.useRef)({});
  const id = (0, import_react14.useId)();
  const reportOpen = tab === "tasks" && selectedReport !== null;
  const dismiss = () => reportOpen ? setSelectedReport(null) : onClose();
  const dismissRef = (0, import_react14.useRef)(dismiss);
  dismissRef.current = dismiss;
  (0, import_react14.useEffect)(() => {
    tabRefs.current.report?.focus({ preventScroll: true });
    const onKeyDown = (event) => {
      if (event.key === "Escape" && !event.defaultPrevented) dismissRef.current();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);
  const keepFocusInside = (event) => {
    if (event.key !== "Tab" || !panelRef.current) return;
    const items = Array.from(panelRef.current.querySelectorAll(FOCUSABLE)).filter(
      (item) => item.tabIndex >= 0
    );
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (event.shiftKey ? active === first : active === last) {
      event.preventDefault();
      (event.shiftKey ? last : first)?.focus();
    }
  };
  const onTabKeyDown = (event) => {
    const index = TABS.findIndex((item) => item.id === tab);
    const target = {
      ArrowRight: (index + 1) % TABS.length,
      ArrowLeft: (index - 1 + TABS.length) % TABS.length,
      Home: 0,
      End: TABS.length - 1
    }[event.key];
    if (target === void 0) return;
    event.preventDefault();
    setTab(TABS[target].id);
    tabRefs.current[TABS[target].id]?.focus();
  };
  const navigate = onNavigateToPage && ((pageUrl, reportId) => {
    onClose();
    onNavigateToPage(pageUrl, reportId);
  });
  return /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)(
    "div",
    {
      "data-devnotes-ui": true,
      "data-devnotes-panel": true,
      onKeyDown: keepFocusInside,
      style: {
        position: "absolute",
        inset: 0,
        // Above markers, whose z-index follows the host element they point at.
        zIndex: 2147483e3,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
        boxSizing: "border-box",
        pointerEvents: "auto"
      },
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
          "div",
          {
            "data-devnotes-backdrop": true,
            style: { position: "absolute", inset: 0, background: "rgba(0,0,0,0.4)" },
            onClick: dismiss
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)(
          "div",
          {
            ref: panelRef,
            role: "dialog",
            "aria-modal": "true",
            "aria-labelledby": `${id}-title`,
            style: {
              position: "relative",
              display: "flex",
              flexDirection: "column",
              width: "100%",
              maxWidth: 960,
              height: 720,
              maxHeight: "100%",
              boxSizing: "border-box",
              overflow: "hidden",
              borderRadius: 12,
              background: "#ffffff",
              color: "#1f2937",
              colorScheme: "light",
              boxShadow: "0 25px 50px -12px rgba(0,0,0,0.45)"
            },
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)(
                "div",
                {
                  style: {
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "12px 12px 4px 20px"
                  },
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
                      "h2",
                      {
                        id: `${id}-title`,
                        style: { margin: 0, fontSize: 17, fontWeight: 600, color: "#111827" },
                        children: "DevNotes"
                      }
                    ),
                    /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
                      "button",
                      {
                        type: "button",
                        onClick: onClose,
                        "aria-label": "Close",
                        style: {
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          width: 36,
                          height: 36,
                          padding: 0,
                          border: "none",
                          borderRadius: 8,
                          background: "transparent",
                          color: "#4b5563",
                          cursor: "pointer"
                        },
                        children: /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(import_fi11.FiX, { size: 18 })
                      }
                    )
                  ]
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
                "div",
                {
                  role: "tablist",
                  "aria-label": "DevNotes sections",
                  onKeyDown: onTabKeyDown,
                  style: {
                    display: "flex",
                    flexShrink: 0,
                    gap: 4,
                    padding: "0 12px",
                    borderBottom: "1px solid #e5e7eb"
                  },
                  children: TABS.map((item) => {
                    const selected = item.id === tab;
                    return /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
                      "button",
                      {
                        ref: (element) => {
                          tabRefs.current[item.id] = element;
                        },
                        type: "button",
                        role: "tab",
                        id: `${id}-tab-${item.id}`,
                        "aria-selected": selected,
                        "aria-controls": selected ? `${id}-panel` : void 0,
                        tabIndex: selected ? 0 : -1,
                        onClick: () => setTab(item.id),
                        style: {
                          minHeight: 40,
                          padding: "8px 10px",
                          border: "none",
                          borderBottom: `2px solid ${selected ? "#1d4ed8" : "transparent"}`,
                          borderRadius: 0,
                          background: "transparent",
                          color: selected ? "#1d4ed8" : "#4b5563",
                          fontSize: 14,
                          fontWeight: 500,
                          cursor: "pointer"
                        },
                        children: item.label
                      },
                      item.id
                    );
                  })
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)(
                "div",
                {
                  role: "tabpanel",
                  id: `${id}-panel`,
                  "aria-labelledby": `${id}-tab-${tab}`,
                  tabIndex: 0,
                  style: {
                    flex: 1,
                    minHeight: 0,
                    overflowY: "auto",
                    overscrollBehavior: "contain",
                    padding: 20,
                    boxSizing: "border-box"
                  },
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(DevNotesForgeBanner, { style: { marginBottom: 16 } }),
                    tab === "report" && /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(ReportTab, { onClose }),
                    tab === "tasks" && /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(DevNotesTaskListContent, { data: taskData, onNavigateToPage: navigate }),
                    tab === "about" && /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(DevNotesAbout, {}),
                    tab === "settings" && /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
                      SettingsTab,
                      {
                        launcherMoved,
                        onResetLauncher,
                        onSettings: onSettings && (() => {
                          onClose();
                          onSettings();
                        })
                      }
                    )
                  ]
                }
              )
            ]
          }
        )
      ]
    }
  );
}
function ReportTab({ onClose }) {
  const {
    setIsEnabled,
    canRecordUserStory,
    isRecordingStory,
    startUserStoryRecording,
    stopUserStoryRecording
  } = useDevNotes();
  return /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { style: { maxWidth: 560 }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("h3", { style: panelHeadingStyle, children: "Report something on this page" }),
    /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("p", { style: panelTextStyle, children: "Report a bug, ask for a change, suggest a feature or leave general feedback. Click the spot it is about, then click the marker to write the details." }),
    /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)(
      "button",
      {
        type: "button",
        style: panelPrimaryButtonStyle,
        onClick: () => {
          onClose();
          setIsEnabled(true);
        },
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(import_fi11.FiMapPin, { size: 16 }),
          " Place a marker"
        ]
      }
    ),
    canRecordUserStory && /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { style: { marginTop: 28 }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("h3", { style: panelHeadingStyle, children: "Record a user story" }),
      /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("p", { style: panelTextStyle, children: "Turns what you click, type and open into test steps. Text you enter is recorded, except in password fields. You review the steps before saving." }),
      /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)(
        "button",
        {
          type: "button",
          style: panelButtonStyle,
          onClick: () => {
            onClose();
            if (isRecordingStory) stopUserStoryRecording();
            else startUserStoryRecording();
          },
          children: [
            isRecordingStory ? /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(import_fi11.FiSquare, { size: 16 }) : /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(import_fi11.FiVideo, { size: 16 }),
            isRecordingStory ? "Stop recording" : "Start recording"
          ]
        }
      )
    ] })
  ] });
}
function SettingsTab({
  launcherMoved,
  onResetLauncher,
  onSettings
}) {
  const {
    showTasksAlways,
    setShowTasksAlways,
    hideResolvedClosed,
    setHideResolvedClosed,
    showStepDots,
    setShowStepDots
  } = useDevNotes();
  return /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { style: { maxWidth: 560, display: "flex", flexDirection: "column", gap: 28 }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("section", { children: [
      /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("h3", { style: panelHeadingStyle, children: "Markers" }),
      /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(Toggle, { label: "Show Tasks Always", on: showTasksAlways, onChange: setShowTasksAlways }),
      /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
        Toggle,
        {
          label: "Hide Resolved/Closed",
          on: hideResolvedClosed,
          onChange: setHideResolvedClosed
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(Toggle, { label: "Show Step Dots", on: showStepDots, onChange: setShowStepDots })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("section", { children: [
      /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("h3", { style: panelHeadingStyle, children: "Launcher position" }),
      /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("p", { style: panelTextStyle, children: launcherMoved ? "You moved the DevNotes icon. This browser remembers where." : "The DevNotes icon is in the lower left. Drag its handle to move it." }),
      /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
        "button",
        {
          type: "button",
          disabled: !launcherMoved,
          onClick: onResetLauncher,
          style: {
            ...panelButtonStyle,
            ...launcherMoved ? {} : { opacity: 0.5, cursor: "not-allowed" }
          },
          children: "Reset to lower left"
        }
      )
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(Connections, {}),
    onSettings && /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("section", { children: /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("button", { type: "button", style: panelButtonStyle, onClick: onSettings, children: "More settings" }) })
  ] });
}
function Toggle({
  label,
  on,
  onChange
}) {
  return /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)(
    "button",
    {
      type: "button",
      role: "switch",
      "aria-checked": on,
      onClick: () => onChange(!on),
      style: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        width: "100%",
        minHeight: 40,
        padding: "4px 0",
        border: "none",
        background: "transparent",
        color: "#1f2937",
        fontSize: 14,
        textAlign: "left",
        cursor: "pointer"
      },
      children: [
        label,
        /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { "aria-hidden": "true", style: menuSwitchStyle(on, "#15803d"), children: /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { style: menuKnobStyle(on) }) })
      ]
    }
  );
}
function Connections() {
  const {
    adapter,
    appLinkStatus,
    capabilities,
    forgeStatus,
    refreshAppLinkStatus,
    refreshCapabilities,
    role
  } = useDevNotes();
  const [confirming, setConfirming] = (0, import_react14.useState)(false);
  const [unlinkError, setUnlinkError] = (0, import_react14.useState)(null);
  const forge = (() => {
    if (forgeStatus?.connected === false) {
      return { connected: false, detail: "The server cannot reach Focus: Forge." };
    }
    if (!appLinkStatus) {
      return { connected: false, detail: "The connection could not be checked." };
    }
    if (!appLinkStatus.linked) {
      return { connected: false, detail: "Not configured. Reports cannot be saved yet." };
    }
    if (appLinkStatus.projectMatched === false) {
      return {
        connected: false,
        detail: `A credential is set, but the project${appLinkStatus.projectName ? ` "${appLinkStatus.projectName}"` : ""} was not found.`
      };
    }
    return {
      connected: true,
      detail: appLinkStatus.projectName ? `Connected. Reports go to "${appLinkStatus.projectName}".` : "Connected."
    };
  })();
  const storage = capabilities.attachmentStorage;
  const shareConnected = storage?.provider === "snap-shoot-share" && storage.configured;
  const shareDetail = shareConnected ? "Connected. Screenshots and recordings are stored here." : storage?.configured ? "Not configured. This app stores screenshots and recordings somewhere else." : capabilities.attachments ? "Unknown. The server does not say where it stores screenshots and recordings." : "Not configured. Screenshots and recordings are turned off.";
  const canUnlink = role === "admin" && capabilities.appLink && capabilities.appLinkManagedBy !== "server" && appLinkStatus?.linked === true;
  const unlink = async () => {
    setConfirming(false);
    setUnlinkError(null);
    try {
      await adapter.unlinkApp();
      await refreshAppLinkStatus();
    } catch (error) {
      setUnlinkError(error instanceof Error ? error.message : "Could not unlink.");
    }
  };
  return /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("section", { children: [
    /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("h3", { style: panelHeadingStyle, children: "Connections" }),
    /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)(Connection, { name: "Focus: Forge", connected: forge.connected, detail: forge.detail, children: [
      canUnlink && (confirming ? /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { style: { display: "flex", flexWrap: "wrap", gap: 8 }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("button", { type: "button", style: panelButtonStyle, onClick: unlink, children: "Unlink Focus: Forge" }),
        /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("button", { type: "button", style: panelButtonStyle, onClick: () => setConfirming(false), children: "Keep it" })
      ] }) : /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("button", { type: "button", style: panelButtonStyle, onClick: () => setConfirming(true), children: "Unlink" })),
      unlinkError && /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("p", { role: "alert", style: { ...panelTextStyle, color: "#b91c1c", margin: "8px 0 0" }, children: unlinkError })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(Connection, { name: "Snap Shoot Share", connected: shareConnected, detail: shareDetail }),
    /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("p", { style: { ...panelTextStyle, marginTop: 12 }, children: "Credentials for both are set on the server by a developer. They are never entered here." }),
    /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
      "button",
      {
        type: "button",
        style: panelButtonStyle,
        onClick: () => {
          void refreshCapabilities();
          void refreshAppLinkStatus();
        },
        children: "Check again"
      }
    )
  ] });
}
var connectionDetailStyle = { ...panelTextStyle, margin: "2px 0 8px" };
function Connection({
  name,
  connected,
  detail,
  children
}) {
  const Icon = connected ? import_fi11.FiCheckCircle : import_fi11.FiCircle;
  return /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { style: { display: "flex", gap: 10, padding: "8px 0" }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
      Icon,
      {
        size: 18,
        "aria-hidden": "true",
        color: connected ? "#15803d" : "#6b7280",
        style: { flexShrink: 0, marginTop: 1 }
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { style: { minWidth: 0 }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("div", { style: { fontSize: 14, fontWeight: 600, color: "#111827" }, children: name }),
      /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("p", { style: connectionDetailStyle, children: detail }),
      children
    ] })
  ] });
}

// src/internal/devWarn.ts
var warned = /* @__PURE__ */ new Set();
function isDevelopment() {
  try {
    return process.env.NODE_ENV !== "production";
  } catch {
    return false;
  }
}
function warnOnce(key, message) {
  if (warned.has(key) || !isDevelopment()) return;
  warned.add(key);
  console.warn(`[DevNotes] ${message}`);
}

// src/DevNotesButton.tsx
var import_jsx_runtime15 = require("react/jsx-runtime");
function DevNotesButton({
  position,
  onSettings,
  icon,
  openReportId,
  onOpenReportClose,
  onNavigateToPage
}) {
  const { dotContainer, role, isEnabled, setIsEnabled, storagePrefix } = useDevNotes();
  const [panelOpen, setPanelOpen] = (0, import_react15.useState)(false);
  const [moved, setMoved] = (0, import_react15.useState)(
    () => readLauncherPosition(storagePrefix)
  );
  const buttonRef = (0, import_react15.useRef)(null);
  (0, import_react15.useEffect)(() => {
    if (!position || position === "bottom-left") return;
    warnOnce(
      "launcher-position",
      `position="${position}" is ignored: the launcher always starts in the lower left. Remove the prop.`
    );
  }, [position]);
  const handleMove = (0, import_react15.useCallback)(
    (next, settled) => {
      setMoved(next);
      if (settled) storeLauncherPosition(storagePrefix, next);
    },
    [storagePrefix]
  );
  const resetPosition = (0, import_react15.useCallback)(() => {
    setMoved(null);
    storeLauncherPosition(storagePrefix, null);
  }, [storagePrefix]);
  const closePanel = (0, import_react15.useCallback)(() => {
    setPanelOpen(false);
    buttonRef.current?.focus({ preventScroll: true });
  }, []);
  const handleActivate = () => {
    if (isEnabled) setIsEnabled(false);
    else setPanelOpen(true);
  };
  if (role === "none") return null;
  return /* @__PURE__ */ (0, import_jsx_runtime15.jsxs)(import_jsx_runtime15.Fragment, { children: [
    dotContainer && (0, import_react_dom3.createPortal)(
      /* @__PURE__ */ (0, import_jsx_runtime15.jsxs)(import_jsx_runtime15.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime15.jsx)(
          DevNotesLauncher,
          {
            buttonRef,
            icon,
            panelOpen,
            position: moved ?? DEFAULT_LAUNCHER_POSITION,
            onMove: handleMove,
            onActivate: handleActivate
          }
        ),
        panelOpen && /* @__PURE__ */ (0, import_jsx_runtime15.jsx)(
          DevNotesPanel,
          {
            onClose: closePanel,
            onSettings,
            onNavigateToPage,
            launcherMoved: moved !== null,
            onResetLauncher: resetPosition
          }
        )
      ] }),
      dotContainer
    ),
    /* @__PURE__ */ (0, import_jsx_runtime15.jsx)(DevNotesOverlay, { openReportId, onOpenReportClose })
  ] });
}

// src/DevNotesMenu.tsx
var import_react17 = require("react");
var import_fi13 = require("react-icons/fi");

// src/DevNotesTaskListModal.tsx
var import_react16 = require("react");
var import_fi12 = require("react-icons/fi");
var import_jsx_runtime16 = require("react/jsx-runtime");
function DevNotesTaskListModal({
  open,
  onClose,
  onNavigateToPage,
  title = "All Tasks"
}) {
  const data = useTaskListData();
  const { selectedReport, setSelectedReport } = data;
  const panelRef = (0, import_react16.useRef)(null);
  const dragStateRef = (0, import_react16.useRef)(null);
  const [pos, setPos] = (0, import_react16.useState)(null);
  const [minimized, setMinimized] = (0, import_react16.useState)(false);
  const clampPos = (0, import_react16.useCallback)((p) => {
    if (typeof window === "undefined") return p;
    const w = panelRef.current?.offsetWidth ?? 0;
    const h = panelRef.current?.offsetHeight ?? 0;
    return {
      x: Math.min(Math.max(p.x, 8), Math.max(8, window.innerWidth - w - 8)),
      y: Math.min(Math.max(p.y, 8), Math.max(8, window.innerHeight - h - 8))
    };
  }, []);
  const onBarPointerDown = (0, import_react16.useCallback)((e) => {
    if (e.button !== 0) return;
    if (e.target.closest("button, a")) return;
    const rect = panelRef.current?.getBoundingClientRect();
    dragStateRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: rect?.left ?? 0,
      originY: rect?.top ?? 0
    };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
    }
    e.preventDefault();
  }, []);
  const onBarPointerMove = (0, import_react16.useCallback)(
    (e) => {
      const st = dragStateRef.current;
      if (!st || e.pointerId !== st.pointerId) return;
      setPos(
        clampPos({
          x: st.originX + (e.clientX - st.startX),
          y: st.originY + (e.clientY - st.startY)
        })
      );
    },
    [clampPos]
  );
  const onBarPointerEnd = (0, import_react16.useCallback)((e) => {
    const st = dragStateRef.current;
    if (!st || e.pointerId !== st.pointerId) return;
    try {
      e.currentTarget.releasePointerCapture(st.pointerId);
    } catch {
    }
    dragStateRef.current = null;
  }, []);
  (0, import_react16.useEffect)(() => {
    if (open) {
      setMinimized(false);
    }
  }, [open]);
  (0, import_react16.useEffect)(() => {
    if (!open) return void 0;
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        if (selectedReport) {
          setSelectedReport(null);
        } else {
          onClose();
        }
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose, selectedReport, setSelectedReport]);
  if (!open) return null;
  const windowButtonStyle = {
    padding: 6,
    borderRadius: 6,
    border: "none",
    background: "transparent",
    color: "#6b7280",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center"
  };
  const titleBar = /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)(
    "div",
    {
      onPointerDown: onBarPointerDown,
      onPointerMove: onBarPointerMove,
      onPointerUp: onBarPointerEnd,
      onPointerCancel: onBarPointerEnd,
      style: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
        padding: "10px 12px 10px 16px",
        borderBottom: minimized ? "none" : "1px solid #f3f4f6",
        cursor: "move",
        userSelect: "none",
        touchAction: "none",
        background: "#f9fafb",
        borderRadius: minimized ? 12 : "12px 12px 0 0"
      },
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime16.jsx)("h2", { style: { fontSize: 15, fontWeight: 600, color: "#111827", margin: 0, whiteSpace: "nowrap" }, children: title }),
        /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 2 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(
            "button",
            {
              type: "button",
              onClick: () => setMinimized((v) => !v),
              "aria-label": minimized ? "Restore" : "Minimize",
              title: minimized ? "Restore" : "Minimize",
              style: windowButtonStyle,
              children: minimized ? /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(import_fi12.FiSquare, { size: 14 }) : /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(import_fi12.FiMinus, { size: 16 })
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime16.jsx)("button", { type: "button", onClick: onClose, "aria-label": "Close", title: "Close", style: windowButtonStyle, children: /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(import_fi12.FiX, { size: 18 }) })
        ] })
      ]
    }
  );
  if (minimized) {
    return /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(
      "div",
      {
        "data-devnotes-ui": true,
        role: "dialog",
        style: {
          position: "fixed",
          ...pos ? { left: pos.x, top: pos.y } : { right: 16, bottom: 16 },
          zIndex: 9998,
          width: 280,
          borderRadius: 12,
          background: "#ffffff",
          boxShadow: "0 10px 25px -5px rgba(0,0,0,0.25)",
          pointerEvents: "auto",
          overflow: "hidden"
        },
        children: titleBar
      }
    );
  }
  return /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)(
    "div",
    {
      "data-devnotes-ui": true,
      style: {
        position: "fixed",
        inset: 0,
        zIndex: 9998,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "auto",
        padding: 16
      },
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(
          "div",
          {
            style: { position: "absolute", inset: 0, background: "rgba(0,0,0,0.3)" },
            onClick: () => selectedReport ? setSelectedReport(null) : onClose()
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)(
          "div",
          {
            ref: panelRef,
            role: "dialog",
            "aria-modal": "true",
            style: {
              ...pos ? { position: "fixed", left: pos.x, top: pos.y, width: "min(1024px, calc(100vw - 32px))" } : { position: "relative", width: "100%", maxWidth: 1024 },
              maxHeight: "calc(100vh - 32px)",
              display: "flex",
              flexDirection: "column",
              borderRadius: 12,
              background: "#ffffff",
              boxShadow: "0 25px 50px -12px rgba(0,0,0,0.25)",
              boxSizing: "border-box",
              overflow: "hidden"
            },
            children: [
              titleBar,
              /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)("div", { style: { padding: 24, overflowY: "auto" }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(DevNotesForgeBanner, { style: { marginBottom: 16 } }),
                /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(DevNotesTaskListContent, { data, onNavigateToPage })
              ] })
            ]
          }
        )
      ]
    }
  );
}

// src/DevNotesMenu.tsx
var import_jsx_runtime17 = require("react/jsx-runtime");
function DevNotesMenu({ onViewTasks, onSettings, icon: IconComponent, position = "bottom-right", dropdownDirection = "down", dropdownAlign = "start", onNavigateToPage, defaultOpen = false }) {
  const {
    isEnabled,
    setIsEnabled,
    showTasksAlways,
    setShowTasksAlways,
    hideResolvedClosed,
    setHideResolvedClosed,
    showStepDots,
    setShowStepDots,
    canRecordUserStory,
    isRecordingStory,
    startUserStoryRecording,
    stopUserStoryRecording,
    tasks,
    role,
    forgeStatus
  } = useDevNotes();
  const forgeDisconnected = forgeStatus?.connected === false;
  const [scheme, setScheme] = (0, import_react17.useState)("light");
  const palette = menuPalette[scheme];
  const rowStyle = menuRowStyleFor(scheme);
  const hoverOn = (e) => {
    e.currentTarget.style.background = palette.hover;
  };
  const hoverOff = (e) => {
    e.currentTarget.style.background = "transparent";
  };
  const [open, setOpen] = (0, import_react17.useState)(defaultOpen);
  const [showTaskModal, setShowTaskModal] = (0, import_react17.useState)(false);
  const menuRef = (0, import_react17.useRef)(null);
  (0, import_react17.useEffect)(() => {
    const sync = () => setScheme(readDocumentMenuScheme());
    sync();
    if (typeof document === "undefined" || typeof MutationObserver === "undefined") return void 0;
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme", "data-color-mode"] });
    const mq = typeof window !== "undefined" ? window.matchMedia?.("(prefers-color-scheme: dark)") : null;
    mq?.addEventListener?.("change", sync);
    return () => {
      observer.disconnect();
      mq?.removeEventListener?.("change", sync);
    };
  }, []);
  (0, import_react17.useEffect)(() => {
    if (!open) return void 0;
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);
  const openBugCount = tasks.filter(
    (r) => r.status === "Open" || r.status === "In Progress" || r.status === "Needs Review"
  ).length;
  if (role === "none") return null;
  const handleIconClick = (e) => {
    if (isEnabled) {
      e.preventDefault();
      e.stopPropagation();
      setIsEnabled(false);
      return;
    }
    setOpen((prev) => !prev);
  };
  return /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)(
    "div",
    {
      ref: menuRef,
      "data-devnotes-ui": true,
      "data-bug-menu": true,
      "data-dn-scheme": scheme,
      style: { position: "relative", zIndex: open ? 9995 : "auto" },
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
          "button",
          {
            type: "button",
            "aria-label": isEnabled ? "Click to disable task creation" : "Task menu",
            onClick: handleIconClick,
            style: {
              display: "inline-flex",
              height: 32,
              width: 32,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 6,
              padding: 0,
              border: "none",
              background: "transparent",
              color: palette.trigger,
              cursor: "pointer"
            },
            title: "Tasks",
            children: /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("span", { style: { position: "relative", display: "inline-flex" }, children: [
              IconComponent ? /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(IconComponent, { size: 20, color: isEnabled ? "#E53E3E" : void 0 }) : /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(import_fi13.FiAlertTriangle, { size: 20, color: isEnabled ? "#E53E3E" : void 0 }),
              forgeDisconnected ? /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
                "span",
                {
                  title: "Forge is disconnected",
                  style: {
                    position: "absolute",
                    right: -8,
                    top: -4,
                    display: "inline-flex",
                    height: 16,
                    minWidth: 16,
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: 9999,
                    background: "#dc2626",
                    padding: "0 4px",
                    fontSize: 10,
                    fontWeight: 700,
                    color: "#ffffff",
                    boxShadow: "0 0 0 2px #ffffff"
                  },
                  children: "!"
                }
              ) : openBugCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
                "span",
                {
                  style: {
                    position: "absolute",
                    right: -8,
                    top: -4,
                    display: "inline-flex",
                    minWidth: 16,
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: 9999,
                    background: "#dc2626",
                    padding: "0 4px",
                    fontSize: 10,
                    fontWeight: 700,
                    color: "#ffffff"
                  },
                  children: openBugCount
                }
              )
            ] })
          }
        ),
        open && /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)(
          "div",
          {
            "data-devnotes-menu-panel": true,
            "data-dn-align": dropdownAlign,
            style: {
              ...menuPanelStyleFor(scheme),
              ...dropdownAlign === "end" ? { right: 0, left: "auto" } : { left: 0, right: "auto" },
              ...dropdownDirection === "up" ? { bottom: "100%", marginBottom: 8 } : { top: "100%", marginTop: 8 }
            },
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("div", { style: { padding: "8px 16px" }, children: /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("p", { "data-devnotes-menu-heading": true, style: menuHeadingStyleFor(scheme), children: "DEV NOTES" }) }),
              forgeDisconnected && /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("div", { style: { padding: "0 16px 8px" }, children: /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(DevNotesForgeBanner, {}) }),
              /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("div", { style: menuDividerStyleFor(scheme) }),
              /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)(
                "button",
                {
                  type: "button",
                  "data-menu-item": true,
                  onClick: () => {
                    setIsEnabled(!isEnabled);
                    setOpen(false);
                  },
                  style: rowStyle,
                  onMouseEnter: hoverOn,
                  onMouseLeave: hoverOff,
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("span", { "data-menu-label": true, style: menuRowLabelStyle, children: [
                      isEnabled ? /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(import_fi13.FiToggleRight, { color: "#16a34a", style: { flexShrink: 0 } }) : /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(import_fi13.FiToggleLeft, { style: { flexShrink: 0 } }),
                      isEnabled ? "Stop Creating Tasks" : "Create Task"
                    ] }),
                    /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("span", { role: "switch", "aria-checked": isEnabled, "data-menu-switch": true, style: menuSwitchStyleFor(scheme, isEnabled), children: /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("span", { "data-menu-knob": true, style: menuKnobStyle(isEnabled) }) })
                  ]
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)(
                "button",
                {
                  type: "button",
                  "data-menu-item": true,
                  onClick: () => setShowTasksAlways(!showTasksAlways),
                  style: rowStyle,
                  onMouseEnter: hoverOn,
                  onMouseLeave: hoverOff,
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("span", { "data-menu-label": true, style: menuRowLabelStyle, children: [
                      showTasksAlways ? /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(import_fi13.FiEye, { color: "#2563eb", style: { flexShrink: 0 } }) : /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(import_fi13.FiEyeOff, { style: { flexShrink: 0 } }),
                      "Show Tasks Always"
                    ] }),
                    /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("span", { role: "switch", "aria-checked": showTasksAlways, "data-menu-switch": true, style: menuSwitchStyleFor(scheme, showTasksAlways), children: /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("span", { "data-menu-knob": true, style: menuKnobStyle(showTasksAlways) }) })
                  ]
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)(
                "button",
                {
                  type: "button",
                  "data-menu-item": true,
                  onClick: () => setHideResolvedClosed(!hideResolvedClosed),
                  style: rowStyle,
                  onMouseEnter: hoverOn,
                  onMouseLeave: hoverOff,
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("span", { "data-menu-label": true, style: menuRowLabelStyle, children: [
                      /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
                        import_fi13.FiFilter,
                        {
                          color: hideResolvedClosed ? "#16a34a" : palette.muted,
                          style: { flexShrink: 0 }
                        }
                      ),
                      "Hide Resolved/Closed"
                    ] }),
                    /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("span", { role: "switch", "aria-checked": hideResolvedClosed, "data-menu-switch": true, style: menuSwitchStyleFor(scheme, hideResolvedClosed), children: /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("span", { "data-menu-knob": true, style: menuKnobStyle(hideResolvedClosed) }) })
                  ]
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)(
                "button",
                {
                  type: "button",
                  "data-menu-item": true,
                  onClick: () => setShowStepDots(!showStepDots),
                  style: rowStyle,
                  onMouseEnter: hoverOn,
                  onMouseLeave: hoverOff,
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("span", { "data-menu-label": true, style: menuRowLabelStyle, children: [
                      /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
                        import_fi13.FiMapPin,
                        {
                          color: showStepDots ? "#2563eb" : palette.muted,
                          style: { flexShrink: 0 }
                        }
                      ),
                      "Show Step Dots"
                    ] }),
                    /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("span", { role: "switch", "aria-checked": showStepDots, "data-menu-switch": true, style: menuSwitchStyleFor(scheme, showStepDots, "#3b82f6"), children: /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("span", { "data-menu-knob": true, style: menuKnobStyle(showStepDots) }) })
                  ]
                }
              ),
              canRecordUserStory && /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)(import_jsx_runtime17.Fragment, { children: [
                /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("div", { style: menuDividerStyleFor(scheme) }),
                /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
                  "button",
                  {
                    type: "button",
                    "data-menu-item": true,
                    onClick: () => {
                      setOpen(false);
                      if (isRecordingStory) {
                        stopUserStoryRecording();
                      } else {
                        startUserStoryRecording();
                      }
                    },
                    style: { ...rowStyle, justifyContent: "flex-start" },
                    onMouseEnter: hoverOn,
                    onMouseLeave: hoverOff,
                    children: /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("span", { "data-menu-label": true, style: menuRowLabelStyle, children: [
                      isRecordingStory ? /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(import_fi13.FiSquare, { color: "#dc2626", style: { flexShrink: 0 } }) : /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(import_fi13.FiVideo, { color: "#2563eb", style: { flexShrink: 0 } }),
                      isRecordingStory ? "Stop Recording Test Case" : "Record User Story (Test Case)"
                    ] })
                  }
                )
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("div", { style: menuDividerStyleFor(scheme) }),
              /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)(
                "button",
                {
                  type: "button",
                  "data-menu-item": true,
                  onClick: () => {
                    setOpen(false);
                    if (onViewTasks) {
                      onViewTasks();
                    } else {
                      setShowTaskModal(true);
                    }
                  },
                  style: rowStyle,
                  onMouseEnter: hoverOn,
                  onMouseLeave: hoverOff,
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("span", { "data-menu-label": true, style: menuRowLabelStyle, children: [
                      /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(import_fi13.FiList, { style: { flexShrink: 0 } }),
                      "View All Tasks"
                    ] }),
                    openBugCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
                      "span",
                      {
                        style: {
                          display: "inline-flex",
                          minWidth: 20,
                          alignItems: "center",
                          justifyContent: "center",
                          borderRadius: 9999,
                          background: palette.badgeBg,
                          padding: "2px 8px",
                          fontSize: 12,
                          fontWeight: 600,
                          color: palette.badgeText
                        },
                        children: openBugCount
                      }
                    )
                  ]
                }
              ),
              onSettings && /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
                "button",
                {
                  type: "button",
                  "data-menu-item": true,
                  onClick: () => {
                    setOpen(false);
                    onSettings();
                  },
                  style: { ...rowStyle, justifyContent: "flex-start" },
                  onMouseEnter: hoverOn,
                  onMouseLeave: hoverOff,
                  children: /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("span", { "data-menu-label": true, style: menuRowLabelStyle, children: [
                    /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(import_fi13.FiSettings, { style: { flexShrink: 0 } }),
                    "Settings"
                  ] })
                }
              )
            ]
          }
        ),
        !onViewTasks && /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
          DevNotesTaskListModal,
          {
            open: showTaskModal,
            onClose: () => setShowTaskModal(false),
            onNavigateToPage
          }
        )
      ]
    }
  );
}

// src/DevNotesTaskList.tsx
var import_react18 = require("react");
var import_fi14 = require("react-icons/fi");
var import_jsx_runtime18 = require("react/jsx-runtime");
var STATUS_COLORS = {
  Open: "bg-red-100 text-red-700",
  "In Progress": "bg-blue-100 text-blue-700",
  "Needs Review": "bg-purple-100 text-purple-700",
  Resolved: "bg-green-100 text-green-700",
  Closed: "bg-gray-100 text-gray-600"
};
var SEVERITY_COLORS = {
  Critical: "bg-red-500 text-white",
  High: "bg-orange-100 text-orange-700",
  Medium: "bg-yellow-100 text-yellow-700",
  Low: "bg-gray-100 text-gray-600"
};
function DevNotesTaskList({
  onNavigateToPage,
  onClose,
  title = "All Tasks"
}) {
  (0, import_react18.useEffect)(() => {
    warnOnce(
      "task-list-embedded",
      "<DevNotesTaskList /> must not be placed in a host page. Remove it and use the Tasks tab of the DevNotes launcher. See CHARTER.md in @the-portland-company/devnotes."
    );
  }, []);
  const {
    loading,
    unreadCounts,
    deleteTask,
    updateTask,
    user,
    visibleReportIds,
    stats,
    accessibleReports,
    filteredReports,
    searchQuery,
    setSearchQuery,
    filterStatus,
    setFilterStatus,
    filterSeverity,
    setFilterSeverity,
    showClosed,
    setShowClosed,
    sortField,
    sortDir,
    handleSort,
    selectedReport,
    setSelectedReport,
    getStaleMeta,
    getProfileName,
    getPageLabel,
    formatDate,
    tasks
  } = useTaskListData();
  const SortIcon = ({ field }) => {
    if (sortField !== field) return null;
    return sortDir === "desc" ? /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(import_fi14.FiChevronDown, { size: 12 }) : /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(import_fi14.FiChevronUp, { size: 12 });
  };
  if (selectedReport) {
    return /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("div", { "data-devnotes-ui": true, className: "flex flex-col h-full", children: /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(
      DevNotesForm,
      {
        pageUrl: selectedReport.page_url,
        xPosition: selectedReport.x_position,
        yPosition: selectedReport.y_position,
        targetSelector: selectedReport.target_selector ?? null,
        targetRelativeX: selectedReport.target_relative_x ?? null,
        targetRelativeY: selectedReport.target_relative_y ?? null,
        existingReport: selectedReport,
        onSave: () => setSelectedReport(null),
        onCancel: () => setSelectedReport(null),
        onArchive: async () => {
          await updateTask(selectedReport.id, {
            status: "Closed",
            resolved_by: selectedReport.resolved_by || user.id
          });
          setSelectedReport(null);
        },
        onDelete: async () => {
          await deleteTask(selectedReport.id);
          setSelectedReport(null);
        }
      }
    ) });
  }
  if (loading && tasks.length === 0 || visibleReportIds === null) {
    return /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("div", { "data-devnotes-ui": true, className: "flex items-center justify-center py-12", children: /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("div", { className: "w-6 h-6 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin" }) });
  }
  return /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { "data-devnotes-ui": true, className: "flex flex-col gap-4", children: [
    /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { className: "flex items-center justify-between", children: [
      /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("h2", { className: "text-lg font-semibold text-gray-900", children: title }),
      onClose && /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(
        "button",
        {
          type: "button",
          onClick: onClose,
          className: "p-1 rounded hover:bg-gray-100 text-gray-500",
          children: /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(import_fi14.FiX, { size: 18 })
        }
      )
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("div", { className: "grid grid-cols-3 sm:grid-cols-6 gap-2", children: [
      ["Open", stats.open, "text-red-600"],
      ["In Progress", stats.inProgress, "text-blue-600"],
      ["Review", stats.needsReview, "text-purple-600"],
      ["Resolved", stats.resolved, "text-green-600"],
      ["Closed", stats.closed, "text-gray-500"],
      ["Total", stats.total, "text-gray-700"]
    ].map(([label, count, color]) => /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { className: "text-center rounded-lg border border-gray-100 py-2", children: [
      /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("div", { className: `text-xl font-bold ${color}`, children: count }),
      /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("div", { className: "text-[0.65rem] text-gray-500", children: label })
    ] }, label)) }),
    /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { className: "flex flex-wrap gap-2", children: [
      /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { className: "relative flex-1 min-w-[180px]", children: [
        /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(import_fi14.FiSearch, { className: "absolute left-2.5 top-2.5 text-gray-400", size: 14 }),
        /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(
          "input",
          {
            type: "text",
            placeholder: "Search tasks...",
            value: searchQuery,
            onChange: (e) => setSearchQuery(e.target.value),
            className: "w-full pl-8 pr-3 py-2 text-sm border border-gray-200 rounded-md focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
          }
        )
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)(
        "select",
        {
          value: filterStatus,
          onChange: (e) => setFilterStatus(e.target.value),
          className: "px-2 py-2 text-sm border border-gray-200 rounded-md bg-white",
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("option", { value: "all", children: "All Statuses" }),
            /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("option", { value: "Open", children: "Open" }),
            /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("option", { value: "In Progress", children: "In Progress" }),
            /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("option", { value: "Needs Review", children: "Needs Review" }),
            /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("option", { value: "Resolved", children: "Resolved" })
          ]
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)(
        "select",
        {
          value: filterSeverity,
          onChange: (e) => setFilterSeverity(e.target.value),
          className: "px-2 py-2 text-sm border border-gray-200 rounded-md bg-white",
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("option", { value: "all", children: "All Severities" }),
            /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("option", { value: "Critical", children: "Critical" }),
            /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("option", { value: "High", children: "High" }),
            /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("option", { value: "Medium", children: "Medium" }),
            /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("option", { value: "Low", children: "Low" })
          ]
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(
        "button",
        {
          type: "button",
          onClick: () => setShowClosed((v) => !v),
          className: `px-3 py-2 text-sm rounded-md border transition ${showClosed ? "bg-gray-800 text-white border-gray-800" : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"}`,
          children: showClosed ? "Show Active" : "Show Closed"
        }
      )
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { className: "text-xs text-gray-500", children: [
      filteredReports.length,
      " of ",
      showClosed ? stats.closed : stats.total - stats.closed,
      " ",
      showClosed ? "closed" : "active",
      " tasks"
    ] }),
    filteredReports.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { className: "flex flex-col items-center py-12 text-gray-400", children: [
      /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(import_fi14.FiAlertTriangle, { size: 32, className: "mb-3" }),
      /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("p", { className: "text-sm", children: accessibleReports.length === 0 ? "No visible tasks yet. You will only see tasks you own, are assigned to, commented on, or were mentioned in." : "No tasks match your filters." })
    ] }) : /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("div", { className: "border border-gray-200 rounded-lg overflow-hidden", children: /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("table", { className: "w-full text-sm", children: [
      /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("tr", { className: "bg-gray-50 text-left text-xs text-gray-500 uppercase tracking-wide", children: [
        /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("th", { className: "px-3 py-2 font-medium", children: "Title" }),
        /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(
          "th",
          {
            className: "px-3 py-2 font-medium cursor-pointer select-none",
            onClick: () => handleSort("status"),
            children: /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("span", { className: "inline-flex items-center gap-1", children: [
              "Status ",
              /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(SortIcon, { field: "status" })
            ] })
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(
          "th",
          {
            className: "px-3 py-2 font-medium cursor-pointer select-none",
            onClick: () => handleSort("severity"),
            children: /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("span", { className: "inline-flex items-center gap-1", children: [
              "Severity ",
              /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(SortIcon, { field: "severity" })
            ] })
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("th", { className: "px-3 py-2 font-medium hidden md:table-cell", children: "Page" }),
        /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("th", { className: "px-3 py-2 font-medium hidden lg:table-cell", children: "Assigned" }),
        /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("th", { className: "px-3 py-2 font-medium hidden lg:table-cell", children: "Created By" }),
        /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(
          "th",
          {
            className: "px-3 py-2 font-medium cursor-pointer select-none hidden md:table-cell",
            onClick: () => handleSort("stale"),
            children: /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("span", { className: "inline-flex items-center gap-1", children: [
              "Freshness ",
              /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(SortIcon, { field: "stale" })
            ] })
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(
          "th",
          {
            className: "px-3 py-2 font-medium cursor-pointer select-none",
            onClick: () => handleSort("created_at"),
            children: /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("span", { className: "inline-flex items-center gap-1", children: [
              "Date ",
              /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(SortIcon, { field: "created_at" })
            ] })
          }
        )
      ] }) }),
      /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("tbody", { className: "divide-y divide-gray-100", children: filteredReports.map((report) => {
        const unread = unreadCounts[report.id] || 0;
        const stale = getStaleMeta(report);
        return /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)(
          "tr",
          {
            className: "hover:bg-gray-50 cursor-pointer transition",
            onClick: () => setSelectedReport(report),
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("td", { className: "px-3 py-2.5 max-w-[280px]", children: [
                /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { className: "flex items-center gap-2", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("span", { className: "font-medium text-gray-900 truncate", children: report.title }),
                  unread > 0 && /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("span", { className: "inline-flex min-w-[18px] items-center justify-center rounded-full bg-purple-100 px-1.5 text-[10px] font-bold text-purple-700", children: unread }),
                  stale.isStale && /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("span", { className: "inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(import_fi14.FiClock, { size: 10 }),
                    "Stale ",
                    stale.ageDays,
                    "d"
                  ] })
                ] }),
                report.types.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("div", { className: "flex gap-1 mt-0.5", children: report.types.slice(0, 2).map((t) => /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(
                  "span",
                  {
                    className: "text-[0.6rem] px-1.5 py-0.5 rounded bg-gray-100 text-gray-500",
                    children: t
                  },
                  t
                )) })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("td", { className: "px-3 py-2.5", children: /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(
                "span",
                {
                  className: `inline-block px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[report.status] || "bg-gray-100 text-gray-600"}`,
                  children: report.status
                }
              ) }),
              /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("td", { className: "px-3 py-2.5", children: /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(
                "span",
                {
                  className: `inline-block px-2 py-0.5 rounded-full text-xs font-medium ${SEVERITY_COLORS[report.severity] || "bg-gray-100 text-gray-600"}`,
                  children: report.severity
                }
              ) }),
              /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("td", { className: "px-3 py-2.5 hidden md:table-cell", children: /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { className: "flex items-center gap-1 text-xs text-gray-500", children: [
                /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("span", { className: "truncate max-w-[140px]", children: getPageLabel(report.page_url) }),
                onNavigateToPage && /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(
                  "button",
                  {
                    type: "button",
                    className: "flex-shrink-0 p-0.5 rounded hover:bg-gray-200 text-gray-400 hover:text-gray-600",
                    onClick: (e) => {
                      e.stopPropagation();
                      onNavigateToPage(report.page_url, report.id);
                    },
                    title: "Go to page",
                    children: /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(import_fi14.FiExternalLink, { size: 12 })
                  }
                )
              ] }) }),
              /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("td", { className: "px-3 py-2.5 hidden lg:table-cell text-xs text-gray-500", children: getProfileName(report.assigned_to) || "\u2014" }),
              /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("td", { className: "px-3 py-2.5 hidden lg:table-cell text-xs text-gray-500", children: report.creator?.full_name?.split(/\s+/)[0] || getProfileName(report.created_by) || report.creator?.email?.split("@")[0] || "\u2014" }),
              /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("td", { className: "px-3 py-2.5 hidden md:table-cell", children: stale.isStale ? /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("span", { className: "inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800", children: [
                /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(import_fi14.FiClock, { size: 11 }),
                stale.ageDays,
                "d stale"
              ] }) : /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("span", { className: "inline-flex rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700", children: "Fresh" }) }),
              /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("td", { className: "px-3 py-2.5 text-xs text-gray-500 whitespace-nowrap", children: formatDate(report.created_at) })
            ]
          },
          report.id
        );
      }) })
    ] }) })
  ] });
}

// src/client.ts
var DEFAULT_BASE_PATH = "/api/devnotes";
var normalizeBasePath = (basePath) => {
  const trimmed = (basePath || DEFAULT_BASE_PATH).trim();
  return trimmed.endsWith("/") ? trimmed.slice(0, -1) : trimmed;
};
var buildUrl = (basePath, path, query) => {
  const url = new URL(`${basePath}${path.startsWith("/") ? path : `/${path}`}`, "http://localhost");
  Object.entries(query || {}).forEach(([key, value]) => {
    if (value === void 0) return;
    url.searchParams.set(key, String(value));
  });
  return `${url.pathname}${url.search}`;
};
var defaultCapabilities = {
  ai: false,
  appLink: true
};
var DevNotesRequestError = class extends Error {
  constructor(message, status, forge) {
    super(message);
    this.name = "DevNotesRequestError";
    this.forge = forge;
    this.status = status;
  }
};
var normalizeForge = (raw) => {
  if (!raw || typeof raw !== "object") return null;
  const connected = Boolean(raw.connected);
  let error = null;
  if (raw.error && typeof raw.error === "object") {
    error = {
      path: typeof raw.error.path === "string" ? raw.error.path : "",
      status: typeof raw.error.status === "number" ? raw.error.status : raw.error.status == null ? null : Number(raw.error.status) || null,
      code: typeof raw.error.code === "string" ? raw.error.code : "UNKNOWN",
      message: typeof raw.error.message === "string" ? raw.error.message : "Forge connection failed."
    };
  }
  return { connected, error };
};
function createDevNotesClient(options) {
  const basePath = normalizeBasePath(options.basePath);
  const fetchImpl = options.fetch ?? globalThis.fetch;
  if (typeof fetchImpl !== "function") {
    throw new Error("createDevNotesClient requires a fetch implementation.");
  }
  let latestForgeStatus = null;
  const request = async (path, init = {}) => {
    const token = await options.getAuthToken();
    const headers = new Headers(init.headers || {});
    headers.set("Authorization", `Bearer ${token}`);
    const isFormData = typeof FormData !== "undefined" && init.body instanceof FormData;
    if (!headers.has("Content-Type") && init.body && !isFormData) {
      headers.set("Content-Type", "application/json");
    }
    const response = await fetchImpl(buildUrl(basePath, path, init.query), {
      ...init,
      headers
    });
    const text = await response.text();
    let payload = null;
    try {
      payload = text ? JSON.parse(text) : null;
    } catch {
      payload = null;
    }
    if (payload && typeof payload === "object" && "forge" in payload) {
      latestForgeStatus = normalizeForge(payload.forge);
    }
    if (!response.ok) {
      const message = payload?.error?.message || payload?.error || payload?.message || `Request failed with status ${response.status}`;
      throw new DevNotesRequestError(
        typeof message === "string" ? message : `Request failed with status ${response.status}`,
        response.status,
        latestForgeStatus
      );
    }
    return payload;
  };
  const extractReports = (payload) => {
    if (Array.isArray(payload)) return payload;
    if (payload && Array.isArray(payload.reports)) return payload.reports;
    if (payload && Array.isArray(payload.tasks)) return payload.tasks;
    return [];
  };
  const extractTask = (payload) => {
    if (payload && typeof payload === "object") {
      if (payload.report && typeof payload.report === "object") return payload.report;
      if (payload.task && typeof payload.task === "object") return payload.task;
    }
    return payload;
  };
  const fetchTasks = async () => extractReports(await request("/tasks"));
  const createTask = async (data) => extractTask(
    await request("/tasks", {
      method: "POST",
      body: JSON.stringify(data)
    })
  );
  const updateTask = async (id, data) => extractTask(
    await request(`/tasks/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(data)
    })
  );
  const deleteTask = async (id) => {
    await request(`/tasks/${encodeURIComponent(id)}`, { method: "DELETE" });
  };
  const uploadAttachment = async (file, filename, meta) => {
    const form = new FormData();
    form.append("file", file, filename);
    if (meta?.pageUrl) form.append("pageUrl", meta.pageUrl);
    if (meta?.taskId) form.append("taskId", meta.taskId);
    const payload = await request("/attachments", {
      method: "POST",
      body: form
    });
    const attachment = payload && typeof payload === "object" && payload.attachment ? payload.attachment : payload;
    return attachment;
  };
  const fetchTaskTypes = async () => await request("/task-types");
  const createTaskType = async (name) => await request("/task-types", {
    method: "POST",
    body: JSON.stringify({ name })
  });
  const deleteTaskType = async (id) => {
    await request(`/task-types/${encodeURIComponent(id)}`, { method: "DELETE" });
  };
  const fetchTaskLists = async () => await request("/task-lists");
  const createTaskList = async (name) => await request("/task-lists", {
    method: "POST",
    body: JSON.stringify({ name })
  });
  const fetchMessages = async (taskId) => await request(`/tasks/${encodeURIComponent(taskId)}/messages`);
  const createMessage = async (taskId, body) => await request(`/tasks/${encodeURIComponent(taskId)}/messages`, {
    method: "POST",
    body: JSON.stringify({ body })
  });
  return {
    getForgeStatus: () => latestForgeStatus,
    fetchTasks,
    createTask,
    uploadAttachment,
    updateTask,
    deleteTask,
    fetchTaskTypes,
    createTaskType,
    deleteTaskType,
    fetchTaskLists,
    createTaskList,
    fetchMessages,
    createMessage,
    updateMessage: async (id, body) => await request(`/messages/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify({ body })
    }),
    deleteMessage: async (id) => {
      await request(`/messages/${encodeURIComponent(id)}`, { method: "DELETE" });
    },
    markMessagesAsRead: async (messageIds) => {
      await request("/messages/read", {
        method: "POST",
        body: JSON.stringify({ messageIds })
      });
    },
    fetchUnreadCounts: async () => await request("/unread-counts"),
    fetchCollaborators: async (ids) => await request("/collaborators", {
      query: ids && ids.length ? { ids: ids.join(",") } : void 0
    }),
    fetchProfiles: async (ids) => {
      if (ids.length === 0) return [];
      return await request("/collaborators", {
        query: { ids: ids.join(",") }
      });
    },
    fetchCapabilities: async () => {
      try {
        return await request("/capabilities");
      } catch {
        return defaultCapabilities;
      }
    },
    getAppLinkStatus: async () => await request("/app-link", { method: "GET" }),
    linkApp: async (input) => await request("/app-link", {
      method: "POST",
      body: JSON.stringify(input)
    }),
    unlinkApp: async () => {
      await request("/app-link", { method: "DELETE" });
    },
    fetchBugReports: fetchTasks,
    createBugReport: createTask,
    updateBugReport: updateTask,
    deleteBugReport: deleteTask,
    fetchBugReportTypes: fetchTaskTypes,
    createBugReportType: createTaskType,
    deleteBugReportType: deleteTaskType
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  DevNotesButton,
  DevNotesContext,
  DevNotesDiscussion,
  DevNotesDot,
  DevNotesForgeBanner,
  DevNotesForm,
  DevNotesMenu,
  DevNotesOverlay,
  DevNotesProvider,
  DevNotesRequestError,
  DevNotesStepDot,
  DevNotesStoryRecorder,
  DevNotesStoryStepsBuilder,
  DevNotesTaskList,
  DevNotesTaskListModal,
  USER_STORY_TYPE_NAME,
  boxesOverlap,
  buildAiFixPayload,
  buildCaptureContext,
  buildForgeDebugPrompt,
  calculateBugPositionFromPoint,
  captureScreenshot,
  computeMenuRowBoxes,
  createDevNotesClient,
  deriveRouteLabelFromUrl,
  detectBrowserName,
  formatAiFixPayloadForCopy,
  getInitialNarrativeTab,
  getInitialTaskStatus,
  isProofCaptureSupported,
  isRecordingSupported,
  menuKnobStyle,
  menuPalette,
  menuPanelStyle,
  menuPanelStyleFor,
  menuRowStyle,
  menuRowStyleFor,
  normalizePageUrl,
  readDocumentMenuScheme,
  resolveBugReportCoordinates,
  resolveMenuScheme,
  shouldRequireExplicitStatusSelection,
  startRecording,
  useBugReportPosition,
  useDevNotes
});
