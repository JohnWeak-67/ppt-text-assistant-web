"use strict";
(() => {
  var __defProp = Object.defineProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };

  // ../ppt-rule-engine/src/types.ts
  var RULE_METAS = {
    LEADING_SPACE: {
      ruleId: "LEADING_SPACE",
      severity: "error",
      defaultEnabled: true,
      description: "\u6BB5\u9996\u7A7A\u683C"
    },
    TRAILING_SPACE: {
      ruleId: "TRAILING_SPACE",
      severity: "hint",
      defaultEnabled: true,
      description: "\u6BB5\u5C3E\u7A7A\u683C"
    },
    CONSECUTIVE_SPACE: {
      ruleId: "CONSECUTIVE_SPACE",
      severity: "error",
      defaultEnabled: true,
      description: "\u8FDE\u7EED\u7A7A\u683C"
    },
    LINE_BREAK_LEADING_SPACE: {
      ruleId: "LINE_BREAK_LEADING_SPACE",
      severity: "error",
      defaultEnabled: true,
      description: "\u624B\u52A8\u6362\u884C\u540E\u884C\u9996\u7A7A\u683C"
    },
    CJK_ABNORMAL_SPACE: {
      ruleId: "CJK_ABNORMAL_SPACE",
      severity: "warning",
      defaultEnabled: true,
      description: "\u4E2D\u6587\u95F4\u5F02\u5E38\u7A7A\u683C"
    },
    WORD_SPLIT_BY_SPACE: {
      ruleId: "WORD_SPLIT_BY_SPACE",
      severity: "hint",
      defaultEnabled: false,
      description: "\u82F1\u6587\u5355\u8BCD\u88AB\u7A7A\u683C\u62C6\u5F00"
    },
    SPACE_BEFORE_PUNCTUATION: {
      ruleId: "SPACE_BEFORE_PUNCTUATION",
      severity: "hint",
      defaultEnabled: true,
      description: "\u6807\u70B9\u524D\u7A7A\u683C"
    },
    MIXED_WIDTH_SPACE: {
      ruleId: "MIXED_WIDTH_SPACE",
      severity: "hint",
      defaultEnabled: true,
      description: "\u5168\u89D2/\u534A\u89D2\u7A7A\u683C\u6DF7\u7528"
    },
    INVISIBLE_CHAR: {
      ruleId: "INVISIBLE_CHAR",
      severity: "hint",
      defaultEnabled: true,
      description: "\u5236\u8868\u7B26/\u4E0D\u53EF\u89C1\u5B57\u7B26"
    }
  };
  var RULE_IDS = Object.keys(RULE_METAS);

  // ../ppt-rule-engine/src/titleCase.ts
  var DEFAULT_MINOR_WORDS = [
    // articles
    "a",
    "an",
    "the",
    // coordinating conjunctions
    "and",
    "but",
    "or",
    "nor",
    "for",
    "so",
    "yet",
    // prepositions
    "of",
    "in",
    "on",
    "at",
    "to",
    "from",
    "by",
    "with",
    "about",
    "above",
    "across",
    "after",
    "against",
    "along",
    "amid",
    "among",
    "around",
    "as",
    "before",
    "behind",
    "below",
    "beneath",
    "beside",
    "between",
    "beyond",
    "during",
    "except",
    "inside",
    "into",
    "like",
    "near",
    "onto",
    "out",
    "over",
    "past",
    "per",
    "since",
    "than",
    "through",
    "till",
    "toward",
    "under",
    "until",
    "up",
    "upon",
    "via",
    "within",
    "without"
  ];
  var DEFAULT_PROTECTED_WORDS = {
    ai: "AI",
    api: "API",
    aws: "AWS",
    css: "CSS",
    chatgpt: "ChatGPT",
    ebay: "eBay",
    fifa: "FIFA",
    gitlab: "GitLab",
    github: "GitHub",
    gpt: "GPT",
    html: "HTML",
    iaas: "IaaS",
    ios: "iOS",
    ipad: "iPad",
    iphone: "iPhone",
    ipod: "iPod",
    json: "JSON",
    js: "JS",
    macos: "macOS",
    nasa: "NASA",
    nato: "NATO",
    paas: "PaaS",
    ppt: "PPT",
    pptx: "PPTX",
    saas: "SaaS",
    sdk: "SDK",
    sql: "SQL",
    ui: "UI",
    unesco: "UNESCO",
    ux: "UX",
    xml: "XML",
    // Common business / tech acronyms that the all-caps normaliser would
    // otherwise turn into "Ibm", "Ceo", ...
    ceo: "CEO",
    cfo: "CFO",
    crm: "CRM",
    cto: "CTO",
    cpu: "CPU",
    erp: "ERP",
    faq: "FAQ",
    gpu: "GPU",
    ibm: "IBM",
    kpi: "KPI",
    led: "LED",
    pdf: "PDF",
    qa: "QA",
    roi: "ROI",
    seo: "SEO",
    url: "URL",
    usb: "USB",
    vpn: "VPN"
  };
  var SPLIT_DELIMITERS = /* @__PURE__ */ new Set(["-", ":", "/"]);
  function isSplitDelimiter(c) {
    return SPLIT_DELIMITERS.has(c) || /\s/.test(c);
  }
  function isWordChar(c) {
    return /[\p{L}\p{N}'’]/u.test(c);
  }
  function matchProtected(s, i) {
    const rest = s.slice(i);
    let m;
    if (m = /^(?:[a-z][a-z0-9+.-]*:\/\/|www\.)\S*/i.exec(rest)) return trimTrailingPunct(m[0]);
    if (m = /^[a-z0-9._%+-]+@\S+/i.exec(rest)) return trimTrailingPunct(m[0]);
    if (m = /^[a-z]:[\\/]\S*/i.exec(rest)) return trimTrailingPunct(m[0]);
    if (m = /^\\\\\S*/.exec(rest)) return trimTrailingPunct(m[0]);
    if (m = /^[a-z](?:\.[a-z])+\.?/i.exec(rest)) return m[0];
    if (m = /^\d+(?:[.,]\d+)*/.exec(rest)) return m[0];
    return "";
  }
  var TRAILING_PUNCT_RE = /[.,;:!?)\]}\"'”’》」』）】]+$/;
  function trimTrailingPunct(s) {
    return s.replace(TRAILING_PUNCT_RE, "");
  }
  function tokenize(input) {
    const tokens = [];
    const n = input.length;
    let i = 0;
    while (i < n) {
      const prot = matchProtected(input, i);
      if (prot) {
        tokens.push({ kind: "protected", value: prot });
        i += prot.length;
        continue;
      }
      const c = input[i];
      if (isSplitDelimiter(c)) {
        tokens.push({ kind: "delim", value: c });
        i += 1;
        continue;
      }
      if (isWordChar(c)) {
        let j2 = i;
        while (j2 < n && isWordChar(input[j2])) j2 += 1;
        tokens.push({ kind: "word", value: input.slice(i, j2) });
        i = j2;
        continue;
      }
      let j = i;
      while (j < n && !isWordChar(input[j]) && !isSplitDelimiter(input[j])) j += 1;
      tokens.push({ kind: "punct", value: input.slice(i, j) });
      i = j;
    }
    return tokens;
  }
  function capitalizeFirst(word) {
    return word.charAt(0).toUpperCase() + word.slice(1);
  }
  function capitalizeFirstLowerRest(word) {
    return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
  }
  function toLowerSet(words) {
    const s = /* @__PURE__ */ new Set();
    for (const w of words) s.add(w.toLowerCase());
    return s;
  }
  function toProtectedMap(p) {
    const m = /* @__PURE__ */ new Map();
    if (p instanceof Map) {
      for (const [k, v] of p) m.set(k.toLowerCase(), v);
    } else {
      const record = p;
      for (const k of Object.keys(record)) m.set(k.toLowerCase(), record[k]);
    }
    return m;
  }
  function lookupProtected(word, map) {
    const lower = word.toLowerCase();
    const exact = map.get(lower);
    if (exact !== void 0) return exact;
    const m = /^(.+)(['’]s)$/.exec(lower);
    if (m) {
      const stem = map.get(m[1]);
      if (stem !== void 0) return stem + word.slice(m[1].length);
    }
    return void 0;
  }
  function isPredominantlyUpper(input) {
    let upper = 0;
    let lower = 0;
    for (let i = 0; i < input.length; i += 1) {
      const c = input[i];
      if (c >= "A" && c <= "Z") upper += 1;
      else if (c >= "a" && c <= "z") lower += 1;
    }
    const total = upper + lower;
    return total >= 2 && upper / total >= 0.9;
  }
  function isAllCapsWord(word) {
    let letters = 0;
    for (let i = 0; i < word.length; i += 1) {
      const c = word[i];
      if (c >= "a" && c <= "z") return false;
      if (c >= "A" && c <= "Z") letters += 1;
      else if (c >= "0" && c <= "9") return false;
    }
    return letters >= 2;
  }
  function transformWord(word, ctx) {
    const protectedWord = lookupProtected(word, ctx.protectedMap);
    if (protectedWord !== void 0) return protectedWord;
    if (word.startsWith("'") || word.startsWith("\u2019")) {
      return ctx.forceCap ? capitalizeFirst(word) : word.toLowerCase();
    }
    if (ctx.forceCap) {
      if (ctx.allCaps && isAllCapsWord(word)) return capitalizeFirstLowerRest(word);
      return ctx.forceLower ? capitalizeFirstLowerRest(word) : capitalizeFirst(word);
    }
    if (ctx.minor.has(word.toLowerCase())) {
      return word.toLowerCase();
    }
    if (ctx.allCaps && isAllCapsWord(word)) return capitalizeFirstLowerRest(word);
    return ctx.forceLower ? capitalizeFirstLowerRest(word) : capitalizeFirst(word);
  }
  function toTitleCase(input, options = {}) {
    if (input.length === 0) return input;
    const minor = toLowerSet(options.minorWords ?? DEFAULT_MINOR_WORDS);
    const protectedMap = toProtectedMap(options.protectedWords ?? DEFAULT_PROTECTED_WORDS);
    const hyphenStrategy = options.hyphenStrategy ?? "chicago";
    const capFirst = options.capitalizeFirstWord ?? true;
    const capLast = options.capitalizeLastWord ?? true;
    const capAfterColon = options.capitalizeAfterColon ?? true;
    const forceLower = options.forceLowercase ?? false;
    const allCapsOption = options.normalizeAllCaps ?? "auto";
    const allCaps = allCapsOption === true || allCapsOption === "auto" && isPredominantlyUpper(input);
    const tokens = tokenize(input);
    const wordIndices = [];
    for (let k = 0; k < tokens.length; k += 1) {
      if (tokens[k].kind === "word" || tokens[k].kind === "protected") wordIndices.push(k);
    }
    const firstIdx = wordIndices[0];
    const lastIdx = wordIndices[wordIndices.length - 1];
    let pendingCap = false;
    const out = [];
    for (let k = 0; k < tokens.length; k += 1) {
      const t = tokens[k];
      if (t.kind === "delim") {
        if (t.value === ":" && capAfterColon) pendingCap = true;
        else if (t.value === "-" && hyphenStrategy === "ap") pendingCap = true;
        out.push(t.value);
        continue;
      }
      if (t.kind === "punct") {
        out.push(t.value);
        continue;
      }
      const isFirst = k === firstIdx;
      const isLast = k === lastIdx;
      const forceCap = isFirst && capFirst || isLast && capLast || pendingCap;
      out.push(
        t.kind === "protected" ? t.value : transformWord(t.value, { minor, protectedMap, forceLower, forceCap, allCaps })
      );
      pendingCap = false;
    }
    return out.join("");
  }

  // ../ppt-rule-engine/src/spaceRules.ts
  var SPACE_HALF = " ";
  var SPACE_NBSP = "\xA0";
  var SPACE_FULL = "\u3000";
  function isSpace(c) {
    return c === SPACE_HALF || c === SPACE_NBSP || c === SPACE_FULL;
  }
  function isHan(c) {
    const code = c.charCodeAt(0);
    return code >= 13312 && code <= 19903 || // CJK Extension A
    code >= 19968 && code <= 40959 || // CJK Unified Ideographs
    code >= 63744 && code <= 64255;
  }
  function isInvisible(c) {
    const code = c.charCodeAt(0);
    if (code === 127) return true;
    if (code < 32 && code !== 10 && code !== 13 && code !== 11) return true;
    return code === 173 || code === 8203 || code === 8204 || code === 8205 || code === 8288 || code === 65279;
  }
  var CLOSING_PUNCT = /* @__PURE__ */ new Set([
    ".",
    ",",
    ";",
    ":",
    "!",
    "?",
    "\u2026",
    ")",
    "]",
    "}",
    "\u3002",
    "\uFF0C",
    "\u3001",
    "\uFF1B",
    "\uFF1A",
    "\uFF01",
    "\uFF1F",
    "\uFF09",
    "\u3011",
    "\u300B",
    "\u300D",
    "\u300F",
    "\u3009",
    "\u3015"
  ]);
  var CJK_PUNCT = /* @__PURE__ */ new Set([
    "\u3002",
    "\uFF0C",
    "\u3001",
    "\uFF1B",
    "\uFF1A",
    "\uFF01",
    "\uFF1F",
    "\u2026",
    "\uFF08",
    "\uFF09",
    "\u3010",
    "\u3011",
    "\u300A",
    "\u300B",
    "\u300C",
    "\u300D",
    "\u300E",
    "\u300F",
    "\u3008",
    "\u3009",
    "\u3014",
    "\u3015",
    "\u3016",
    "\u3017",
    "\u3018",
    "\u3019",
    "\u301A",
    "\u301B",
    "\u201C",
    "\u201D",
    "\u2018",
    "\u2019",
    "\uFE50",
    "\uFE51",
    "\uFE52",
    "\uFE54",
    "\uFE55",
    "\uFE56",
    "\uFE57"
  ]);
  function splitParagraphs(text) {
    const out = [];
    let start = 0;
    let index = 1;
    for (let i = 0; i < text.length; i += 1) {
      if (text[i] === "\v") {
        out.push({ content: text.slice(start, i), start, index });
        index += 1;
        start = i + 1;
      }
    }
    out.push({ content: text.slice(start), start, index });
    return out;
  }
  function paragraphIndexOf(text, offset) {
    let p = 1;
    for (let i = 0; i < offset; i += 1) if (text[i] === "\v") p += 1;
    return p;
  }
  var CONTEXT_BEFORE = 15;
  var CONTEXT_AFTER = 15;
  function escapeContext(s) {
    return s.replace(/\r\n/g, "\u21B5").replace(/\u000B/g, "\xB6").replace(/[\r\n]/g, "\u21B5").replace(/\t/g, "\u2192").replace(/[\u200b\u200c\u200d\u2060\ufeff\u00ad]/g, "\xB7");
  }
  function makeContext(text, offset, length) {
    const start = Math.max(0, offset - CONTEXT_BEFORE);
    const end = Math.min(text.length, offset + length + CONTEXT_AFTER);
    const frag = escapeContext(text.slice(start, end));
    return `${start > 0 ? "..." : ""}${frag}${end < text.length ? "..." : ""}`;
  }
  function detectLeadingSpace(text) {
    const issues = [];
    for (const p of splitParagraphs(text)) {
      let j = 0;
      while (j < p.content.length && isSpace(p.content[j])) j += 1;
      if (j > 0) {
        issues.push({
          paragraphIndex: p.index,
          charOffset: p.start,
          charLength: j,
          ruleId: "LEADING_SPACE",
          context: makeContext(text, p.start, j),
          severity: "error"
        });
      }
    }
    return issues;
  }
  function detectTrailingSpace(text) {
    const issues = [];
    for (const p of splitParagraphs(text)) {
      let j = p.content.length;
      while (j > 0 && isSpace(p.content[j - 1])) j -= 1;
      if (j < p.content.length) {
        issues.push({
          paragraphIndex: p.index,
          charOffset: p.start + j,
          charLength: p.content.length - j,
          ruleId: "TRAILING_SPACE",
          context: makeContext(text, p.start + j, p.content.length - j),
          severity: "hint"
        });
      }
    }
    return issues;
  }
  function detectConsecutiveSpace(text) {
    const issues = [];
    let i = 0;
    while (i < text.length) {
      if (isSpace(text[i])) {
        let j = i;
        while (j < text.length && isSpace(text[j])) j += 1;
        if (j - i >= 2) {
          issues.push({
            paragraphIndex: paragraphIndexOf(text, i),
            charOffset: i,
            charLength: j - i,
            ruleId: "CONSECUTIVE_SPACE",
            context: makeContext(text, i, j - i),
            severity: "error"
          });
        }
        i = j;
      } else {
        i += 1;
      }
    }
    return issues;
  }
  function detectLineBreakLeadingSpace(text) {
    const issues = [];
    let i = 0;
    while (i < text.length) {
      const c = text[i];
      if (c === "\r" || c === "\n") {
        let breakEnd = i + 1;
        if (c === "\r" && text[i + 1] === "\n") breakEnd = i + 2;
        let j = breakEnd;
        while (j < text.length && isSpace(text[j])) j += 1;
        if (j > breakEnd) {
          issues.push({
            paragraphIndex: paragraphIndexOf(text, breakEnd),
            charOffset: breakEnd,
            charLength: j - breakEnd,
            ruleId: "LINE_BREAK_LEADING_SPACE",
            context: makeContext(text, breakEnd, j - breakEnd),
            severity: "error"
          });
        }
        i = breakEnd;
      } else {
        i += 1;
      }
    }
    return issues;
  }
  function detectCjkAbnormalSpace(text) {
    const issues = [];
    let i = 1;
    while (i < text.length) {
      if (!isSpace(text[i])) {
        i += 1;
        continue;
      }
      const previousChar = text[i - 1];
      let j = i;
      while (j < text.length && isSpace(text[j])) j += 1;
      const spaceLength = j - i;
      const betweenHanCharacters = isHan(previousChar) && j < text.length && isHan(text[j]);
      const afterChinesePunctuation = CJK_PUNCT.has(previousChar) && spaceLength === 1;
      if (betweenHanCharacters || afterChinesePunctuation) {
        issues.push({
          paragraphIndex: paragraphIndexOf(text, i),
          charOffset: i,
          charLength: spaceLength,
          ruleId: "CJK_ABNORMAL_SPACE",
          context: makeContext(text, i, spaceLength),
          severity: "warning"
        });
      }
      i = j;
    }
    return issues;
  }
  function detectWordSplitBySpace(text, dictionary) {
    if (!dictionary) return [];
    const issues = [];
    const re = /([A-Za-z]{2,}) ([A-Za-z]{2,})/g;
    let m;
    while (m = re.exec(text)) {
      const joined = (m[1] + m[2]).toLowerCase();
      const known = typeof dictionary === "function" ? dictionary(joined) : dictionary.has(joined);
      if (known) {
        const offset = m.index + m[1].length;
        issues.push({
          paragraphIndex: paragraphIndexOf(text, offset),
          charOffset: offset,
          charLength: 1,
          ruleId: "WORD_SPLIT_BY_SPACE",
          context: makeContext(text, offset, 1),
          severity: "hint"
        });
      }
    }
    return issues;
  }
  function detectSpaceBeforePunctuation(text) {
    const issues = [];
    for (let i = 0; i < text.length - 1; i += 1) {
      if (isSpace(text[i]) && CLOSING_PUNCT.has(text[i + 1])) {
        issues.push({
          paragraphIndex: paragraphIndexOf(text, i),
          charOffset: i,
          charLength: 1,
          ruleId: "SPACE_BEFORE_PUNCTUATION",
          context: makeContext(text, i, 1),
          severity: "hint"
        });
      }
    }
    return issues;
  }
  function detectMixedWidthSpace(text) {
    const issues = [];
    for (const p of splitParagraphs(text)) {
      let hasHalf = false;
      let hasFull = false;
      for (const c of p.content) {
        if (c === SPACE_HALF) hasHalf = true;
        else if (c === SPACE_FULL) hasFull = true;
      }
      if (hasHalf && hasFull) {
        for (let k = 0; k < p.content.length; k += 1) {
          if (p.content[k] === SPACE_FULL) {
            issues.push({
              paragraphIndex: p.index,
              charOffset: p.start + k,
              charLength: 1,
              ruleId: "MIXED_WIDTH_SPACE",
              context: makeContext(text, p.start + k, 1),
              severity: "hint"
            });
          }
        }
      }
    }
    return issues;
  }
  function detectInvisibleChar(text) {
    const issues = [];
    let i = 0;
    while (i < text.length) {
      if (isInvisible(text[i])) {
        let j = i;
        while (j < text.length && isInvisible(text[j])) j += 1;
        issues.push({
          paragraphIndex: paragraphIndexOf(text, i),
          charOffset: i,
          charLength: j - i,
          ruleId: "INVISIBLE_CHAR",
          context: makeContext(text, i, j - i),
          severity: "hint"
        });
        i = j;
      } else {
        i += 1;
      }
    }
    return issues;
  }
  var DETECTORS = {
    LEADING_SPACE: (t) => detectLeadingSpace(t),
    TRAILING_SPACE: (t) => detectTrailingSpace(t),
    CONSECUTIVE_SPACE: (t) => detectConsecutiveSpace(t),
    LINE_BREAK_LEADING_SPACE: (t) => detectLineBreakLeadingSpace(t),
    CJK_ABNORMAL_SPACE: (t) => detectCjkAbnormalSpace(t),
    WORD_SPLIT_BY_SPACE: (t, o) => detectWordSplitBySpace(t, o.dictionary),
    SPACE_BEFORE_PUNCTUATION: (t) => detectSpaceBeforePunctuation(t),
    MIXED_WIDTH_SPACE: (t) => detectMixedWidthSpace(t),
    INVISIBLE_CHAR: (t) => detectInvisibleChar(t)
  };
  function resolveEnabled(options) {
    const en = {};
    for (const id of RULE_IDS) en[id] = RULE_METAS[id].defaultEnabled;
    if (options?.enabled) {
      for (const id of RULE_IDS) {
        const v = options.enabled[id];
        if (v !== void 0) en[id] = v;
      }
    }
    return en;
  }
  function scanText(input, options) {
    const en = resolveEnabled(options);
    const opts = options ?? {};
    const textIssues = [];
    for (const id of RULE_IDS) {
      if (!en[id]) continue;
      textIssues.push(...DETECTORS[id](input.text, opts));
    }
    return textIssues.map((ti) => ({
      slideIndex: input.slideIndex,
      slideId: input.slideId,
      shapeId: input.shapeId,
      shapeName: input.shapeName,
      ...ti
    }));
  }
  function scanTexts(inputs, options) {
    return inputs.flatMap((input) => scanText(input, options));
  }

  // src/batch-object/index.ts
  var batch_object_exports = {};
  __export(batch_object_exports, {
    BASE_SHAPE_PATHS: () => BASE_SHAPE_PATHS,
    CATEGORY_LABELS: () => CATEGORY_LABELS,
    DEFAULT_BATCH_SIZE: () => DEFAULT_BATCH_SIZE,
    DEFAULT_PAGE_SIZE: () => DEFAULT_PAGE_SIZE,
    HIDDEN_FLAG: () => HIDDEN_FLAG,
    MAX_PAGE_SIZE: () => MAX_PAGE_SIZE,
    MHUB_TAG_KEYS: () => MHUB_TAG_KEYS,
    OFF_SLIDE_OFFSET: () => OFF_SLIDE_OFFSET,
    TAG_AT: () => TAG_AT,
    TAG_BATCH: () => TAG_BATCH,
    TAG_HIDDEN: () => TAG_HIDDEN,
    TAG_LEFT: () => TAG_LEFT,
    TAG_PREFIX: () => TAG_PREFIX,
    TAG_TOP: () => TAG_TOP,
    anchorOf: () => anchorOf,
    bucketForHide: () => bucketForHide,
    buildHideTags: () => buildHideTags,
    buildShapesLoadPath: () => buildShapesLoadPath,
    canHaveTextFrame: () => canHaveTextFrame,
    canHide: () => canHide,
    chunk: () => chunk,
    clampNumber: () => clampNumber,
    classifyShape: () => classifyShape,
    containsFolded: () => containsFolded,
    countBySlide: () => countBySlide,
    deleteObjects: () => deleteObjects,
    describeHidden: () => describeHidden,
    describeScan: () => describeScan,
    detectCapabilities: () => detectCapabilities,
    detectRuntimeCapabilities: () => detectRuntimeCapabilities,
    estimateSyncs: () => estimateSyncs,
    filterHidden: () => filterHidden,
    findMatches: () => findMatches,
    foldCase: () => foldCase,
    groupBySlide: () => groupBySlide,
    hasReplicationHistory: () => hasReplicationHistory,
    hideObjects: () => hideObjects,
    inSlideScope: () => inSlideScope,
    isHideSupported: () => isHideSupported,
    labelForCategory: () => labelForCategory,
    listReplicaTargets: () => listReplicaTargets,
    locateHit: () => locateHit,
    locateObject: () => locateObject,
    makeProgress: () => makeProgress,
    matchNameReason: () => matchNameReason,
    matchObjects: () => matchObjects,
    matchPositionReason: () => matchPositionReason,
    matchString: () => matchString,
    matchTextReason: () => matchTextReason,
    matchTypeReason: () => matchTypeReason,
    normalizeSearchText: () => normalizeSearchText,
    normalizeTypeName: () => normalizeTypeName,
    pickMasterHubTags: () => pickMasterHubTags,
    planHide: () => planHide,
    planShow: () => planShow,
    previewByName: () => previewByName,
    previewByPosition: () => previewByPosition,
    previewByText: () => previewByText,
    previewByType: () => previewByType,
    previewGroupChildren: () => previewGroupChildren,
    previewRepeatedObjects: () => previewRepeatedObjects,
    previewSelection: () => previewSelection,
    progressRatio: () => progressRatio,
    readHidden: () => readHidden,
    readReferenceObject: () => readReferenceObject,
    readReplicaSource: () => readReplicaSource,
    readSelection: () => readSelection,
    readShapeTags: () => readShapeTags,
    replicaDiagnostics: () => replicaDiagnostics,
    replicaSupportReason: () => replicaSupportReason,
    replicateToSlides: () => replicateToSlides,
    resetReplicationHistory: () => resetReplicationHistory,
    resolveScanOptions: () => resolveScanOptions,
    scanPresentation: () => scanPresentation,
    selectSlide: () => selectSlide,
    shapeLoadPaths: () => shapeLoadPaths,
    showObjects: () => showObjects,
    sortForPreview: () => sortForPreview,
    summarizeShape: () => summarizeShape,
    toSpaceScanInputs: () => toSpaceScanInputs,
    trimText: () => trimText,
    undoLastReplication: () => undoLastReplication,
    validateCriteria: () => validateCriteria
  });

  // src/batch-object/normalize.ts
  var BREAKS = /[\v\r\n]+/g;
  var WIDE_SPACES = /[\u00a0\u3000]/g;
  var SPACE_RUNS = /[ \t]+/g;
  function normalizeSearchText(input) {
    return input.normalize("NFC").replace(BREAKS, " ").replace(WIDE_SPACES, " ").replace(SPACE_RUNS, " ").trim();
  }
  function trimText(input) {
    return input.trim();
  }
  function foldCase(value, caseSensitive) {
    return caseSensitive ? value : value.toLowerCase();
  }
  function matchString(candidate, query, match, caseSensitive) {
    const q = foldCase(normalizeSearchText(query), caseSensitive);
    if (q.length === 0) return false;
    const c = foldCase(normalizeSearchText(candidate), caseSensitive);
    return match === "exact" ? c === q : c.includes(q);
  }
  function clampNumber(value, min, max, fallback) {
    if (!Number.isFinite(value)) return fallback;
    return Math.min(max, Math.max(min, value));
  }

  // src/batch-object/classify.ts
  var CATEGORY_LABELS = {
    textBox: "\u6587\u672C\u6846",
    placeholder: "\u5360\u4F4D\u7B26",
    shape: "\u666E\u901A\u5F62\u72B6",
    image: "\u56FE\u7247",
    line: "\u7EBF\u6761",
    table: "\u8868\u683C",
    chart: "\u56FE\u8868",
    smartArt: "SmartArt",
    group: "\u7EC4\u5408",
    media: "\u5A92\u4F53",
    ole: "OLE \u5BF9\u8C61",
    model3d: "3D \u6A21\u578B",
    ink: "\u58A8\u8FF9",
    other: "\u5176\u4ED6"
  };
  var TEXT_FRAME_TYPES = /* @__PURE__ */ new Set([
    "TextBox",
    "Placeholder",
    "GeometricShape",
    "Freeform",
    "Callout"
  ]);
  function normalizeTypeName(type) {
    return (type ?? "").toString().trim().toLowerCase();
  }
  function canHaveTextFrame(type) {
    const t = normalizeTypeName(type);
    for (const allowed of TEXT_FRAME_TYPES) {
      if (allowed.toLowerCase() === t) return true;
    }
    return false;
  }
  function classifyShape(type, fillType) {
    const t = normalizeTypeName(type);
    const f = (fillType ?? "").toString().toLowerCase();
    switch (t) {
      case "textbox":
        return "textBox";
      case "placeholder":
        return "placeholder";
      case "geometricshape":
      case "freeform":
      case "callout":
        return f === "pictureandtexture" ? "image" : "shape";
      case "image":
        return "image";
      case "line":
        return "line";
      case "table":
        return "table";
      case "chart":
        return "chart";
      case "smartart":
      case "diagram":
        return "smartArt";
      case "group":
        return "group";
      case "media":
        return "media";
      case "model3d":
        return "model3d";
      case "ole":
        return "ole";
      case "ink":
        return "ink";
      case "graphic":
      case "contentapp":
      case "unsupported":
      default:
        return "other";
    }
  }
  function labelForCategory(category) {
    return CATEGORY_LABELS[category] ?? CATEGORY_LABELS.other;
  }
  function detectCapabilities(supports) {
    const has = (version) => {
      try {
        return supports("PowerPointApi", version) === true;
      } catch {
        return false;
      }
    };
    return {
      // `shape.tags` collection.
      tags: has("1.3"),
      // `shape.zOrderPosition`.
      zOrder: has("1.8"),
      // `shape.level` / `shape.group` / `shape.parentGroup`.
      groupLevel: has("1.8"),
      // `shape.getTable()` — note this is a METHOD, not a `table` property.
      tableText: has("1.8")
    };
  }
  function isHideSupported(capabilities) {
    return capabilities.tags === true;
  }

  // src/batch-object/matchEngine.ts
  var EPS = 1e-6;
  function pt(value) {
    return Number.isFinite(value) ? value.toFixed(1) : "?";
  }
  function inSlideScope(summary, scope) {
    switch (scope.kind) {
      case "all":
        return true;
      case "current":
        return summary.slideIndex === scope.currentSlideIndex;
      case "range":
        return summary.slideIndex >= scope.from && summary.slideIndex <= scope.to;
      default:
        return false;
    }
  }
  function anchorOf(box, anchor) {
    if (anchor === "topleft") return { x: box.left, y: box.top };
    return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
  }
  function matchPositionReason(summary, criteria) {
    if (!criteria.includeReferenceSlide && criteria.referenceSlideId) {
      if (summary.slideId === criteria.referenceSlideId) return null;
    }
    if (criteria.compareType && criteria.type && summary.type !== criteria.type) return null;
    const tolerance = Math.max(0, criteria.tolerance);
    const a = anchorOf(summary, criteria.anchor);
    const b = anchorOf(criteria, criteria.anchor);
    const dx = Math.abs(a.x - b.x);
    const dy = Math.abs(a.y - b.y);
    if (dx > tolerance + EPS || dy > tolerance + EPS) return null;
    if (criteria.compareSize) {
      const sizeTolerance = Math.max(0, criteria.sizeTolerance);
      if (Math.abs(summary.width - criteria.width) > sizeTolerance + EPS) return null;
      if (Math.abs(summary.height - criteria.height) > sizeTolerance + EPS) return null;
    }
    let textNote = "";
    if (criteria.compareText) {
      const referenceText = normalizeSearchText(criteria.referenceText ?? "");
      if (referenceText.length > 0) {
        const candidateText = summary.textKind === "frame" ? normalizeSearchText(summary.text ?? "") : "";
        if (candidateText !== referenceText) return null;
        textNote = "\uFF0C\u6587\u672C\u76F8\u540C";
      }
    }
    const where = criteria.anchor === "center" ? "\u4E2D\u5FC3" : "\u5DE6\u4E0A\u89D2";
    const sizeNote = criteria.compareSize ? `\uFF0C\u5C3A\u5BF8 \xB1${pt(criteria.sizeTolerance)}pt` : "";
    return `\u4F4D\u7F6E\u5339\u914D\uFF08${where} ${pt(b.x)}, ${pt(b.y)}\uFF0C\u5BB9\u5DEE \xB1${pt(tolerance)}pt${sizeNote}${textNote}\uFF09`;
  }
  function matchTextReason(summary, criteria) {
    const c = criteria.text;
    if (!c) return null;
    if (summary.textKind !== "frame" || !summary.text) return null;
    if (!matchString(summary.text, c.query, c.match, c.caseSensitive)) return null;
    const how = c.match === "exact" ? "\u5B8C\u5168\u5339\u914D" : "\u5305\u542B";
    return `\u6587\u672C${how}\u300C${c.query.trim()}\u300D`;
  }
  function matchNameReason(summary, criteria) {
    const c = criteria.name;
    if (!c) return null;
    if (!matchString(summary.name, c.query, c.match, c.caseSensitive)) return null;
    const how = c.match === "exact" ? "\u5B8C\u5168\u5339\u914D" : "\u5305\u542B";
    return `\u540D\u79F0${how}\u300C${c.query.trim()}\u300D`;
  }
  function matchTypeReason(summary, criteria) {
    const wanted = criteria.types ?? [];
    if (wanted.length === 0) return null;
    if (!wanted.includes(summary.category)) return null;
    return `\u7C7B\u578B\uFF1A${labelForCategory(summary.category)}`;
  }
  function matchObjects(objects, criteria) {
    const hits = [];
    const includeHidden = criteria.includeHidden === true;
    for (const summary of objects) {
      if (!inSlideScope(summary, criteria.slideScope)) continue;
      if (summary.hidden && !includeHidden) continue;
      if (criteria.mode === "position" && summary.parentIds && summary.parentIds.length > 0 && criteria.includeGroupChildren !== true) {
        continue;
      }
      let reason = null;
      switch (criteria.mode) {
        case "position":
          reason = criteria.position ? matchPositionReason(summary, criteria.position) : null;
          break;
        case "text":
          reason = matchTextReason(summary, criteria);
          break;
        case "name":
          reason = matchNameReason(summary, criteria);
          break;
        case "type":
          reason = matchTypeReason(summary, criteria);
          break;
        default:
          reason = null;
      }
      if (reason !== null) hits.push({ summary, reason });
    }
    return hits.sort(compareHits);
  }
  function compareHits(a, b) {
    if (a.summary.slideIndex !== b.summary.slideIndex) return a.summary.slideIndex - b.summary.slideIndex;
    const az = a.summary.zOrderPosition;
    const bz = b.summary.zOrderPosition;
    if (az !== void 0 && bz !== void 0 && az !== bz) return az - bz;
    if (a.summary.name !== b.summary.name) return a.summary.name < b.summary.name ? -1 : 1;
    return a.summary.shapeId < b.summary.shapeId ? -1 : a.summary.shapeId > b.summary.shapeId ? 1 : 0;
  }
  var POSITION_KEYS = /* @__PURE__ */ new Set([
    "left",
    "top",
    "width",
    "height",
    "type",
    "tolerance",
    "sizeTolerance",
    "anchor",
    "compareSize",
    "compareType",
    "compareText",
    "referenceText",
    "includeReferenceSlide",
    "referenceSlideId"
  ]);
  var QUERY_KEYS = /* @__PURE__ */ new Set(["query", "match", "caseSensitive"]);
  function unknownKeys(value, allowed, label) {
    if (!value) return [];
    return Object.keys(value).filter((key) => !allowed.has(key)).map((key) => `${label} \u542B\u672A\u77E5\u5B57\u6BB5\u300C${key}\u300D\uFF08\u8BF7\u68C0\u67E5\u62FC\u5199\uFF09`);
  }
  function validateCriteria(criteria) {
    const problems = [];
    const scope = criteria.slideScope;
    if (scope.kind === "range") {
      if (!Number.isInteger(scope.from) || !Number.isInteger(scope.to)) {
        problems.push("\u9875\u7801\u8303\u56F4\u5FC5\u987B\u662F\u6574\u6570");
      } else if (scope.from < 1 || scope.to < scope.from) {
        problems.push("\u9875\u7801\u8303\u56F4\u65E0\u6548");
      }
    }
    if (scope.kind === "current" && (!Number.isInteger(scope.currentSlideIndex) || scope.currentSlideIndex < 1)) {
      problems.push("\u672A\u8BFB\u53D6\u5230\u5F53\u524D\u9875");
    }
    switch (criteria.mode) {
      case "position": {
        const p = criteria.position;
        if (!p) {
          problems.push("\u7F3A\u5C11\u53C2\u8003\u5BF9\u8C61\u4F4D\u7F6E");
          break;
        }
        problems.push(...unknownKeys(p, POSITION_KEYS, "position"));
        if (![p.left, p.top, p.width, p.height].every(Number.isFinite)) {
          problems.push("\u53C2\u8003\u5BF9\u8C61\u5750\u6807\u4E0D\u53EF\u7528");
        }
        if (!Number.isFinite(p.tolerance) || p.tolerance < 0) problems.push("\u4F4D\u7F6E\u5BB9\u5DEE\u65E0\u6548");
        if (p.compareSize && (!Number.isFinite(p.sizeTolerance) || p.sizeTolerance < 0)) {
          problems.push("\u5C3A\u5BF8\u5BB9\u5DEE\u65E0\u6548");
        }
        break;
      }
      case "text":
        if (!criteria.text || normalizeSearchText(criteria.text.query).length === 0) {
          problems.push("\u8BF7\u8F93\u5165\u8981\u641C\u7D22\u7684\u6587\u672C");
        } else {
          problems.push(...unknownKeys(criteria.text, QUERY_KEYS, "text"));
        }
        break;
      case "name":
        if (!criteria.name || normalizeSearchText(criteria.name.query).length === 0) {
          problems.push("\u8BF7\u8F93\u5165\u5BF9\u8C61\u540D\u79F0");
        } else {
          problems.push(...unknownKeys(criteria.name, QUERY_KEYS, "name"));
        }
        break;
      case "type":
        if (!criteria.types || criteria.types.length === 0) problems.push("\u8BF7\u81F3\u5C11\u9009\u62E9\u4E00\u79CD\u5BF9\u8C61\u7C7B\u578B");
        break;
      default:
        problems.push("\u672A\u77E5\u7684\u5904\u7406\u65B9\u5F0F");
    }
    return problems;
  }
  function countBySlide(hits) {
    const slides = /* @__PURE__ */ new Set();
    for (const hit of hits) slides.add(hit.summary.slideIndex);
    return { slides: slides.size, shapes: hits.length };
  }
  function containsFolded(haystack, needle) {
    return foldCase(normalizeSearchText(haystack), false).includes(foldCase(normalizeSearchText(needle), false));
  }

  // src/batch-object/hideProtocol.ts
  var TAG_PREFIX = "MHUB_";
  var TAG_HIDDEN = "MHUB_HIDDEN";
  var TAG_LEFT = "MHUB_LEFT";
  var TAG_TOP = "MHUB_TOP";
  var TAG_AT = "MHUB_AT";
  var TAG_BATCH = "MHUB_BATCH";
  var MHUB_TAG_KEYS = [TAG_HIDDEN, TAG_LEFT, TAG_TOP, TAG_AT, TAG_BATCH];
  var OFF_SLIDE_OFFSET = 2e4;
  var HIDDEN_FLAG = "1";
  function parseCoord(raw) {
    if (raw === void 0) return Number.NaN;
    const trimmed = raw.trim();
    if (trimmed === "") return Number.NaN;
    const value = Number(trimmed);
    return Number.isFinite(value) ? value : Number.NaN;
  }
  function pickMasterHubTags(tags) {
    const out = {};
    if (!tags) return out;
    for (const key of Object.keys(tags)) {
      const upper = key.toUpperCase();
      if (upper.startsWith(TAG_PREFIX)) out[upper] = tags[key];
    }
    return out;
  }
  function readHidden(tags) {
    if (!tags) return void 0;
    const flag = tags[TAG_HIDDEN];
    if (flag !== HIDDEN_FLAG) return void 0;
    const batch = tags[TAG_BATCH];
    return {
      kind: "offslide",
      left: parseCoord(tags[TAG_LEFT]),
      top: parseCoord(tags[TAG_TOP]),
      at: tags[TAG_AT] ?? "",
      ...batch ? { batch } : {}
    };
  }
  function buildHideTags(mark) {
    return {
      [TAG_HIDDEN]: HIDDEN_FLAG,
      [TAG_LEFT]: String(mark.left),
      [TAG_TOP]: String(mark.top),
      [TAG_AT]: mark.at,
      [TAG_BATCH]: mark.batch ?? ""
    };
  }
  function canHide(summary, capabilities) {
    return isHideSupported(capabilities) && !summary.hidden;
  }
  function planHide(summary, capabilities, now = /* @__PURE__ */ new Date(), batch = now.toISOString()) {
    if (!canHide(summary, capabilities)) return null;
    if (!Number.isFinite(summary.left) || !Number.isFinite(summary.top)) return null;
    const mark = {
      kind: "offslide",
      left: summary.left,
      top: summary.top,
      at: now.toISOString(),
      batch
    };
    const width = Number.isFinite(summary.width) ? Math.max(0, summary.width) : 0;
    const newLeft = -(OFF_SLIDE_OFFSET + width);
    return {
      slideIndex: summary.slideIndex,
      slideId: summary.slideId,
      shapeId: summary.shapeId,
      name: summary.name,
      left: newLeft,
      top: summary.top,
      tags: buildHideTags(mark),
      batch,
      originalLeft: mark.left,
      originalTop: mark.top
    };
  }
  function planShow(summary) {
    const mark = summary.hidden;
    if (!mark) return { ok: false, reason: "\u8BE5\u5BF9\u8C61\u6CA1\u6709\u88AB Master Hub \u9690\u85CF" };
    if (!Number.isFinite(mark.left) || !Number.isFinite(mark.top)) {
      return { ok: false, reason: "\u9690\u85CF\u8BB0\u5F55\u7F3A\u5C11\u539F\u59CB\u5750\u6807\uFF0C\u65E0\u6CD5\u7CBE\u786E\u6062\u590D" };
    }
    return {
      ok: true,
      plan: {
        slideIndex: summary.slideIndex,
        slideId: summary.slideId,
        shapeId: summary.shapeId,
        name: summary.name,
        left: mark.left,
        top: mark.top,
        removeKeys: [TAG_HIDDEN, TAG_LEFT, TAG_TOP, TAG_AT, TAG_BATCH]
      }
    };
  }
  function describeHidden(mark) {
    if (!mark) return "";
    const left = Number.isFinite(mark.left) ? mark.left.toFixed(1) : "?";
    const top = Number.isFinite(mark.top) ? mark.top.toFixed(1) : "?";
    return `\u5DF2\u9690\u85CF\uFF08\u539F\u4F4D\u7F6E ${left}, ${top}\uFF09`;
  }
  function filterHidden(objects) {
    return objects.filter((o) => o.hidden !== void 0);
  }
  function bucketForHide(objects, capabilities) {
    const hideable = [];
    const alreadyHidden = [];
    const unsupported = [];
    for (const o of objects) {
      if (o.hidden) alreadyHidden.push(o);
      else if (canHide(o, capabilities)) hideable.push(o);
      else unsupported.push(o);
    }
    return { hideable, alreadyHidden, unsupported };
  }

  // src/batch-object/scanPlan.ts
  var DEFAULT_PAGE_SIZE = 25;
  var MAX_PAGE_SIZE = 100;
  function chunk(items, size) {
    const pageSize = Number.isFinite(size) && size >= 1 ? Math.min(MAX_PAGE_SIZE, Math.floor(size)) : DEFAULT_PAGE_SIZE;
    const out = [];
    for (let i = 0; i < items.length; i += pageSize) {
      out.push(items.slice(i, i + pageSize));
    }
    return out;
  }
  var BASE_SHAPE_PATHS = [
    "items/id",
    "items/name",
    "items/type",
    "items/left",
    "items/top",
    "items/width",
    "items/height",
    "items/fill/type"
  ];
  function shapeLoadPaths(capabilities, needTags) {
    const paths = [...BASE_SHAPE_PATHS];
    if (capabilities.zOrder) paths.push("items/zOrderPosition");
    if (capabilities.groupLevel) paths.push("items/level");
    if (needTags && capabilities.tags) {
      paths.push("items/tags/items/key", "items/tags/items/value");
    }
    return paths;
  }
  function buildShapesLoadPath(capabilities, needTags) {
    return shapeLoadPaths(capabilities, needTags).join(",");
  }
  function estimateSyncs(totalSlides, pageSize, needTextOrTags, quality = "typical") {
    const pages = chunk(new Array(Math.max(0, totalSlides)).fill(0), pageSize).length;
    if (pages === 0) return 1;
    const layers = needTextOrTags ? 2 : 1;
    const perPage = quality === "worst-case" && needTextOrTags ? layers + 1 : layers;
    return 1 + pages * perPage;
  }
  function progressRatio(scannedSlides, totalSlides) {
    if (totalSlides <= 0) return 1;
    return Math.min(1, Math.max(0, scannedSlides / totalSlides));
  }
  function makeProgress(phase, scannedSlides, totalSlides, shapes) {
    return { phase, scannedSlides, totalSlides, shapes };
  }
  function resolveScanOptions(partial, capabilities) {
    const pageSize = Number.isFinite(partial.pageSize) && partial.pageSize >= 1 ? Math.min(MAX_PAGE_SIZE, Math.floor(partial.pageSize)) : DEFAULT_PAGE_SIZE;
    return {
      pageSize,
      needText: partial.needText !== false,
      needTags: partial.needTags !== false,
      capabilities
    };
  }
  function sortForPreview(objects) {
    return [...objects].sort((a, b) => {
      if (a.slideIndex !== b.slideIndex) return a.slideIndex - b.slideIndex;
      const az = a.zOrderPosition;
      const bz = b.zOrderPosition;
      if (az !== void 0 && bz !== void 0 && az !== bz) return az - bz;
      if (a.name !== b.name) return a.name < b.name ? -1 : 1;
      return a.shapeId < b.shapeId ? -1 : a.shapeId > b.shapeId ? 1 : 0;
    });
  }
  function groupBySlide(objects) {
    const map = /* @__PURE__ */ new Map();
    for (const object of sortForPreview(objects)) {
      const list = map.get(object.slideIndex);
      if (list) list.push(object);
      else map.set(object.slideIndex, [object]);
    }
    return map;
  }
  function describeScan(objects) {
    const slides = new Set(objects.map((o) => o.slideIndex)).size;
    const groups = objects.filter((o) => o.category === "group").length;
    const hidden = objects.filter((o) => o.hidden).length;
    const parts = [`${slides} \u9875`, `${objects.length} \u4E2A\u5BF9\u8C61`];
    if (groups > 0) parts.push(`\u5176\u4E2D ${groups} \u4E2A\u7EC4\u5408`);
    if (hidden > 0) parts.push(`${hidden} \u4E2A\u5DF2\u9690\u85CF`);
    return parts.join(" \xB7 ");
  }

  // src/batch-object/replicator.ts
  var lastCreated = [];
  function resetReplicationHistory() {
    lastCreated = [];
  }
  function hasReplicationHistory() {
    return lastCreated.length > 0;
  }
  function replicaSupportReason(type, geometricShapeType) {
    const key = type.toLowerCase();
    if (key === "textbox" || key === "geometricshape") {
      if (key === "geometricshape" && !geometricShapeType) return "\u65E0\u6CD5\u8BFB\u53D6\u5F62\u72B6\u7684\u51E0\u4F55\u7C7B\u578B";
      return void 0;
    }
    if (key === "image") return void 0;
    if (key === "group") return void 0;
    return `\u4E0D\u652F\u6301\u590D\u5236 ${type} \u7C7B\u578B\u7684\u5BF9\u8C61\uFF08\u4EC5\u652F\u6301\u6587\u672C\u6846\u3001\u51E0\u4F55\u5F62\u72B6\u3001\u56FE\u7247\u4E0E\u7EC4\u5408\uFF09`;
  }
  function isImageExporter(shape) {
    return typeof shape.getImageAsBase64 === "function";
  }
  async function readReplicaSource() {
    return PowerPoint.run(async (context) => {
      const selected = context.presentation.getSelectedShapes();
      selected.load("items/id");
      await context.sync();
      const first = (selected.items ?? [])[0];
      if (!first) return null;
      return readShapeSource(first, context);
    });
  }
  async function readShapeSource(shape, context) {
    let slide;
    try {
      slide = shape.getParentSlide();
    } catch {
      slide = typeof context.presentation.getActiveSlideOrNullObject === "function" ? context.presentation.getActiveSlideOrNullObject() : context.presentation.slides.getItemAt(0);
    }
    if (!slide) throw new Error("\u65E0\u6CD5\u786E\u5B9A\u5BF9\u8C61\u6240\u5728\u7684\u5E7B\u706F\u7247");
    slide.load("id,index");
    shape.load("left,top,width,height,rotation,name,type");
    try {
      shape.load("fill/type,fill/foregroundColor,fill/transparency");
      shape.load("lineFormat/color,lineFormat/weight");
      shape.load("geometricShapeType");
    } catch {
    }
    await context.sync();
    const shapeType = String(shape.type ?? "");
    const kind = kindOf(shapeType);
    if (canHaveTextFrame(shapeType)) {
      try {
        shape.load("textFrame/textRange/text");
        shape.load(
          "textFrame/textRange/font/name,textFrame/textRange/font/nameFarEast,textFrame/textRange/font/size,textFrame/textRange/font/bold,textFrame/textRange/font/italic,textFrame/textRange/font/underline,textFrame/textRange/font/color,textFrame/textRange/paragraphFormat/alignment"
        );
        await context.sync();
      } catch {
      }
    }
    const base = buildSource(shape, slide, shapeType, kind);
    if (!base.supported) return base;
    if (kind === "image") {
      await attachImage(base, shape, context);
    } else if (kind === "group") {
      await attachChildren(base, shape, context);
    }
    return base;
  }
  function kindOf(shapeType) {
    const key = shapeType.toLowerCase();
    if (key === "textbox") return "textBox";
    if (key === "geometricshape") return "geometricShape";
    if (key === "image") return "image";
    if (key === "group") return "group";
    return "textBox";
  }
  function buildSource(shape, slide, shapeType, kind) {
    const style = {};
    try {
      style.fillType = readString(shape.fill?.type);
      style.fillColor = readString(shape.fill?.foregroundColor);
      style.fillTransparency = readNumber(shape.fill?.transparency);
    } catch {
    }
    try {
      style.lineColor = readString(shape.lineFormat?.color);
      style.lineWeight = readNumber(shape.lineFormat?.weight);
    } catch {
    }
    try {
      const range = shape.textFrame?.textRange;
      if (range) {
        style.text = String(range.text ?? "");
        const font = range.font;
        if (font) {
          style.fontName = readString(font.name);
          style.fontNameFarEast = readString(font.nameFarEast);
          style.fontSize = readNumber(font.size);
          style.fontBold = readBoolean(font.bold);
          style.fontItalic = readBoolean(font.italic);
          style.fontUnderline = typeof font.underline === "string" ? font.underline : readBoolean(font.underline);
          style.fontColor = readString(font.color);
        }
        style.alignment = readString(range.paragraphFormat?.alignment);
      }
    } catch {
    }
    const geometric = readString(shape.geometricShapeType);
    const reason = replicaSupportReason(shapeType, geometric);
    return {
      summary: {
        slideIndex: Number(slide.index) + 1,
        slideId: String(slide.id),
        shapeId: String(shape.id),
        name: String(shape.name ?? ""),
        type: shapeType,
        left: toNumber(shape.left, 0),
        top: toNumber(shape.top, 0),
        width: toNumber(shape.width, 0),
        height: toNumber(shape.height, 0),
        category: classifyShape(shapeType, style.fillType),
        textKind: canHaveTextFrame(shapeType) ? "frame" : "none",
        tags: {},
        level: 0
      },
      kind,
      name: String(shape.name ?? ""),
      left: toNumber(shape.left, 0),
      top: toNumber(shape.top, 0),
      width: toNumber(shape.width, 0),
      height: toNumber(shape.height, 0),
      rotation: toNumber(shape.rotation, 0),
      style,
      geometricShapeType: geometric,
      supported: reason === void 0,
      reason
    };
  }
  async function attachImage(source, shape, context) {
    const scale = 6;
    const px = Math.min(4096, Math.max(128, Math.round(source.width * scale)));
    const py = Math.min(4096, Math.max(128, Math.round(source.height * scale)));
    const pngFormat = globalThis.PowerPoint?.ShapeGetImageFormatType?.png;
    const attempts = [];
    if (pngFormat !== void 0) attempts.push({ width: px, height: py, format: pngFormat });
    attempts.push({ width: px, height: py }, {});
    let lastShapeError;
    if (isImageExporter(shape)) {
      for (const options of attempts) {
        try {
          const result = shape.getImageAsBase64(options);
          await context.sync();
          const value = String(result.value ?? "");
          if (value) {
            source.imageBase64 = toRawBase64(value);
            source.imageSource = "shape";
            source.imageError = void 0;
            return;
          }
        } catch (error) {
          lastShapeError = error;
        }
      }
    }
    source.imageError = lastShapeError ? lastShapeError instanceof Error ? lastShapeError.message : String(lastShapeError) : void 0;
    try {
      source.imageBase64 = toRawBase64(await captureSlideRegion(source));
      source.imageSource = "slide-crop";
    } catch (error) {
      source.supported = false;
      source.reason = `\u65E0\u6CD5\u5BFC\u51FA\u56FE\u7247\uFF08\u9700\u8981 PowerPointApi 1.10 \u6216 1.8 \u7684\u5E7B\u706F\u7247\u5BFC\u51FA\uFF09\uFF1A${error instanceof Error ? error.message : String(error)}` + (source.imageError ? `\uFF1B\u5F62\u72B6\u5BFC\u51FA\u5931\u8D25\u539F\u56E0\uFF1A${source.imageError}` : "");
    }
  }
  async function captureSlideRegion(source) {
    if (typeof document === "undefined" || typeof document.createElement !== "function") {
      throw new Error("\u5F53\u524D\u73AF\u5883\u4E0D\u652F\u6301\u753B\u5E03\u88C1\u526A");
    }
    const exportWidth = 3840;
    const data = await PowerPoint.run(async (context) => {
      const slide = context.presentation.slides.getItem(source.summary.slideId);
      let slideWidth = 960;
      let slideHeight = 540;
      try {
        const setup = context.presentation.pageSetup;
        setup.load("slideWidth,slideHeight");
        await context.sync();
        slideWidth = Number(setup.slideWidth) || slideWidth;
        slideHeight = Number(setup.slideHeight) || slideHeight;
      } catch {
      }
      const result = slide.getImageAsBase64({ width: exportWidth });
      await context.sync();
      return {
        value: String(result.value ?? ""),
        slideWidth,
        slideHeight
      };
    });
    if (!data.value) throw new Error("\u5E7B\u706F\u7247\u5BFC\u51FA\u4E3A\u7A7A");
    const image = new Image();
    image.src = toDataUrl(data.value);
    if (typeof image.decode === "function") await image.decode();
    const scaleX = image.width / data.slideWidth;
    const scaleY = image.height / data.slideHeight;
    const sx = Math.max(0, source.left * scaleX);
    const sy = Math.max(0, source.top * scaleY);
    const sw = Math.max(1, source.width * scaleX);
    const sh = Math.max(1, source.height * scaleY);
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(sw));
    canvas.height = Math.max(1, Math.round(sh));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("\u65E0\u6CD5\u521B\u5EFA\u753B\u5E03\u4E0A\u4E0B\u6587");
    ctx.drawImage(image, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/png");
  }
  async function attachChildren(source, shape, context) {
    try {
      shape.group.shapes.load(
        "items/id,items/name,items/type,items/left,items/top,items/width,items/height,items/rotation"
      );
      await context.sync();
      const children = shape.group.shapes.items ?? [];
      const built = [];
      for (const child of children) {
        const childSource = await readShapeSource(child, context);
        built.push(childSource);
      }
      source.children = built;
      const unsupportedChild = built.find((child) => !child.supported);
      if (unsupportedChild) {
        source.supported = false;
        source.reason = `\u7EC4\u5408\u5185\u5305\u542B\u65E0\u6CD5\u590D\u5236\u7684\u5BF9\u8C61\uFF1A${unsupportedChild.reason ?? unsupportedChild.kind}`;
      }
    } catch (error) {
      source.supported = false;
      source.reason = `\u65E0\u6CD5\u8BFB\u53D6\u7EC4\u5408\u5185\u90E8\u5BF9\u8C61\uFF1A${error instanceof Error ? error.message : String(error)}`;
    }
  }
  async function replicaDiagnostics() {
    const result = {};
    const capture = async (key, fn) => {
      try {
        result[key] = await fn();
      } catch (error) {
        result[`${key}Error`] = error instanceof Error ? error.message : String(error);
      }
    };
    await capture("requirements", async () => {
      const requirements = globalThis.Office?.context?.requirements;
      if (!requirements || typeof requirements.isSetSupported !== "function") return "no requirements API";
      const check = (version) => {
        try {
          return requirements.isSetSupported("PowerPointApi", version);
        } catch {
          return "error";
        }
      };
      return { "1.8": check("1.8"), "1.9": check("1.9"), "1.10": check("1.10"), "1.11": check("1.11") };
    });
    await capture(
      "selection",
      async () => PowerPoint.run(async (context) => {
        const selected = context.presentation.getSelectedShapes();
        selected.load("items/id,items/name,items/type");
        await context.sync();
        return (selected.items ?? []).map((shape) => ({
          id: String(shape.id),
          name: String(shape.name ?? ""),
          type: String(shape.type ?? "")
        }));
      })
    );
    await capture(
      "slideCount",
      async () => PowerPoint.run(async (context) => {
        const slides = context.presentation.slides;
        slides.load("items/id");
        await context.sync();
        return (slides.items ?? []).length;
      })
    );
    await capture(
      "shapeExport",
      async () => PowerPoint.run(async (context) => {
        const selected = context.presentation.getSelectedShapes();
        selected.load("items/id");
        await context.sync();
        const shape = (selected.items ?? [])[0];
        return shape ? typeof shape.getImageAsBase64 === "function" : "no selection";
      })
    );
    await capture(
      "slideExport",
      async () => PowerPoint.run(async (context) => {
        const slides = context.presentation.slides;
        slides.load("items/id");
        await context.sync();
        const slide = (slides.items ?? [])[0];
        return slide ? typeof slide.getImageAsBase64 === "function" : "no slide";
      })
    );
    await capture(
      "createTextBox",
      async () => PowerPoint.run(async (context) => {
        const slide = typeof context.presentation.getActiveSlideOrNullObject === "function" ? context.presentation.getActiveSlideOrNullObject() : context.presentation.slides.getItemAt(0);
        const shape = slide.shapes.addTextBox("MasterHub self-test", {
          left: 0,
          top: 0,
          width: 80,
          height: 24
        });
        await context.sync();
        const id = String(shape.id);
        shape.delete();
        await context.sync();
        return { created: id, deleted: true };
      })
    );
    await capture(
      "createImage",
      async () => PowerPoint.run(async (context) => {
        const slide = typeof context.presentation.getActiveSlideOrNullObject === "function" ? context.presentation.getActiveSlideOrNullObject() : context.presentation.slides.getItemAt(0);
        const dot = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
        const shape = slide.shapes.addImage(dot, { left: 0, top: 0, width: 8, height: 8 });
        await context.sync();
        const id = String(shape.id);
        shape.delete();
        await context.sync();
        return { created: id, deleted: true };
      })
    );
    await capture(
      "imageLine",
      async () => PowerPoint.run(async (context) => {
        const slide = typeof context.presentation.getActiveSlideOrNullObject === "function" ? context.presentation.getActiveSlideOrNullObject() : context.presentation.slides.getItemAt(0);
        const dot = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
        const shape = slide.shapes.addGeometricShape("rectangle", { left: 0, top: 0, width: 8, height: 8 });
        if (typeof shape.fill?.setImage === "function") shape.fill.setImage(dot);
        hideOutline(shape);
        await context.sync();
        shape.lineFormat.load("visible,weight,transparency,style");
        await context.sync();
        const result2 = {
          visible: shape.lineFormat.visible,
          weight: shape.lineFormat.weight,
          transparency: shape.lineFormat.transparency,
          style: String(shape.lineFormat.style)
        };
        shape.delete();
        await context.sync();
        return result2;
      })
    );
    await capture(
      "imageApis",
      async () => PowerPoint.run(async (context) => {
        const slide = typeof context.presentation.getActiveSlideOrNullObject === "function" ? context.presentation.getActiveSlideOrNullObject() : context.presentation.slides.getItemAt(0);
        const shapes = slide.shapes;
        return {
          addMethods: Object.keys(shapes).filter((key) => key.startsWith("add"))
        };
      })
    );
    await capture("readSource", async () => {
      const source = await readReplicaSource();
      if (!source) return "nothing selected";
      return {
        kind: source.kind,
        supported: source.supported,
        reason: source.reason,
        imageSource: source.imageSource,
        imageError: source.imageError,
        imageBytes: source.imageBase64?.length ?? 0,
        text: source.style.text,
        font: {
          name: source.style.fontName,
          nameFarEast: source.style.fontNameFarEast,
          size: source.style.fontSize,
          bold: source.style.fontBold,
          italic: source.style.fontItalic,
          color: source.style.fontColor
        },
        alignment: source.style.alignment,
        children: source.children?.length ?? 0
      };
    });
    return result;
  }
  async function listReplicaTargets(source, scope) {
    return PowerPoint.run(async (context) => {
      let items;
      if (scope === "selected") {
        const selected = context.presentation.getSelectedSlides();
        selected.load("items/id,items/index");
        await context.sync();
        items = selected.items ?? [];
      } else {
        const slides = context.presentation.slides;
        slides.load("items/id,items/index");
        await context.sync();
        items = slides.items ?? [];
      }
      return items.map((slide) => ({ slideId: String(slide.id), index: Number(slide.index) })).filter((slide) => slide.slideId !== source.summary.slideId);
    });
  }
  async function replicateToSlides(source, scope, options = {}) {
    const report = { created: 0, slides: 0, skipped: 0, failures: [], notes: [] };
    if (source.imageSource === "slide-crop") {
      report.notes.push("\u56FE\u7247\u901A\u8FC7\u6574\u9875\u5BFC\u51FA\u88C1\u526A\u83B7\u5F97\uFF0C\u53EF\u80FD\u5305\u542B\u80CC\u666F\uFF1B\u5982\u9700\u900F\u660E\u80CC\u666F\u8BF7\u5347\u7EA7\u5230 PowerPointApi 1.10");
    }
    if (!source.supported) {
      report.skipped = 1;
      return report;
    }
    const targets = await listReplicaTargets(source, scope);
    const size = Math.max(1, options.batchSize ?? 8);
    lastCreated = [];
    for (let offset = 0; offset < targets.length; offset += size) {
      const chunk2 = targets.slice(offset, offset + size);
      try {
        const created = await PowerPoint.run(async (context) => {
          const slides = context.presentation.slides;
          const refs = [];
          for (const target of chunk2) {
            const slide = slides.getItem(target.slideId);
            const shapeIds = await createOnSlide(context, slide, source, options.replaceSame === true);
            if (shapeIds.length > 0) {
              refs.push({ slideId: target.slideId, shapeIds, slideIndex: target.index });
            }
          }
          await context.sync();
          lastCreated.push(...refs);
          return chunk2.length;
        });
        report.created += created;
        report.slides += chunk2.length;
      } catch {
        for (const target of chunk2) {
          try {
            const ids = await PowerPoint.run(async (context) => {
              const slide = context.presentation.slides.getItem(target.slideId);
              const shapeIds = await createOnSlide(context, slide, source, options.replaceSame === true);
              await context.sync();
              return shapeIds;
            });
            if (ids.length > 0) lastCreated.push({ slideId: target.slideId, shapeIds: ids, slideIndex: target.index });
            report.created += 1;
            report.slides += 1;
          } catch (error) {
            report.failures.push({
              slideIndex: target.index,
              message: error instanceof Error ? error.message : String(error)
            });
          }
        }
      }
    }
    return report;
  }
  async function createOnSlide(context, slide, source, replaceSame) {
    const shapes = slide.shapes;
    if (replaceSame && source.name) {
      try {
        shapes.load("items/id,items/name");
        await context.sync();
        const matches = (shapes.items ?? []).filter((item) => String(item.name ?? "") === source.name);
        for (const match of matches) shapes.getItem(String(match.id)).delete();
        if (matches.length > 0) await context.sync();
      } catch {
      }
    }
    if (source.kind === "group") {
      const children = (source.children ?? []).filter((child) => child.supported);
      const created = children.map((child) => createBasic(shapes, child));
      if (created.length === 0) return [];
      await context.sync();
      try {
        created.forEach((shape2, index) => applyGeometryStyle(shape2, children[index]));
        await context.sync();
      } catch (error) {
        console.error("[replica] group geometry styling skipped", error);
      }
      try {
        created.forEach((shape2, index) => applyTextStyle(shape2, children[index]));
        await context.sync();
      } catch (error) {
        console.error("[replica] group text styling skipped", error);
      }
      try {
        if (typeof shapes.addGroup === "function") {
          const group = shapes.addGroup(created);
          group.name = source.name;
          group.rotation = source.rotation;
          await context.sync();
        }
      } catch (error) {
        console.error("[replica] addGroup failed", error);
      }
      return created.map((shape2) => String(shape2.id));
    }
    const shape = createBasic(shapes, source);
    await context.sync();
    try {
      applyGeometryStyle(shape, source);
      await context.sync();
    } catch (error) {
      console.error("[replica] geometry styling skipped", error);
    }
    try {
      applyTextStyle(shape, source);
      await context.sync();
    } catch (error) {
      console.error("[replica] text styling skipped", error);
    }
    return [String(shape.id)];
  }
  function createBasic(shapes, source) {
    const options = { left: source.left, top: source.top, width: source.width, height: source.height };
    if (source.kind === "textBox") {
      const shape2 = shapes.addTextBox(source.style.text ?? "", options);
      if (source.style.text) {
        try {
          shape2.textFrame.textRange.text = source.style.text;
        } catch {
        }
      }
      return shape2;
    }
    if (source.kind === "image") {
      return insertImage(shapes, source.imageBase64 ?? "", options);
    }
    const shape = shapes.addGeometricShape(source.geometricShapeType, options);
    if (source.style.text) shape.textFrame.textRange.text = source.style.text;
    return shape;
  }
  function insertImage(shapes, base64, options) {
    const raw = toRawBase64(base64);
    if (typeof shapes.addImage === "function") {
      try {
        return shapes.addImage(raw, options);
      } catch {
        return shapes.addImage(base64, options);
      }
    }
    if (typeof shapes.addPicture === "function") return shapes.addPicture(raw, options);
    if (typeof shapes.addGeometricShape === "function") {
      const shape = shapes.addGeometricShape("rectangle", options);
      if (typeof shape.fill?.setImage === "function") {
        shape.fill.setImage(raw);
        hideOutline(shape);
        return shape;
      }
    }
    throw new Error("\u5F53\u524D\u7248\u672C\u6CA1\u6709\u53EF\u7528\u7684\u63D2\u5165\u56FE\u7247 API\uFF08addImage / addPicture / fill.setImage \u5747\u4E0D\u53EF\u7528\uFF09");
  }
  function applyGeometryStyle(shape, source) {
    const style = source.style;
    try {
      shape.name = source.name;
    } catch {
    }
    try {
      shape.rotation = source.rotation;
    } catch {
    }
    if (source.kind !== "image") {
      try {
        if (style.fillType === "Solid" && style.fillColor) {
          if (typeof shape.fill?.setSolidColor === "function") shape.fill.setSolidColor(style.fillColor);
          else if (shape.fill) shape.fill.foregroundColor = style.fillColor;
          if (typeof style.fillTransparency === "number" && shape.fill) {
            shape.fill.transparency = style.fillTransparency;
          }
        }
      } catch {
      }
      try {
        if (style.lineColor) shape.lineFormat.color = style.lineColor;
        if (typeof style.lineWeight === "number") shape.lineFormat.weight = style.lineWeight;
      } catch {
      }
    } else {
      hideOutline(shape);
    }
  }
  function hideOutline(shape) {
    try {
      shape.lineFormat.set({ visible: false, weight: 0, transparency: 1 });
      return;
    } catch {
    }
    try {
      shape.lineFormat.visible = false;
    } catch {
    }
    try {
      shape.lineFormat.weight = 0;
    } catch {
    }
    try {
      shape.lineFormat.transparency = 1;
    } catch {
    }
  }
  function applyTextStyle(shape, source) {
    const style = source.style;
    let range;
    try {
      range = shape.textFrame?.textRange;
    } catch {
      range = void 0;
    }
    if (!range) return;
    try {
      if (style.fontName) range.font.name = style.fontName;
      if (style.fontNameFarEast) range.font.nameFarEast = style.fontNameFarEast;
      if (typeof style.fontSize === "number" && style.fontSize > 0) range.font.size = style.fontSize;
      if (typeof style.fontBold === "boolean") range.font.bold = style.fontBold;
      if (typeof style.fontItalic === "boolean") range.font.italic = style.fontItalic;
      if (style.fontUnderline !== void 0) range.font.underline = style.fontUnderline;
      if (style.fontColor) range.font.color = style.fontColor;
      if (style.alignment) range.paragraphFormat.alignment = style.alignment;
    } catch {
    }
  }
  async function undoLastReplication() {
    if (lastCreated.length === 0) return { deleted: 0, failures: 0 };
    let deleted = 0;
    let failures = 0;
    const snapshot = lastCreated;
    lastCreated = [];
    for (const ref of snapshot) {
      try {
        await PowerPoint.run(async (context) => {
          const shapes = context.presentation.slides.getItem(ref.slideId).shapes;
          for (const shapeId of ref.shapeIds) {
            try {
              shapes.getItem(shapeId).delete();
              deleted += 1;
            } catch {
              failures += 1;
            }
          }
          await context.sync();
        });
      } catch {
        failures += ref.shapeIds.length;
      }
    }
    return { deleted, failures };
  }
  function toRawBase64(value) {
    const marker = "base64,";
    const index = value.indexOf(marker);
    const raw = index >= 0 ? value.slice(index + marker.length) : value;
    return raw.replace(/\s+/g, "");
  }
  function toDataUrl(value) {
    if (value.startsWith("data:")) return value;
    return `data:image/png;base64,${value}`;
  }
  function toNumber(value, fallback) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
  }
  function readNumber(value) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : void 0;
  }
  function readString(value) {
    return typeof value === "string" && value.length > 0 ? value : void 0;
  }
  function readBoolean(value) {
    return typeof value === "boolean" ? value : void 0;
  }

  // src/batch-object/scanner.ts
  function hostSupports(requirementSet, version) {
    try {
      const office = globalThis.Office;
      const requirements = office?.context?.requirements;
      if (!requirements || typeof requirements.isSetSupported !== "function") return false;
      return requirements.isSetSupported(requirementSet, version) === true;
    } catch {
      return false;
    }
  }
  function detectRuntimeCapabilities() {
    return detectCapabilities(hostSupports);
  }
  function readTagBag(shape) {
    const out = {};
    try {
      const items = shape.tags?.items;
      if (Array.isArray(items)) {
        for (const tag of items) {
          const key = tag?.key;
          const value = tag?.value;
          if (typeof key === "string" && typeof value === "string") out[key] = value;
        }
      }
    } catch {
    }
    return out;
  }
  function readShapeTags(shape) {
    return pickMasterHubTags(readTagBag(shape));
  }
  function safeRead(read, fallback) {
    try {
      const value = read();
      return value === void 0 || value === null ? fallback : value;
    } catch {
      return fallback;
    }
  }
  function safeNumber(read) {
    const value = safeRead(read, Number.NaN);
    return Number.isFinite(value) ? value : Number.NaN;
  }
  function summarizeShape(shape, slideIndex, slideId, capabilities) {
    const fillType = safeRead(() => shape.fill?.type, void 0);
    const type = String(safeRead(() => shape.type, "Unsupported"));
    const tags = readTagBag(shape);
    const summary = {
      slideIndex,
      slideId,
      shapeId: String(safeRead(() => shape.id, "")),
      name: String(safeRead(() => shape.name, "")),
      type,
      category: classifyShape(type, fillType),
      // NaN (not 0) when unreadable: a fake coordinate must never look like a
      // real match, and `planHide` already refuses non-finite positions.
      left: safeNumber(() => Number(shape.left)),
      top: safeNumber(() => Number(shape.top)),
      width: safeNumber(() => Number(shape.width)),
      height: safeNumber(() => Number(shape.height)),
      textKind: "none",
      fillType,
      tags
    };
    if (capabilities.zOrder) {
      const z = safeNumber(() => Number(shape.zOrderPosition));
      if (Number.isFinite(z)) summary.zOrderPosition = z;
    }
    if (capabilities.groupLevel) {
      const level = safeNumber(() => Number(shape.level));
      if (Number.isFinite(level)) summary.level = level;
    }
    const hidden = readHidden(tags);
    if (hidden) summary.hidden = hidden;
    return summary;
  }
  async function scanPresentation(options = {}, onProgress) {
    const capabilities = options.capabilities ?? detectRuntimeCapabilities();
    const opts = resolveScanOptions({ ...options, capabilities }, capabilities);
    const loadPath = buildShapesLoadPath(capabilities, opts.needTags);
    const objects = [];
    let syncs = 0;
    let degraded = false;
    let degradedReason;
    let totalSlides = 0;
    await PowerPoint.run(async (context) => {
      const slides = context.presentation.slides;
      slides.load("items/id");
      await context.sync();
      syncs += 1;
      const slideIds = slides.items.map((slide) => String(slide.id));
      totalSlides = slideIds.length;
      const indexById = /* @__PURE__ */ new Map();
      slideIds.forEach((id, index) => indexById.set(id, index + 1));
      onProgress?.(makeProgress("slides", 0, slideIds.length, 0));
      const pages = chunk(slideIds, opts.pageSize);
      let scannedSlides = 0;
      for (const pageIds of pages) {
        const pageSlides = pageIds.map((id) => ({ id, slide: slides.getItem(id) }));
        for (const entry of pageSlides) entry.slide.shapes.load(loadPath);
        await context.sync();
        syncs += 1;
        const pageShapes = [];
        for (const entry of pageSlides) {
          const slideIndex = indexById.get(entry.id) ?? 0;
          const shapes = entry.slide.shapes.items ?? [];
          for (const shape of shapes) {
            const summary = summarizeShape(shape, slideIndex, entry.id, capabilities);
            pageShapes.push({ summary, shape });
          }
        }
        if (capabilities.groupLevel) {
          let frontier = pageShapes.filter((item) => item.summary.type.toLowerCase() === "group");
          let depth = 0;
          while (frontier.length > 0 && depth < 3) {
            depth += 1;
            let queued = 0;
            for (const item of frontier) {
              try {
                item.shape.group.shapes.load(loadPath);
                queued += 1;
              } catch {
              }
            }
            if (queued === 0) break;
            try {
              await context.sync();
              syncs += 1;
            } catch {
              break;
            }
            const next = [];
            for (const item of frontier) {
              let children = [];
              try {
                children = item.shape.group.shapes.items ?? [];
              } catch {
                children = [];
              }
              for (const child of children) {
                const childSummary = summarizeShape(child, item.summary.slideIndex, item.summary.slideId, capabilities);
                childSummary.parentIds = [...item.summary.parentIds ?? [], item.summary.shapeId];
                const entry = { summary: childSummary, shape: child };
                pageShapes.push(entry);
                next.push(entry);
              }
            }
            frontier = next.filter((entry) => entry.summary.type.toLowerCase() === "group");
          }
        }
        const needTagLayer = opts.needTags && capabilities.tags;
        if (opts.needText || needTagLayer) {
          const queueText = () => {
            if (!opts.needText) return;
            for (const item of pageShapes) {
              if (!canHaveTextFrame(item.summary.type)) continue;
              try {
                const frame = item.shape.textFrame;
                frame.load("hasText");
                frame.textRange.load("text");
                item.frame = frame;
                item.summary.textKind = "frame";
              } catch {
              }
            }
          };
          const applyText = () => {
            for (const item of pageShapes) {
              if (!item.frame) continue;
              item.summary.textKind = "frame";
              item.summary.text = item.frame.hasText ? String(item.frame.textRange.text ?? "") : "";
            }
          };
          const queueTags = () => {
            if (!needTagLayer) return 0;
            let queued = 0;
            for (const item of pageShapes) {
              try {
                item.shape.tags.load("items/key,items/value");
                queued += 1;
              } catch {
              }
            }
            return queued;
          };
          const applyTags = () => {
            let arrived = 0;
            for (const item of pageShapes) {
              if (Array.isArray(item.shape.tags?.items)) arrived += 1;
              item.summary.tags = pickMasterHubTags(readTagBag(item.shape));
              const hidden = readHidden(item.summary.tags);
              if (hidden) item.summary.hidden = hidden;
              else delete item.summary.hidden;
            }
            return arrived;
          };
          queueText();
          const tagsQueued = queueTags();
          try {
            await context.sync();
            syncs += 1;
            applyText();
            const tagsArrived = applyTags();
            if (tagsQueued > 0 && tagsArrived === 0) {
              degraded = true;
              degradedReason = degradedReason ?? "\u6807\u7B7E\u6570\u636E\u672A\u8FD4\u56DE\uFF0C\u9690\u85CF\u72B6\u6001\u4E0D\u53EF\u7528";
            }
          } catch (error) {
            degraded = true;
            degradedReason = error instanceof Error ? error.message : String(error);
            if (needTagLayer) {
              try {
                queueTags();
                await context.sync();
                syncs += 1;
                applyTags();
              } catch {
              }
            }
            if (opts.needText) {
              try {
                queueText();
                await context.sync();
                syncs += 1;
                applyText();
              } catch {
                for (const item of pageShapes) {
                  item.summary.textKind = "none";
                  delete item.summary.text;
                }
              }
            }
          }
        }
        for (const item of pageShapes) objects.push(item.summary);
        scannedSlides += pageIds.length;
        onProgress?.(makeProgress("text", scannedSlides, slideIds.length, objects.length));
      }
    });
    onProgress?.(makeProgress("done", totalSlides, totalSlides, objects.length));
    return { objects: sortForPreview(objects), syncs, degraded, degradedReason };
  }
  function toSpaceScanInputs(objects) {
    const inputs = [];
    for (const object of objects) {
      if (object.textKind !== "frame") continue;
      const text = object.text ?? "";
      if (text.length === 0) continue;
      inputs.push({
        slideIndex: object.slideIndex,
        slideId: object.slideId,
        shapeId: object.shapeId,
        shapeName: object.name,
        text
      });
    }
    return inputs;
  }

  // src/batch-object/selectionReader.ts
  async function readSelection(capabilities) {
    const caps = capabilities ?? detectRuntimeCapabilities();
    const basePath = buildShapesLoadPath({ ...caps, tags: false }, false);
    let snapshot = null;
    await PowerPoint.run(async (context) => {
      const presentation = context.presentation;
      const selectedSlides = presentation.getSelectedSlides();
      selectedSlides.load("items/id");
      const selectedShapes = presentation.getSelectedShapes();
      selectedShapes.load(basePath);
      const allSlides = presentation.slides;
      allSlides.load("items/id");
      await context.sync();
      const active = selectedSlides.items?.[0];
      if (!active) return;
      const slideIds = (allSlides.items ?? []).map((slide) => String(slide.id));
      const index = slideIds.indexOf(String(active.id));
      const slideIndex = index >= 0 ? index + 1 : 0;
      const shapes = selectedShapes.items ?? [];
      const objects = shapes.map(
        (shape) => summarizeShape(shape, slideIndex, String(active.id), caps)
      );
      if (caps.tags && shapes.length > 0) {
        try {
          for (const shape of shapes) shape.tags.load("items/key,items/value");
          await context.sync();
          for (let i = 0; i < objects.length; i += 1) {
            const tags = readShapeTags(shapes[i]);
            objects[i].tags = tags;
            const hidden = readHidden(tags);
            if (hidden) objects[i].hidden = hidden;
            else delete objects[i].hidden;
          }
        } catch {
        }
      } else {
        for (const object of objects) object.tags = pickMasterHubTags(object.tags);
      }
      const textTargets = [];
      for (let i = 0; i < objects.length; i += 1) {
        if (!canHaveTextFrame(objects[i].type)) continue;
        try {
          const frame = shapes[i].textFrame;
          frame.load("hasText");
          frame.textRange.load("text");
          textTargets.push({ summary: objects[i], frame });
        } catch {
        }
      }
      if (textTargets.length > 0) {
        try {
          await context.sync();
          for (const { summary, frame } of textTargets) {
            summary.textKind = "frame";
            summary.text = frame.hasText ? String(frame.textRange.text ?? "") : "";
          }
        } catch {
          for (const { summary } of textTargets) summary.textKind = "none";
        }
      }
      snapshot = {
        currentSlideId: String(active.id),
        currentSlideIndex: slideIndex,
        objects
      };
    });
    return snapshot;
  }
  async function readReferenceObject(capabilities) {
    const snapshot = await readSelection(capabilities);
    if (!snapshot || snapshot.objects.length === 0) return null;
    return { reference: snapshot.objects[0], snapshot };
  }

  // src/batch-object/executor.ts
  var DEFAULT_BATCH_SIZE = 25;
  var hideBatchSeq = 0;
  function batchSizeOf(options) {
    const size = options.batchSize;
    return Number.isFinite(size) && size >= 1 ? Math.floor(size) : DEFAULT_BATCH_SIZE;
  }
  function messageOf(error) {
    if (error instanceof Error) return error.message;
    return String(error);
  }
  function failure(summary, message) {
    return {
      slideIndex: summary.slideIndex,
      shapeId: summary.shapeId,
      name: summary.name,
      message
    };
  }
  function toSummaries(input, action) {
    if (Array.isArray(input)) return [...input];
    const hits = input?.hits;
    if (Array.isArray(hits)) {
      return hits.map((hit) => hit.summary);
    }
    throw new Error(
      `${action} \u9700\u8981\u300C\u5BF9\u8C61\u6458\u8981\u6570\u7EC4\u300D\u6216\u300C\u9884\u89C8\u7ED3\u679C\u300D\uFF0C\u4F8B\u5982 ${action}(preview) \u6216 ${action}(preview.hits.map((h) => h.summary))`
    );
  }
  async function runInBatches(items, batchSize, runBatch, onProgress) {
    const total = items.length;
    for (let start = 0; start < total; start += batchSize) {
      const batch = items.slice(start, start + batchSize);
      await runBatch(batch);
      onProgress?.(Math.min(total, start + batch.length), total);
    }
  }
  function resolveShape(slides, summary) {
    let collection = slides.getItem(summary.slideId).shapes;
    for (const parentId of summary.parentIds ?? []) {
      collection = collection.getItem(parentId).group.shapes;
    }
    if (typeof collection.getItemOrNullObject === "function") {
      return { shape: collection.getItemOrNullObject(summary.shapeId), nullable: true };
    }
    return { shape: collection.getItem(summary.shapeId), nullable: false };
  }
  async function deleteObjects(input, options = {}) {
    const objects = toSummaries(input, "deleteObjects");
    const report = { deleted: 0, skipped: 0, failures: [] };
    if (objects.length === 0) return report;
    const size = batchSizeOf(options);
    await runInBatches(
      objects,
      size,
      async (batch) => {
        try {
          await PowerPoint.run(async (context) => {
            const slides = context.presentation.slides;
            const refs = batch.map((summary) => ({ summary, ...resolveShape(slides, summary) }));
            await context.sync();
            for (const ref of refs) {
              if (ref.nullable) {
                if (ref.shape.isNullObject) {
                  report.skipped += 1;
                  continue;
                }
              }
              ref.shape.delete();
              report.deleted += 1;
            }
            await context.sync();
          });
        } catch {
          for (const summary of batch) {
            try {
              await PowerPoint.run(async (context) => {
                const ref = resolveShape(context.presentation.slides, summary);
                ref.shape.delete();
                await context.sync();
              });
              report.deleted += 1;
            } catch (error) {
              report.failures.push(failure(summary, messageOf(error)));
            }
          }
        }
      },
      options.onProgress
    );
    return report;
  }
  async function hideObjects(input, capabilities, options = {}) {
    const objects = toSummaries(input, "hideObjects");
    const report = { hidden: 0, restored: 0, skipped: 0, failures: [] };
    if (objects.length === 0) return report;
    if (!capabilities.tags) {
      for (const summary of objects) {
        report.failures.push(failure(summary, "\u5F53\u524D PowerPoint \u7248\u672C\u4E0D\u652F\u6301\u6807\u7B7E API\uFF0C\u65E0\u6CD5\u4F7F\u7528\u6807\u8BB0\u9690\u85CF"));
      }
      return report;
    }
    const batchId = options.batchId ?? `${Date.now().toString(36)}-${++hideBatchSeq}`;
    const plans = [];
    for (const summary of objects) {
      const plan = planHide(summary, capabilities, /* @__PURE__ */ new Date(), batchId);
      if (plan) plans.push({ summary, plan });
      else report.skipped += 1;
    }
    if (plans.length === 0) return report;
    const size = batchSizeOf(options);
    await runInBatches(
      plans,
      size,
      async (batch) => {
        try {
          await PowerPoint.run(async (context) => {
            const slides = context.presentation.slides;
            const refs = batch.map(({ summary, plan }) => ({
              summary,
              plan,
              ...resolveShape(slides, summary)
            }));
            await context.sync();
            const alive = refs.filter((ref) => {
              if (ref.nullable && ref.shape.isNullObject) {
                report.skipped += 1;
                return false;
              }
              return true;
            });
            if (alive.length === 0) return;
            for (const ref of alive) {
              ref.shape.load("left,top");
              if (capabilities.tags) {
                try {
                  ref.shape.tags.load("items/key,items/value");
                } catch {
                }
              }
            }
            await context.sync();
            const fresh = alive.filter((ref) => {
              if (capabilities.tags && readShapeTags(ref.shape)[TAG_HIDDEN] === HIDDEN_FLAG) {
                report.skipped += 1;
                return false;
              }
              return true;
            });
            if (fresh.length === 0) return;
            for (const ref of fresh) {
              const left = Number(ref.shape.left);
              const top = Number(ref.shape.top);
              const mark = {
                kind: "offslide",
                left: Number.isFinite(left) ? left : ref.plan.originalLeft,
                top: Number.isFinite(top) ? top : ref.plan.originalTop,
                at: ref.plan.tags[TAG_AT] ?? (/* @__PURE__ */ new Date()).toISOString(),
                batch: batchId
              };
              const tags = buildHideTags(mark);
              for (const key of Object.keys(tags)) ref.shape.tags.add(key, tags[key]);
              ref.shape.left = ref.plan.left;
              ref.shape.top = mark.top;
            }
            await context.sync();
            report.hidden += fresh.length;
          });
        } catch {
          for (const { summary, plan } of batch) {
            try {
              await PowerPoint.run(async (context) => {
                const ref = resolveShape(context.presentation.slides, summary);
                await context.sync();
                if (ref.nullable && ref.shape.isNullObject) {
                  report.skipped += 1;
                  return;
                }
                ref.shape.load("left,top");
                if (capabilities.tags) {
                  try {
                    ref.shape.tags.load("items/key,items/value");
                  } catch {
                  }
                }
                await context.sync();
                if (capabilities.tags && readShapeTags(ref.shape)[TAG_HIDDEN] === HIDDEN_FLAG) {
                  report.skipped += 1;
                  return;
                }
                const left = Number(ref.shape.left);
                const top = Number(ref.shape.top);
                const mark = {
                  kind: "offslide",
                  left: Number.isFinite(left) ? left : plan.originalLeft,
                  top: Number.isFinite(top) ? top : plan.originalTop,
                  at: plan.tags[TAG_AT] ?? (/* @__PURE__ */ new Date()).toISOString(),
                  batch: batchId
                };
                const tags = buildHideTags(mark);
                for (const key of Object.keys(tags)) ref.shape.tags.add(key, tags[key]);
                ref.shape.left = plan.left;
                ref.shape.top = mark.top;
                await context.sync();
                report.hidden += 1;
              });
            } catch (error) {
              report.failures.push(failure(summary, messageOf(error)));
            }
          }
        }
      },
      options.onProgress
    );
    return report;
  }
  async function showObjects(input, options = {}) {
    const objects = toSummaries(input, "showObjects");
    const report = { hidden: 0, restored: 0, skipped: 0, failures: [] };
    if (objects.length === 0) return report;
    const plans = [];
    for (const summary of objects) {
      const result = planShow(summary);
      if (result.ok) {
        plans.push({
          summary,
          left: result.plan.left,
          top: result.plan.top,
          removeKeys: result.plan.removeKeys
        });
      } else if (summary.hidden) {
        report.failures.push(failure(summary, result.reason));
      } else {
        report.skipped += 1;
      }
    }
    if (plans.length === 0) return report;
    const size = batchSizeOf(options);
    await runInBatches(
      plans,
      size,
      async (batch) => {
        try {
          await PowerPoint.run(async (context) => {
            const slides = context.presentation.slides;
            const refs = batch.map(({ summary, left, top, removeKeys }) => ({
              summary,
              left,
              top,
              removeKeys,
              ...resolveShape(slides, summary)
            }));
            for (const ref of refs) {
              if (ref.nullable && ref.shape.isNullObject) continue;
              ref.shape.left = ref.left;
              ref.shape.top = ref.top;
              for (const key of ref.removeKeys) ref.shape.tags.delete(key);
            }
            await context.sync();
            for (const ref of refs) {
              if (ref.nullable && ref.shape.isNullObject) report.skipped += 1;
              else report.restored += 1;
            }
          });
        } catch {
          for (const { summary, left, top, removeKeys } of batch) {
            try {
              await PowerPoint.run(async (context) => {
                const ref = resolveShape(context.presentation.slides, summary);
                ref.shape.left = left;
                ref.shape.top = top;
                for (const key of removeKeys) ref.shape.tags.delete(key);
                await context.sync();
              });
              report.restored += 1;
            } catch (error) {
              report.failures.push(failure(summary, messageOf(error)));
            }
          }
        }
      },
      options.onProgress
    );
    return report;
  }
  async function locateObject(summary) {
    if (!summary.slideId) return "slide";
    let level = "slide";
    await PowerPoint.run(async (context) => {
      context.presentation.setSelectedSlides([summary.slideId]);
      const slide = context.presentation.slides.getItem(summary.slideId);
      await context.sync();
      if (typeof slide.setSelectedShapes !== "function") return;
      const isChild = (summary.parentIds?.length ?? 0) > 0;
      const candidates = isChild ? [summary.shapeId, summary.parentIds[0]] : [summary.shapeId];
      for (const id of candidates) {
        try {
          slide.setSelectedShapes([id]);
          await context.sync();
        } catch {
          continue;
        }
        let ids = [];
        try {
          const selected = context.presentation.getSelectedShapes();
          selected.load("items/id");
          await context.sync();
          ids = (selected.items ?? []).map((shape) => shape.id);
        } catch {
          ids = [];
        }
        if (ids.includes(id)) {
          if (id === summary.shapeId) {
            level = "shape";
            return;
          }
          level = "group";
          break;
        }
        level = "group";
      }
      if (isChild && canHaveTextFrame(summary.type)) {
        try {
          const root = slide.shapes.getItem(summary.parentIds[0]);
          const child = root.group.shapes.getItem(summary.shapeId);
          child.textFrame.textRange.setSelected();
          await context.sync();
          level = "text";
        } catch {
        }
      }
    });
    return level;
  }
  async function selectSlide(slideId) {
    if (!slideId) return;
    await PowerPoint.run(async (context) => {
      context.presentation.setSelectedSlides([slideId]);
      await context.sync();
    });
  }

  // src/batch-object/index.ts
  async function findMatches(criteria, options = {}, onProgress) {
    const problems = validateCriteria(criteria);
    if (problems.length > 0) {
      throw new Error(problems.join("\uFF1B"));
    }
    const scan = await scanPresentation(
      {
        ...options,
        // Text is the expensive layer: only pay for it when the mode needs it.
        needText: options.needText ?? criteria.mode === "text"
      },
      onProgress
    );
    const hits = matchObjects(scan.objects, criteria);
    const counts = countBySlide(hits);
    return { ...scan, hits, slides: counts.slides, shapes: counts.shapes, all: scan.objects };
  }
  async function runPositionPreview(reference, referenceSlideId, options = {}) {
    const { includeGroupChildren, ...positionOptions } = options;
    const referenceText = reference.textKind === "frame" ? reference.text ?? "" : "";
    const criteria = {
      mode: "position",
      position: {
        left: reference.left,
        top: reference.top,
        width: reference.width,
        height: reference.height,
        type: reference.type,
        tolerance: 1.5,
        sizeTolerance: 3,
        anchor: "center",
        compareSize: false,
        compareType: true,
        compareText: false,
        referenceText,
        includeReferenceSlide: false,
        referenceSlideId,
        ...positionOptions
      },
      slideScope: { kind: "all" },
      includeGroupChildren
    };
    const result = await findMatches(criteria, {
      needText: criteria.position?.compareText === true
    });
    return { ...result, reference };
  }
  async function previewByPosition(options = {}) {
    const ref = await readReferenceObject();
    if (!ref) throw new Error("\u8BF7\u5148\u5728\u5E7B\u706F\u7247\u4E2D\u9009\u4E2D\u4E00\u4E2A\u5BF9\u8C61\uFF0C\u518D\u6267\u884C\u4F4D\u7F6E\u9884\u89C8");
    return runPositionPreview(ref.reference, ref.snapshot.currentSlideId, options);
  }
  async function previewRepeatedObjects(options = {}) {
    const ref = await readReferenceObject();
    if (!ref) throw new Error("\u8BF7\u5148\u5728\u5E7B\u706F\u7247\u4E2D\u9009\u4E2D\u4E00\u4E2A\u5BF9\u8C61\uFF0C\u518D\u6267\u884C\u300C\u540C\u6B3E\u5BF9\u8C61\u300D\u9884\u89C8");
    const referenceText = ref.reference.textKind === "frame" ? ref.reference.text ?? "" : "";
    const hasText = normalizeSearchText(referenceText).length > 0;
    return runPositionPreview(ref.reference, ref.snapshot.currentSlideId, {
      tolerance: options.tolerance ?? 1.5,
      sizeTolerance: options.sizeTolerance ?? 3,
      anchor: options.anchor ?? "center",
      compareType: options.compareType ?? true,
      compareText: options.compareText ?? hasText,
      compareSize: options.compareSize ?? !hasText,
      includeReferenceSlide: options.includeReferenceSlide ?? false,
      includeGroupChildren: options.includeGroupChildren ?? true,
      referenceText
    });
  }
  async function previewByText(query, options = {}) {
    return findMatches({
      mode: "text",
      text: {
        query,
        match: options.match ?? "contains",
        caseSensitive: options.caseSensitive ?? false
      },
      slideScope: options.slideScope ?? { kind: "all" },
      includeHidden: options.includeHidden
    });
  }
  async function previewByName(query, options = {}) {
    return findMatches({
      mode: "name",
      name: {
        query,
        match: options.match ?? "contains",
        caseSensitive: options.caseSensitive ?? false
      },
      slideScope: options.slideScope ?? { kind: "all" },
      includeHidden: options.includeHidden
    });
  }
  async function previewByType(types, options = {}) {
    return findMatches({
      mode: "type",
      types,
      slideScope: options.slideScope ?? { kind: "all" },
      includeHidden: options.includeHidden
    });
  }
  async function previewSelection() {
    const snapshot = await readSelection();
    if (!snapshot) throw new Error("\u5F53\u524D\u6CA1\u6709\u6D3B\u52A8\u7684\u5E7B\u706F\u7247");
    const hits = snapshot.objects.map((summary) => ({
      summary,
      reason: "\u5F53\u524D\u9009\u4E2D"
    }));
    const counts = countBySlide(hits);
    return {
      objects: snapshot.objects,
      hits,
      slides: counts.slides,
      shapes: hits.length,
      all: snapshot.objects,
      syncs: 0,
      degraded: false
    };
  }
  async function previewGroupChildren(capabilities) {
    const caps = capabilities ?? detectRuntimeCapabilities();
    if (!caps.groupLevel) {
      throw new Error("\u5F53\u524D PowerPoint \u7248\u672C\u4E0D\u652F\u6301\u8BFB\u53D6\u7EC4\u5408\u5185\u90E8\u5BF9\u8C61\uFF08\u9700\u8981 PowerPointApi 1.8\uFF09");
    }
    const snapshot = await readSelection(caps);
    if (!snapshot || snapshot.objects.length === 0) {
      throw new Error("\u8BF7\u5148\u9009\u4E2D\u4E00\u4E2A\u7EC4\u5408\uFF0C\u6216\u7EC4\u5408\u5185\u7684\u67D0\u4E2A\u5BF9\u8C61");
    }
    const target = snapshot.objects[0];
    const scan = await scanPresentation({ pageSize: 25, needText: false, needTags: true, capabilities: caps });
    const found = scan.objects.find(
      (object) => object.slideId === target.slideId && object.shapeId === target.shapeId
    );
    let groupId;
    if (found) {
      if (found.parentIds && found.parentIds.length > 0) {
        groupId = found.parentIds[found.parentIds.length - 1];
      } else if (found.type.toLowerCase() === "group") {
        groupId = found.shapeId;
      }
    }
    if (!groupId) throw new Error("\u9009\u4E2D\u7684\u5BF9\u8C61\u4E0D\u5728\u7EC4\u5408\u5185");
    const children = scan.objects.filter(
      (object) => !object.hidden && object.parentIds !== void 0 && object.parentIds.includes(groupId)
    );
    const hits = children.map((summary) => ({ summary, reason: "\u7EC4\u5408\u5185\u5BF9\u8C61" }));
    const counts = countBySlide(hits);
    return { ...scan, hits, slides: counts.slides, shapes: hits.length, all: scan.objects };
  }
  async function locateHit(hit) {
    return locateObject(hit.summary);
  }

  // src/taskpane.ts
  var $ = (id) => document.getElementById(id);
  window.MasterHub = { ...batch_object_exports, __version: "1.9.0" };
  async function getSelectedText() {
    let text = null;
    await PowerPoint.run(async (context) => {
      const range = context.presentation.getSelectedTextRangeOrNullObject();
      range.load("text");
      await context.sync();
      if (!range.isNullObject && range.text) text = range.text;
    });
    return text;
  }
  async function convertSelection() {
    let converted = null;
    await PowerPoint.run(async (context) => {
      const range = context.presentation.getSelectedTextRangeOrNullObject();
      range.load("text");
      await context.sync();
      if (range.isNullObject || !range.text) return;
      converted = toTitleCase(range.text);
      if (converted !== range.text) {
        range.text = converted;
        await context.sync();
      }
    });
    return converted;
  }
  async function collectInputs(onProgress) {
    const result = await scanPresentation(
      { pageSize: 25, needText: true, needTags: false },
      onProgress
    );
    return toSpaceScanInputs(result.objects);
  }
  async function locate(issue) {
    if (!issue.slideId) return;
    await PowerPoint.run(async (context) => {
      context.presentation.setSelectedSlides([issue.slideId]);
      const slide = context.presentation.slides.getItem(issue.slideId);
      const shape = slide.shapes.getItem(issue.shapeId);
      shape.textFrame.textRange.getSubstring(issue.charOffset, issue.charLength).setSelected();
      await context.sync();
    });
  }
  function renderIssues(issues) {
    const list = $("issues");
    list.innerHTML = "";
    $("scan-summary").textContent = issues.length ? `\u53D1\u73B0 ${issues.length} \u4E2A\u7591\u4F3C\u95EE\u9898\uFF08\u70B9\u51FB\u6761\u76EE\u5B9A\u4F4D\uFF09` : "\u672A\u53D1\u73B0\u95EE\u9898";
    for (const issue of issues) {
      const li = document.createElement("li");
      li.className = `issue ${issue.severity}`;
      li.textContent = `\u7B2C${issue.slideIndex}\u9875 \xB7 ${issue.shapeName || issue.shapeId} \xB7 \u7B2C${issue.paragraphIndex}\u6BB5 \xB7 ${issue.ruleId}`;
      li.title = issue.context;
      li.addEventListener("click", () => {
        void locate(issue);
      });
      list.appendChild(li);
    }
  }
  async function refreshSelectionStatus() {
    const text = await getSelectedText();
    const btn = $("btn-convert");
    if (text === null || text === "") {
      $("sel-status").textContent = "\u672A\u9009\u4E2D\u6587\u672C";
      btn.disabled = true;
      $("preview").textContent = "\u9009\u4E2D\u6587\u672C\u540E\u8FD9\u91CC\u663E\u793A\u8F6C\u6362\u9884\u89C8";
    } else {
      $("sel-status").textContent = "\u5DF2\u9009\u4E2D";
      btn.disabled = false;
      $("preview").textContent = toTitleCase(text);
    }
  }
  Office.onReady(() => {
    const docUrl = Office.context && Office.context.document ? Office.context.document.url : "";
    $("doc-name").textContent = "\u5F53\u524D\uFF1A" + (docUrl ? docUrl.split("/").pop() : "\u672A\u547D\u540D");
    $("build-version").textContent = `v${window.MasterHub?.__version ?? "unknown"}`;
    $("btn-hard-reload").addEventListener("click", () => {
      const url = new URL(window.location.href);
      url.searchParams.set("t", Date.now().toString(36));
      window.location.replace(url.toString());
    });
    void refreshSelectionStatus();
    $("btn-convert").addEventListener("click", async () => {
      const converted = await convertSelection();
      if (converted === null) {
        $("sel-status").textContent = "\u672A\u9009\u4E2D\u6587\u672C\uFF0C\u8BF7\u5148\u5728\u5E7B\u706F\u7247\u91CC\u9009\u4E2D\u6807\u9898";
      } else {
        $("preview").textContent = converted;
        $("sel-status").textContent = "\u5DF2\u8F6C\u6362";
      }
    });
    $("btn-scan").addEventListener("click", async () => {
      const summary = $("scan-summary");
      summary.textContent = "\u626B\u63CF\u4E2D\u2026";
      try {
        const issues = scanTexts(
          await collectInputs((progress) => {
            if (progress.phase === "text" && progress.totalSlides > 0) {
              summary.textContent = `\u626B\u63CF\u4E2D\u2026 ${progress.scannedSlides}/${progress.totalSlides} \u9875`;
            }
          })
        );
        renderIssues(issues);
      } catch (e) {
        summary.textContent = "\u626B\u63CF\u5931\u8D25\uFF1A" + String(e);
      }
    });
    $("btn-clear").addEventListener("click", () => renderIssues([]));
    let batchPreview = null;
    const batchCaps = detectRuntimeCapabilities();
    let deleteArmed = false;
    let disarmTimer = null;
    let hiddenGroups = [];
    let hiddenItems = [];
    let hiddenChecks = [];
    const tolInput = $("tol-range");
    const tolLabel = $("tol-value");
    const btnPreview = $("btn-preview");
    const btnHide = $("btn-hide");
    const btnDelete = $("btn-delete");
    const btnExpand = $("btn-expand");
    const btnShow = $("btn-show");
    const batchSummary = $("batch-summary");
    const batchList = $("batch-list");
    const tolerance = () => {
      const value = Number(tolInput.value);
      return Number.isFinite(value) ? value : 1.5;
    };
    const checked = (id) => $(id).checked;
    const resetDelete = () => {
      deleteArmed = false;
      if (disarmTimer !== null) {
        window.clearTimeout(disarmTimer);
        disarmTimer = null;
      }
      btnDelete.textContent = "\u5220\u9664";
      btnDelete.classList.remove("armed");
    };
    const clearPreview = () => {
      batchPreview = null;
      batchList.innerHTML = "";
      btnHide.disabled = true;
      btnDelete.disabled = true;
      resetDelete();
    };
    const renderPreview = () => {
      batchList.innerHTML = "";
      if (!batchPreview) return;
      if (batchPreview.hits.length === 0) {
        batchSummary.textContent = "\u6CA1\u6709\u627E\u5230\u5BF9\u8C61\uFF1A\u53EF\u8C03\u5927\u5BB9\u5DEE\u3001\u53D6\u6D88\u300C\u5185\u5BB9\u76F8\u540C / \u7C7B\u578B\u76F8\u540C\u300D\uFF0C\u6216\u6539\u7528\u300C\u5C55\u5F00\u7EC4\u5408\u300D";
        return;
      }
      batchSummary.textContent = `\u547D\u4E2D ${batchPreview.hits.length} \u4E2A \xB7 ${batchPreview.slides} \u9875\uFF08\u70B9\u51FB\u6761\u76EE\u5B9A\u4F4D\uFF09`;
      for (const hit of batchPreview.hits.slice(0, 300)) {
        const li = document.createElement("li");
        li.className = "issue hint";
        const where = hit.summary.parentIds && hit.summary.parentIds.length > 0 ? "\uFF08\u7EC4\u5408\u5185\uFF09" : "";
        li.textContent = `\u7B2C${hit.summary.slideIndex}\u9875 \xB7 ${hit.summary.name}${where} \xB7 ${hit.reason}`;
        li.addEventListener("click", async () => {
          try {
            const level = await locateHit(hit);
            batchSummary.textContent = level === "shape" ? `\u5DF2\u9009\u4E2D\uFF1A\u7B2C${hit.summary.slideIndex}\u9875 \xB7 ${hit.summary.name}` : level === "text" ? `\u5DF2\u5B9A\u4F4D\uFF1A\u7B2C${hit.summary.slideIndex}\u9875 \xB7 ${hit.summary.name}\uFF08\u7EC4\u5408\u5185\u6587\u672C\uFF0C\u5149\u6807\u5DF2\u8FDB\u5165\u8BE5\u6587\u672C\u6846\uFF09` : level === "group" ? `\u5DF2\u5B9A\u4F4D\uFF1A\u7B2C${hit.summary.slideIndex}\u9875 \xB7 ${hit.summary.name}\uFF08\u5728\u7EC4\u5408\u5185\uFF0C\u5DF2\u9009\u4E2D\u5916\u5C42\u7EC4\u5408\uFF09` : `\u5DF2\u8DF3\u5230\u7B2C${hit.summary.slideIndex}\u9875\uFF08\u5F53\u524D\u7248\u672C\u4E0D\u652F\u6301\u81EA\u52A8\u9009\u4E2D\uFF0C\u8BF7\u624B\u52A8\u70B9\u9009\uFF09`;
          } catch (e) {
            batchSummary.textContent = "\u5B9A\u4F4D\u5931\u8D25\uFF1A" + String(e);
          }
        });
        batchList.appendChild(li);
      }
    };
    const resetRestore = () => {
      hiddenGroups = [];
      hiddenItems = [];
      hiddenChecks = [];
      btnShow.textContent = "\u6062\u590D\u9690\u85CF";
    };
    const scanHidden = async () => {
      const scan = await scanPresentation({ pageSize: 25, needText: false, needTags: true });
      return filterHidden(scan.objects);
    };
    const restoreObjects = async (objects) => {
      if (objects.length === 0) return;
      batchSummary.textContent = "\u6062\u590D\u4E2D\u2026";
      try {
        const report = await showObjects(objects);
        const remaining = await scanHidden();
        if (remaining.length === 0) {
          batchSummary.textContent = `\u5DF2\u6062\u590D ${report.restored} \u4E2A\uFF0C\u5DF2\u5168\u90E8\u6062\u590D`;
          batchList.innerHTML = "";
          resetRestore();
          return;
        }
        renderHidden(remaining, `\u5DF2\u6062\u590D ${report.restored} \u4E2A\uFF1B\u5269\u4F59 `);
      } catch (e) {
        batchSummary.textContent = "\u6062\u590D\u5931\u8D25\uFF1A" + String(e);
      }
    };
    const batchLabel = (group, index) => {
      const when = group.at ? new Date(group.at) : null;
      const stamp = when && !Number.isNaN(when.getTime()) ? `${String(when.getMonth() + 1).padStart(2, "0")}-${String(when.getDate()).padStart(2, "0")} ${String(when.getHours()).padStart(2, "0")}:${String(when.getMinutes()).padStart(2, "0")}` : "\u65F6\u95F4\u672A\u77E5";
      return `\u7B2C ${index + 1} \u6B21\u9690\u85CF \xB7 ${stamp} \xB7 ${group.objects.length} \u4E2A`;
    };
    const renderHidden = (objects, prefix = "") => {
      const map = /* @__PURE__ */ new Map();
      for (const object of objects) {
        const batch = object.hidden?.batch || "unknown";
        const existing = map.get(batch);
        if (existing) existing.objects.push(object);
        else map.set(batch, { batch, at: object.hidden?.at ?? "", objects: [object] });
      }
      hiddenGroups = [...map.values()].sort((a, b) => a.at < b.at ? -1 : a.at > b.at ? 1 : 0);
      hiddenItems = hiddenGroups.flatMap((group) => group.objects);
      hiddenChecks = [];
      batchList.innerHTML = "";
      hiddenGroups.forEach((group, index) => {
        const header = document.createElement("li");
        header.className = "issue hint batch-group";
        const title = document.createElement("div");
        title.className = "batch-title";
        title.textContent = batchLabel(group, index);
        const actions = document.createElement("div");
        actions.className = "batch-actions";
        const restoreBatch = document.createElement("button");
        restoreBatch.className = "mini";
        restoreBatch.textContent = "\u6062\u590D\u8FD9\u4E00\u6279";
        restoreBatch.addEventListener("click", async (event) => {
          event?.stopPropagation?.();
          await restoreObjects([...group.objects]);
        });
        const toggle = document.createElement("button");
        toggle.className = "mini ghost";
        toggle.textContent = "\u5C55\u5F00";
        const childList = document.createElement("ul");
        childList.className = "batch-children";
        childList.hidden = true;
        for (const object of group.objects) {
          const item = document.createElement("li");
          item.className = "issue";
          const label = document.createElement("label");
          label.className = "restore-row";
          const box = document.createElement("input");
          box.type = "checkbox";
          box.checked = true;
          hiddenChecks.push(box);
          const text = document.createElement("span");
          text.textContent = `\u7B2C${object.slideIndex}\u9875 \xB7 ${object.name}\uFF08${object.category}\uFF09`;
          label.appendChild(box);
          label.appendChild(text);
          item.appendChild(label);
          childList.appendChild(item);
        }
        toggle.addEventListener("click", () => {
          childList.hidden = !childList.hidden;
          toggle.textContent = childList.hidden ? "\u5C55\u5F00" : "\u6536\u8D77";
        });
        actions.appendChild(restoreBatch);
        actions.appendChild(toggle);
        header.appendChild(title);
        header.appendChild(actions);
        batchList.appendChild(header);
        batchList.appendChild(childList);
      });
      batchSummary.textContent = `${prefix}\u5171 ${objects.length} \u4E2A\u9690\u85CF\u5BF9\u8C61\uFF0C\u5206 ${hiddenGroups.length} \u6279\uFF1B\u53EF\u6574\u6279\u6062\u590D\u6216\u5C55\u5F00\u52FE\u9009`;
      btnShow.textContent = `\u6062\u590D\u9009\u4E2D (${objects.length})`;
    };
    tolInput.addEventListener("input", () => {
      tolLabel.textContent = tolerance().toFixed(1);
    });
    $("btn-ref").addEventListener("click", async () => {
      const info = $("ref-info");
      info.textContent = "\u8BFB\u53D6\u4E2D\u2026";
      try {
        const ref = await readReferenceObject();
        if (!ref) {
          info.textContent = "\u672A\u9009\u4E2D\u5BF9\u8C61";
          btnPreview.disabled = true;
          btnExpand.disabled = true;
          clearPreview();
          return;
        }
        const isGroup = ref.reference.type.toLowerCase() === "group";
        const where = isGroup ? "\uFF0C\u7EC4\u5408" : ref.reference.parentIds && ref.reference.parentIds.length > 0 ? "\uFF0C\u7EC4\u5408\u5185" : "";
        info.textContent = `${ref.reference.name}\uFF08${ref.reference.category}${where}\uFF09`;
        btnPreview.disabled = false;
        btnExpand.disabled = !batchCaps.groupLevel;
      } catch (e) {
        info.textContent = "\u8BFB\u53D6\u5931\u8D25\uFF1A" + String(e);
      }
    });
    btnExpand.addEventListener("click", async () => {
      batchSummary.textContent = "\u8BFB\u53D6\u7EC4\u5408\u5185\u5BF9\u8C61\u2026";
      resetRestore();
      try {
        batchPreview = await previewGroupChildren();
        renderPreview();
        const empty = batchPreview.hits.length === 0;
        btnHide.disabled = empty;
        btnDelete.disabled = empty;
      } catch (e) {
        clearPreview();
        batchSummary.textContent = "\u5C55\u5F00\u5931\u8D25\uFF1A" + String(e);
      }
    });
    btnPreview.addEventListener("click", async () => {
      batchSummary.textContent = "\u626B\u63CF\u4E2D\u2026";
      resetRestore();
      try {
        batchPreview = await previewRepeatedObjects({
          tolerance: tolerance(),
          compareType: checked("chk-type"),
          compareText: checked("chk-text"),
          compareSize: checked("chk-size")
        });
        renderPreview();
        const empty = batchPreview.hits.length === 0;
        btnHide.disabled = empty;
        btnDelete.disabled = empty;
        resetDelete();
      } catch (e) {
        clearPreview();
        batchSummary.textContent = "\u9884\u89C8\u5931\u8D25\uFF1A" + String(e);
      }
    });
    btnHide.addEventListener("click", async () => {
      if (!batchPreview) return;
      if (!batchCaps.tags) {
        batchSummary.textContent = "\u5F53\u524D PowerPoint \u7248\u672C\u4E0D\u652F\u6301\u6807\u7B7E API\uFF08\u9700\u8981 PowerPointApi 1.3\uFF09\uFF0C\u65E0\u6CD5\u4F7F\u7528\u6807\u8BB0\u9690\u85CF";
        return;
      }
      batchSummary.textContent = "\u9690\u85CF\u4E2D\u2026";
      try {
        const report = await hideObjects(batchPreview, batchCaps);
        const firstFailure = report.failures[0]?.message;
        batchSummary.textContent = `\u5DF2\u9690\u85CF ${report.hidden} \u4E2A` + (report.skipped ? `\uFF0C\u8DF3\u8FC7 ${report.skipped}` : "") + (report.failures.length ? `\uFF0C\u5931\u8D25 ${report.failures.length}${firstFailure ? `\uFF08${firstFailure}\uFF09` : ""}` : "");
        clearPreview();
        resetRestore();
      } catch (e) {
        batchSummary.textContent = "\u9690\u85CF\u5931\u8D25\uFF1A" + String(e);
      }
    });
    btnDelete.addEventListener("click", async () => {
      if (!batchPreview) return;
      if (!deleteArmed) {
        deleteArmed = true;
        btnDelete.textContent = `\u786E\u8BA4\u5220\u9664 ${batchPreview.hits.length} \u4E2A`;
        btnDelete.classList.add("armed");
        disarmTimer = window.setTimeout(resetDelete, 6e3);
        batchSummary.textContent = "\u518D\u70B9\u4E00\u6B21\u300C\u786E\u8BA4\u5220\u9664\u300D\u624D\u4F1A\u6267\u884C\uFF0C6 \u79D2\u540E\u81EA\u52A8\u53D6\u6D88";
        return;
      }
      resetDelete();
      batchSummary.textContent = "\u5220\u9664\u4E2D\u2026";
      try {
        const report = await deleteObjects(batchPreview);
        const firstFailure = report.failures[0]?.message;
        batchSummary.textContent = `\u5DF2\u5220\u9664 ${report.deleted} \u4E2A` + (report.skipped ? `\uFF0C\u8DF3\u8FC7 ${report.skipped}` : "") + (report.failures.length ? `\uFF0C\u5931\u8D25 ${report.failures.length}${firstFailure ? `\uFF08${firstFailure}\uFF09` : ""}` : "");
        clearPreview();
        resetRestore();
      } catch (e) {
        batchSummary.textContent = "\u5220\u9664\u5931\u8D25\uFF1A" + String(e);
      }
    });
    btnShow.addEventListener("click", async () => {
      if (hiddenGroups.length === 0) {
        batchSummary.textContent = "\u67E5\u627E\u5DF2\u9690\u85CF\u5BF9\u8C61\u2026";
        try {
          const scan = await scanPresentation({ pageSize: 25, needText: false, needTags: true });
          const hidden = filterHidden(scan.objects);
          if (hidden.length === 0) {
            batchSummary.textContent = "\u6CA1\u6709\u7531 Master Hub \u9690\u85CF\u7684\u5BF9\u8C61" + (scan.degraded ? `\uFF08\u626B\u63CF\u964D\u7EA7\uFF1A${scan.degradedReason ?? "\u672A\u77E5\u539F\u56E0"}\uFF09` : "");
            resetRestore();
            return;
          }
          clearPreview();
          renderHidden(hidden);
        } catch (e) {
          batchSummary.textContent = "\u67E5\u627E\u5931\u8D25\uFF1A" + String(e);
          resetRestore();
        }
        return;
      }
      const selected = hiddenItems.filter((_, index) => hiddenChecks[index]?.checked === true);
      if (selected.length === 0) {
        batchSummary.textContent = "\u8BF7\u5148\u52FE\u9009\u8981\u6062\u590D\u7684\u5BF9\u8C61";
        return;
      }
      await restoreObjects(selected);
    });
    let replicaSource = null;
    const replicaInfo = $("replica-info");
    const replicaSummary = $("replica-summary");
    const btnReplicaAll = $("replica-all");
    const btnReplicaSelected = $("replica-selected");
    const btnReplicaUndo = $("replica-undo");
    const replicaReplace = $("replica-replace");
    $("replica-ref").addEventListener("click", async () => {
      replicaInfo.textContent = "\u8BFB\u53D6\u4E2D\u2026";
      replicaSummary.textContent = "";
      try {
        const source = await readReplicaSource();
        if (!source) {
          replicaSource = null;
          replicaInfo.textContent = "\u672A\u9009\u4E2D\u5BF9\u8C61";
          btnReplicaAll.disabled = true;
          btnReplicaSelected.disabled = true;
          return;
        }
        replicaSource = source;
        const imageStamp = source.imageSource === "shape" ? "\uFF0C\u56FE\u7247\uFF1A\u5F62\u72B6\u5BFC\u51FA" : source.imageSource === "slide-crop" ? "\uFF0C\u56FE\u7247\uFF1A\u6574\u9875\u88C1\u526A" : "";
        replicaInfo.textContent = `${source.name}\uFF08${source.summary.type}${imageStamp}\uFF09` + (source.supported ? "" : `\uFF1A${source.reason}`);
        btnReplicaAll.disabled = !source.supported;
        btnReplicaSelected.disabled = !source.supported;
        if (!source.supported) replicaSummary.textContent = "\u8BE5\u7C7B\u578B\u6682\u4E0D\u652F\u6301\u8DE8\u9875\u590D\u5236\uFF0C\u8BE6\u89C1\u4E0A\u65B9\u539F\u56E0";
      } catch (e) {
        console.error("[replica] read failed", e);
        replicaSource = null;
        replicaInfo.textContent = "\u8BFB\u53D6\u5931\u8D25\uFF1A" + String(e);
        btnReplicaAll.disabled = true;
        btnReplicaSelected.disabled = true;
      }
    });
    const runReplica = async (scope) => {
      if (!replicaSource) return;
      replicaSummary.textContent = scope === "all" ? "\u590D\u5236\u5230\u5168\u90E8\u9875\u2026" : "\u590D\u5236\u5230\u9009\u4E2D\u9875\u2026";
      try {
        const report = await replicateToSlides(replicaSource, scope, {
          replaceSame: replicaReplace.checked
        });
        replicaSummary.textContent = `\u5DF2\u590D\u5236\u5230 ${report.slides} \u9875\uFF08\u65B0\u5EFA ${report.created} \u4E2A\uFF09` + (report.skipped ? `\uFF0C\u8DF3\u8FC7 ${report.skipped}` : "") + (report.failures.length ? `\uFF0C\u5931\u8D25 ${report.failures.length}\uFF08\u7B2C ${report.failures.map((f) => f.slideIndex + 1).join("\u3001")} \u9875\uFF09\uFF1B\u9996\u4E2A\u9519\u8BEF\uFF1A${report.failures[0].message}` : "") + (report.notes.length ? `\uFF1B${report.notes.join("\uFF1B")}` : "");
        if (report.failures.length > 0) console.error("[replica] failures", report.failures);
        btnReplicaUndo.disabled = !hasReplicationHistory();
      } catch (e) {
        console.error("[replica] replication failed", e);
        replicaSummary.textContent = "\u590D\u5236\u5931\u8D25\uFF1A" + String(e);
      }
    };
    btnReplicaAll.addEventListener("click", async () => {
      await runReplica("all");
    });
    btnReplicaSelected.addEventListener("click", async () => {
      await runReplica("selected");
    });
    btnReplicaUndo.addEventListener("click", async () => {
      replicaSummary.textContent = "\u64A4\u9500\u4E2D\u2026";
      try {
        const result = await undoLastReplication();
        replicaSummary.textContent = `\u5DF2\u64A4\u9500 ${result.deleted} \u4E2A` + (result.failures ? `\uFF0C\u5931\u8D25 ${result.failures}` : "");
        btnReplicaUndo.disabled = !hasReplicationHistory();
      } catch (e) {
        replicaSummary.textContent = "\u64A4\u9500\u5931\u8D25\uFF1A" + String(e);
      }
    });
  });
})();
