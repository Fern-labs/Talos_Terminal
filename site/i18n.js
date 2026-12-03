/* Talos Terminal: interface language (menu labels, page titles, buttons).
   Only short labels are translated; page text, builds and guides stay in English for now.
   How it works: every text node whose whole text matches a label below (in any letter case, with an optional "// "
   in front) is swapped for the chosen language, and swapped back for English. New content is handled as it appears.
   To add a label: add its English text as a key with a translation per language. To add a language: add it to LANGS
   and give each key a value (missing ones fall back to English).
   GPL-3.0-or-later. */
(function () {
  "use strict";
  const LANGS = [
    ["en", "English"], ["ja", "日本語"], ["ko", "한국어"], ["zh-Hans", "简体中文"], ["zh-Hant", "繁體中文"],
    ["de", "Deutsch"], ["fr", "Français"], ["es", "Español"]
  ];
  //        English key            ja                    ko                   zh-Hans          zh-Hant          de                       fr                              es
  const ROWS = [
    ["Operators",            "オペレーター",         "오퍼레이터",          "干员",          "幹員",          "Operatoren",            "Opérateurs",                   "Operadores"],
    ["Events",               "イベント",             "이벤트",              "活动",          "活動",          "Events",                "Événements",                   "Eventos"],
    ["Banners",              "スカウト",             "헤드헌팅",            "寻访",          "尋訪",          "Banner",                "Bannières",                    "Banners"],
    ["Community",            "コミュニティ",         "커뮤니티",            "社区",          "社群",          "Community",             "Communauté",                   "Comunidad"],
    ["Tier list",            "ティア表",         "티어 리스트",         "强度榜",        "強度榜",        "Tierliste",             "Tier list",                    "Tier list"],
    ["Factory",              "工業",                 "공장",                "工厂",          "工廠",          "Fabrik",                "Usine",                        "Fábrica"],
    ["Teams",                "編成",                 "편성",                "编队",          "編隊",          "Teams",                 "Équipes",                      "Equipos"],
    ["Lore",                 "世界観",               "세계관",              "世界观",        "世界觀",        "Lore",                  "Lore",                         "Historia"],
    ["Pull planner",         "スカウト計画",         "뽑기 플래너",         "抽卡规划",      "抽卡規劃",      "Zugplaner",             "Tirages",                      "Tiradas"],
    ["Free op",              "無料配布",             "무료 배포",           "免费干员",      "免費幹員",      "Gratis",             "Op gratuit",                   "Op gratis"],
    ["Gacha",                "ガチャ",               "가챠",                "抽卡",          "抽卡",          "Gacha",                 "Gacha",                        "Gacha"],
    ["Gacha sim",            "ガチャシミュ",         "가챠 시뮬",           "抽卡模拟",      "抽卡模擬",      "Gacha-Sim",             "Simu gacha",                   "Simulador"],
    ["Streams",              "配信",                 "방송",                "直播",          "直播",          "Streams",               "Streams",                      "Directos"],
    ["Credits",              "クレジット",           "크레딧",              "鸣谢",          "鳴謝",          "Credits",               "Crédits",                      "Créditos"],
    ["Source",               "ソース",               "소스",                "源码",          "原始碼",        "Code",             "Source",                       "Código"],
    ["Contact",              "お問い合わせ",         "문의",                "联系",          "聯絡",          "Kontakt",               "Contact",                      "Contacto"],
    ["Site updates",         "サイト更新",           "사이트 업데이트",     "网站更新",      "網站更新",      "Seiten-News",           "Màj du site",                  "Novedades"],
    ["Settings",             "設定",                 "설정",                "设置",          "設定",          "Einstellungen",         "Paramètres",                   "Ajustes"],
    ["Menu",                 "メニュー",             "메뉴",                "菜单",          "選單",          "Menü",                  "Menu",                         "Menú"],
    ["Edit profile",         "プロフィール編集",     "프로필 편집",         "编辑资料",      "編輯資料",      "Profil bearbeiten",     "Modifier le profil",           "Editar perfil"],
    ["Authority",            "権限",                 "권한",                "权限",          "權限",          "Autorität",             "Autorité",                     "Autoridad"],
    ["Patch",                "パッチ",               "패치",                "版本",          "版本",          "Patch",                 "Patch",                        "Parche"],
    ["Daily reset in",       "デイリーリセットまで", "일일 초기화까지",     "每日重置",      "每日重置",      "Täglicher Reset in",    "Reset quotidien dans",         "Reinicio diario en"],
    ["Server date",          "サーバー日付",         "서버 날짜",           "服务器日期",    "伺服器日期",    "Serverdatum",           "Date serveur",                 "Fecha del servidor"],
    ["Server time",          "サーバー時間",         "서버 시간",           "服务器时间",    "伺服器時間",    "Serverzeit",            "Heure serveur",                "Hora del servidor"],
    ["My teams",             "マイ編成",             "내 편성",             "我的编队",      "我的編隊",      "Meine Teams",           "Mes équipes",                  "Mis equipos"],
    ["Factory guide",        "工業ガイド",           "공장 가이드",         "工厂指南",      "工廠指南",      "Fabrik-Guide",          "Guide de l'usine",             "Guía de la fábrica"],
    ["Headhunting simulator","スカウトシミュレーター","헤드헌팅 시뮬레이터", "寻访模拟器",    "尋訪模擬器",    "Headhunting-Simulator", "Simulateur de recrutement",    "Simulador de reclutamiento"],
    ["Contact me",           "お問い合わせ",         "문의하기",            "联系我",        "聯絡我",        "Kontakt",               "Me contacter",                 "Contacto"],
    ["Arknights lore",       "アークナイツの世界観", "명일방주 세계관",     "明日方舟世界观","明日方舟世界觀","Arknights-Lore",        "Lore d'Arknights",             "Historia de Arknights"],
    ["Update history",       "アップデート履歴",     "업데이트 기록",       "更新历史",      "更新歷史",      "Update-Verlauf",        "Historique des mises à jour",  "Historial de versiones"],
    ["Dev livestreams",      "公式生放送",           "개발 생방송",         "官方直播",      "官方直播",      "Entwickler-Livestreams","Lives des développeurs",       "Directos de los devs"],
    ["Credits & about",      "クレジットと概要",     "크레딧 및 소개",      "鸣谢与关于",    "鳴謝與關於",    "Credits & Info",        "Crédits et à propos",          "Créditos e info"],
    ["Tier list maker",      "ティアリスト作成",     "티어 리스트 메이커",  "强度榜制作",    "強度榜製作",    "Tierlisten-Editor",     "Créateur de tier list",        "Creador de tier list"],
    ["Operator details",     "オペレーター詳細",     "오퍼레이터 정보",     "干员详情",      "幹員詳情",      "Operator-Details",      "Détails de l'opérateur",       "Detalles del operador"],
    ["Signature weapon",     "専用武器",             "전용 무기",           "专武",          "專武",          "Signaturwaffe",         "Arme signature",               "Arma exclusiva"],
    ["Back to teams",        "編成に戻る",           "편성으로 돌아가기",   "返回编队",      "返回編隊",      "Zurück zu Teams",       "Retour aux équipes",           "Volver a equipos"],
    ["Region",               "地域",                 "지역",                "地区",          "地區",          "Region",                "Région",                       "Región"],
    ["Language",             "言語",                 "언어",                "语言",          "語言",          "Sprache",               "Langue",                       "Idioma"]
  ];
  const CODES = LANGS.map(l => l[0]);
  const DICT = new Map();   // UPPER english -> { en, ja, ... }
  ROWS.forEach(r => { const o = {}; CODES.forEach((c, i) => { o[c] = r[i]; }); DICT.set(r[0].toUpperCase(), o); });
  const SRV = /^(ASIA|NA|EU) SERVER TIME$/;
  const LATIN = new Set(["en", "de", "fr", "es"]);

  let lang = "en";
  try { const l = localStorage.getItem("tt-lang"); if (CODES.includes(l)) lang = l; } catch (_) { /* ignore */ }
  const orig = new WeakMap();   // text node -> its English text

  function translate(en) {
    const m = /^(\s*(?:\/\/\s*)?)(.*?)(\s*›?\s*)$/.exec(en), pre = m[1], core = m[2], post = m[3];
    if (!core) return null;
    const up = core.toUpperCase();
    let out = null;
    const srv = SRV.exec(up);
    if (srv) out = srv[1] + " " + DICT.get("SERVER TIME")[lang];
    else if (DICT.has(up)) out = DICT.get(up)[lang] || DICT.get(up).en;
    if (out == null) return null;
    const wasUpper = core === up && /[A-Z]/.test(core);
    if (wasUpper && LATIN.has(lang)) out = out.toUpperCase();
    return pre + out + post;
  }
  function walk(root) {
    if (!root) return;
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: n => (n.nodeValue.length < 60 && n.parentElement && !n.parentElement.closest("script,style,textarea,input,[contenteditable=true],[contenteditable=plaintext-only],[data-no-i18n]"))
        ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT
    });
    const nodes = []; while (tw.nextNode()) nodes.push(tw.currentNode);
    nodes.forEach(n => {
      let en = orig.get(n);
      if (en == null) {
        // first time seen: remember the English if it's a label we know
        if (translate(n.nodeValue) == null && !(lang !== "en" && [...DICT.values()].some(o => o[lang] === n.nodeValue.trim()))) return;
        en = n.nodeValue; orig.set(n, en);
      }
      const want = lang === "en" ? en : (translate(en) || en);
      if (n.nodeValue !== want) n.nodeValue = want;
    });
  }
  let busy = false;
  const obs = new MutationObserver(muts => {
    if (busy || lang === "en") return;
    busy = true;
    try { muts.forEach(m => m.addedNodes.forEach(n => walk(n.nodeType === 3 ? n.parentNode : n))); muts.forEach(m => { if (m.type === "characterData" && !orig.has(m.target)) walk(m.target.parentNode); }); }
    finally { busy = false; }
  });
  function apply() {
    document.documentElement.lang = lang;
    busy = true; try { walk(document.body); } finally { busy = false; }
    obs.disconnect();
    if (lang !== "en") obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  window.TT = Object.assign(window.TT || {}, {
    langs: LANGS,
    getLang: () => lang,
    setLang: l => { if (!CODES.includes(l)) return; lang = l; try { localStorage.setItem("tt-lang", l); } catch (_) { /* ignore */ } apply(); }
  });
  if (lang !== "en") apply(); else document.documentElement.lang = "en";
})();
