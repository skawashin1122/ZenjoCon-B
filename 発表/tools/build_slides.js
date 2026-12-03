// スキマ日南ファーム＆シー 本選発表スライド（7分・デモ込み）を作る
//
// 使い方（pptxgenjs・react-icons・sharp などを入れたフォルダで）:
//   set NODE_PATH=<node_modules のあるフォルダ>
//   set APPLY_THEME=<pptx スキルの scripts/apply_theme.js>   ← 無ければテーマ色の書き込みを省く
//   node build_slides.js
// できるもの: 発表/スキマ日南_本選発表.pptx
const path = require("path");
const pptxgen = require("pptxgenjs");
const React = require("react");
const ReactDOMServer = require("react-dom/server");
const sharp = require("sharp");
const fa = require("react-icons/fa");

const ROOT = path.resolve(__dirname, "..");
const IMG = (f) => path.join(ROOT, "画面", f);
const OUT = process.env.OUT || path.join(ROOT, "スキマ日南_本選発表.pptx");

// ---- 発表の前に直す値 ----
const FARMER = "徳井さん（きんかん農家・40代）"; // ご本人の許可をもらって名前を出している

const THEME = {
  name: "Skima Nichinan",
  headFontFace: "BIZ UDPGothic",
  bodyFontFace: "BIZ UDPGothic",
  colors: {
    dk1: "1A2B33", lt1: "FFFFFF", dk2: "0E3B52", lt2: "EEF4F2",
    accent1: "1F6E43", accent2: "E8811A", accent3: "1B5683", accent4: "B3261E",
    accent5: "5F6F76", accent6: "E3A400", hlink: "1B5683", folHlink: "5F6F76",
  },
};
const HEX = THEME.colors;

const pres = new pptxgen();
pres.layout = "LAYOUT_16x9"; // 10 x 5.625
pres.title = "スキマ日南ファーム＆シー";
pres.author = "Marine Harvest";
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
const C = pres.SchemeColor;
const SHAPE = pres.ShapeType;

async function icon(name, color = "FFFFFF", px = 256) {
  const Comp = fa[name];
  if (!Comp) throw new Error("icon not found: " + name);
  const svg = ReactDOMServer.renderToStaticMarkup(React.createElement(Comp, { color: "#" + color, size: px }));
  const buf = await sharp(Buffer.from(svg)).resize(px, px).png().toBuffer();
  return "image/png;base64," + buf.toString("base64");
}

// ---------- レイアウト ----------
pres.defineSlideMaster({
  title: "TITLE_DARK",
  background: { color: HEX.dk2 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 1.35, w: 6.1, h: 1.4, fontSize: 32, bold: true, color: C.background1, valign: "bottom", align: "left", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.6, y: 2.9, w: 6.1, h: 1.0, fontSize: 18, color: C.background2, valign: "top", align: "left", margin: 0 }, text: "" } },
  ],
});
pres.defineSlideMaster({
  title: "CONTENT",
  background: { color: HEX.lt1 },
  objects: [
    { text: { text: "スキマ日南ファーム＆シー ｜ Marine Harvest", options: { x: 0.5, y: 5.22, w: 6, h: 0.25, fontSize: 9, color: C.accent5 } } },
    { placeholder: { options: { name: "title", type: "title", x: 0.5, y: 0.28, w: 9, h: 0.72, fontSize: 28, bold: true, color: C.text2, valign: "middle", margin: 0 }, text: "" } },
  ],
  slideNumber: { x: 9.0, y: 5.2, w: 0.5, h: 0.28, fontSize: 9, color: C.accent5, align: "right" },
});
pres.defineSlideMaster({
  title: "DARK",
  background: { color: HEX.dk2 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.5, y: 0.28, w: 9, h: 0.72, fontSize: 28, bold: true, color: C.background1, valign: "middle", margin: 0 }, text: "" } },
  ],
  slideNumber: { x: 9.0, y: 5.2, w: 0.5, h: 0.28, fontSize: 9, color: C.background2, align: "right" },
});

// ---------- 部品 ----------
function text(slide, t, o) {
  slide.addText(t, { isTextBox: true, margin: 0, fontSize: 14, color: C.text1, valign: "top", ...o });
}
function bullets(slide, lines, o) {
  text(slide, lines.map((t, i) => ({ text: t, options: { bullet: { indent: 14 }, breakLine: i < lines.length - 1 } })), o);
}
function card(slide, x, y, w, h, fill = C.background2, name = "card") {
  slide.addShape(SHAPE.roundRect, { x, y, w, h, rectRadius: 0.12, fill: { color: fill }, line: { type: "none" }, objectName: name });
}
function circleIcon(slide, data, x, y, d, fill, name = "icon") {
  slide.addShape(SHAPE.ellipse, { x, y, w: d, h: d, fill: { color: fill }, line: { type: "none" }, objectName: name + " circle" });
  const p = d * 0.24;
  slide.addImage({ data, x: x + p, y: y + p, w: d - 2 * p, h: d - 2 * p, altText: "", objectName: name });
}
function phone(slide, file, x, y, h, alt) {
  const ratio = 414 / 897;
  const pad = 0.07;
  const iw = (h - 2 * pad) * ratio;
  slide.addShape(SHAPE.roundRect, { x, y, w: iw + 2 * pad, h, rectRadius: 0.16, fill: { color: HEX.dk1 }, line: { type: "none" }, objectName: "phone frame" });
  slide.addImage({ path: IMG(file), x: x + pad, y: y + pad, w: iw, h: h - 2 * pad, altText: alt, objectName: "screenshot" });
  return iw + 2 * pad;
}
function source(slide, t, dark = false) {
  text(slide, t, { x: 0.5, y: 4.95, w: 9, h: 0.25, fontSize: 10, color: dark ? C.background2 : C.accent5 });
}
function content(section, title) {
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: section });
  s.addText(title, { placeholder: "title" });
  return s;
}
// 線の高さはマイナスにできない（ファイルが壊れる）→ 上向きの線は上下反転で表す
function line(s, x1, y1, x2, y2) {
  s.addShape(SHAPE.line, {
    x: x1, y: Math.min(y1, y2), w: x2 - x1, h: Math.max(Math.abs(y2 - y1), 0.001), flipV: y2 < y1,
    line: { color: HEX.accent5, width: 1.5, endArrowType: "triangle" }, objectName: "connector",
  });
}

(async () => {
  const I = {};
  for (const n of ["FaFish", "FaUsers", "FaSeedling", "FaClock", "FaFileAlt", "FaUserGraduate", "FaChalkboardTeacher",
    "FaCamera", "FaMicrophone", "FaRobot", "FaShieldAlt", "FaLock", "FaUserSecret", "FaCopyright", "FaCheck",
    "FaLightbulb", "FaFilter", "FaSortAmountDown", "FaBell", "FaHandshake", "FaComments", "FaQuoteLeft",
    "FaMobileAlt", "FaBook", "FaTools", "FaUserCheck", "FaDesktop"]) {
    I[n] = await icon(n);
  }
  I.arrowDark = await icon("FaArrowRight", HEX.accent5);
  I.quoteDark = await icon("FaQuoteLeft", HEX.accent2);

  // ===== 1. タイトル（0:00〜0:10） =====
  pres.addSection({ title: "課題" });
  {
    const s = pres.addSlide({ masterName: "TITLE_DARK", sectionTitle: "課題" });
    s.addText("スキマ日南ファーム＆シー", { placeholder: "title" });
    s.addText("写真と声で、農家・漁師と若者を\n“3時間のスキマ”でつなぐ", { placeholder: "body" });
    text(s, "宮崎県立日南振徳高等学校 ｜ Marine Harvest", { x: 0.6, y: 4.05, w: 6.0, h: 0.35, fontSize: 14, color: C.accent6, bold: true });
    text(s, "濱岡 優里、髙田 紗羽、川西 珠羽", { x: 0.6, y: 4.45, w: 6.0, h: 0.3, fontSize: 13, color: C.background1 });
    text(s, "公開中：https://skima-nichinan.duckdns.org", { x: 0.6, y: 4.85, w: 6.0, h: 0.3, fontSize: 12, color: C.background2 });
    phone(s, "01_生産者_はじめ.jpg", 6.9, 0.55, 4.5, "生産者の最初の画面。写真をとる・話して伝えるの2つのボタン");
    s.addNotes("⏱ 0:00〜0:10\nMarine Harvest です。写真と声だけで、日南の農家さん・漁師さんと地元の若者をつなぐアプリを作りました。");
  }

  // ===== 2. 農家さんの声＋農業の統計（0:10〜0:50） =====
  {
    const s = content("課題", "冬の収穫ピーク、人が足りない");
    const quotes = [
      ["「あと2〜3時間でも手伝ってほしい」のは？", "冬場の収穫のピークの時"],
      ["人手が足りないときは？", "従業員の方に残業していただいたりしてます"],
      ["求人を出したことは？", "求人票を一度出したが、手続きが色々大変だと感じました"],
    ];
    quotes.forEach(([q, a], i) => {
      const y = 1.15 + i * 1.08;
      card(s, 0.5, y, 5.6, 0.95);
      s.addImage({ data: I.quoteDark, x: 0.7, y: y + 0.2, w: 0.32, h: 0.32, altText: "", objectName: "quote" });
      text(s, [
        { text: q, options: { fontSize: 11, color: C.accent5, breakLine: true } },
        { text: a, options: { fontSize: 16, bold: true } },
      ], { x: 1.2, y: y + 0.1, w: 4.75, h: 0.78, valign: "middle" });
    });
    text(s, `日南市の${FARMER}への聞き取りより`, { x: 0.5, y: 4.4, w: 5.6, h: 0.3, fontSize: 12, color: C.accent5 });
    const tile = (y, big, label, sub) => {
      card(s, 6.4, y, 3.1, 1.55, C.text2, label);
      text(s, big, { x: 6.6, y: y + 0.12, w: 2.8, h: 0.7, fontSize: 36, bold: true, color: C.background1, valign: "middle" });
      text(s, [
        { text: label, options: { bold: true, breakLine: true } },
        { text: sub, options: { fontSize: 11 } },
      ], { x: 6.6, y: y + 0.85, w: 2.8, h: 0.6, fontSize: 14, color: C.background1 });
    };
    tile(1.15, "−25.5%", "市内の農家（5年）", "1,324戸 → 987戸。約4分の1が減った");
    tile(2.85, "−28.5%", "農業で働く人（5年）", "1,945人 → 1,391人");
    source(s, "出典：日南市ミニ統計 令和4年版・令和8年版（農林業センサス R2→R7、日南市総合政策課）");
    s.addNotes(
      "⏱ 0:10〜0:50\n" +
      "日南市の農家は、この5年で約4分の1減り、農業で働く人も28.5%減りました。\n" +
      `実際に、きんかん農家の徳井さんに聞き取りをしました。「あと2〜3時間でも手伝ってほしい」のは「冬場の収穫のピークの時」。足りないときは「従業員の方に残業してもらっている」そうです。\n` +
      "そして、求人票を一度出したことはあるけれど「手続きが色々大変だった」と話してくれました。"
    );
  }

  // ===== 3. 漁業も同じ（0:50〜1:15） =====
  {
    const s = content("課題", "海でも：仕事は増えたのに、働く人が減った");
    text(s, "日南市の漁業（漁業センサス H30→R5）", { x: 0.5, y: 1.1, w: 9, h: 0.35, fontSize: 16, color: C.accent5 });
    const panel = (x, ic, fill, label, from, to, pct, pctColor) => {
      card(s, x, 1.6, 4.3, 2.55);
      circleIcon(s, ic, x + 0.3, 1.85, 0.7, fill, label);
      text(s, label, { x: x + 1.15, y: 1.95, w: 3, h: 0.5, fontSize: 18, bold: true });
      text(s, [
        { text: from, options: { fontSize: 32, color: C.accent5 } },
        { text: "  →  ", options: { fontSize: 24, color: C.accent5 } },
        { text: to, options: { fontSize: 44, bold: true, color: C.text1 } },
      ], { x: x + 0.3, y: 2.7, w: 3.8, h: 0.8, valign: "middle" });
      text(s, pct, { x: x + 0.3, y: 3.5, w: 3.8, h: 0.5, fontSize: 24, bold: true, color: pctColor });
    };
    panel(0.5, I.FaFish, C.accent3, "漁業経営体（仕事の単位）", "142", "151", "＋6.3%", C.accent1);
    panel(5.2, I.FaUsers, C.accent4, "漁業就業者（働く人）", "538", "442", "−17.8%", C.accent4);
    text(s, [
      { text: "1経営体あたりの働く人  ", options: { fontSize: 16 } },
      { text: "3.79人 → 2.93人", options: { fontSize: 20, bold: true, color: C.accent4 } },
      { text: "　→ 人の手が足りない", options: { fontSize: 16, bold: true, color: C.text2 } },
    ], { x: 0.5, y: 4.35, w: 9, h: 0.45, valign: "middle" });
    source(s, "出典：日南市ミニ統計 令和4年版・令和8年版（日南市総合政策課）");
    s.addNotes(
      "⏱ 0:50〜1:15\n" +
      "海でも同じです。漁業の経営体、つまり仕事の単位は142から151に増えたのに、働く人は538人から442人に減りました。\n" +
      "仕事がないのではなく、人の手が足りないのです。"
    );
  }

  // ===== 4. 気づき→解決の方向（1:15〜1:35） =====
  {
    const s = content("課題", "足りないのは“数時間”、壁は“求人の手続き”");
    const ins = (x, ic, fill, head, body) => {
      card(s, x, 1.2, 4.3, 2.35);
      circleIcon(s, ic, x + 0.3, 1.45, 0.75, fill, head);
      text(s, head, { x: x + 1.25, y: 1.45, w: 2.85, h: 0.75, fontSize: 18, bold: true, valign: "middle" });
      text(s, body, { x: x + 0.3, y: 2.4, w: 3.8, h: 1.05, fontSize: 14 });
    };
    ins(0.5, I.FaClock, C.accent2, "足りないのは\n収穫・水揚げの数時間",
      "きんかん（冬）、極早生ミカン（8〜9月）、カツオの水揚げ（春〜秋）。作業が重なる数時間だけ、手が足りない。");
    ins(5.2, I.FaFileAlt, C.accent3, "求人を出すのが\n大変",
      "求人票づくり・文字入力が壁。既存のスキマバイトアプリは「求人を出せる人」が前提。");
    card(s, 0.5, 3.8, 9, 0.85, C.text2, "answer");
    s.addImage({ data: I.FaLightbulb, x: 0.75, y: 3.98, w: 0.45, h: 0.45, altText: "", objectName: "idea icon" });
    text(s, "写真と声だけで求人 ＋ 高校生が安全に働ける仕組み", { x: 1.4, y: 3.8, w: 7.9, h: 0.85, fontSize: 19, bold: true, color: C.background1, valign: "middle" });
    s.addNotes(
      "⏱ 1:15〜1:35\n" +
      "足りないのは1年中ではなく、収穫や水揚げが重なる数時間。そして壁は、求人を出す手続きです。\n" +
      "そこで、写真と声だけで求人を出せて、高校生が安全に働ける仕組みを作りました。"
    );
  }

  // ===== 5. 作品の流れ（1:35〜1:55） =====
  pres.addSection({ title: "作品" });
  {
    const s = content("作品", "写真と声だけで、求人から参加まで");
    const steps = [
      ["02_生産者_録音中.jpg", "① 生産者が話す", "日南弁でOK", "生産者が録音している画面"],
      ["03_生産者_下書き_聞き直し.jpg", "② AIが下書き", "足りない所だけ聞き直す", "AIの下書き。時給が空欄で聞き直している画面"],
      ["09_教員_承認.jpg", "③ 先生が承認", "保護者同意＋学校許可", "教員の承認画面"],
      ["06_高校生_お知らせ.jpg", "④ 高校生に届く", "LINEにも届く", "高校生に届いたお知らせの画面"],
    ];
    steps.forEach(([f, head, sub, alt], i) => {
      const x = 0.55 + i * 2.3;
      const w = phone(s, f, x + 0.25, 1.1, 3.05, alt);
      text(s, head, { x, y: 4.22, w: 2.1, h: 0.35, fontSize: 15, bold: true, align: "center" });
      text(s, sub, { x, y: 4.57, w: 2.1, h: 0.3, fontSize: 12, color: C.accent5, align: "center" });
      if (i < 3) s.addImage({ data: I.arrowDark, x: x + 0.25 + w + 0.12, y: 2.45, w: 0.3, h: 0.3, altText: "", objectName: "arrow" });
    });
    s.addNotes(
      "⏱ 1:35〜1:55\n" +
      "使う人は3者です。生産者が話すと、AIが求人の下書きを作ります。先生が保護者の同意と学校の許可を確認して承認した高校生にだけ、LINEで案内が届きます。\n" +
      "では、実際に動かします。"
    );
  }

  // ===== 6. デモ（1:55〜4:00） =====
  {
    const s = pres.addSlide({ masterName: "DARK", sectionTitle: "作品" });
    s.addText("デモ：3人の画面を並べて操作します", { placeholder: "title" });
    const items = [
      [I.FaUserCheck, "先生", "生徒Bを承認する（保護者同意＋学校許可）"],
      [I.FaMicrophone, "生産者", "「あしたの朝8時から2人、きんかんの選別と箱詰め」と話す"],
      [I.FaRobot, "生産者", "AIの下書き → 足りない「時給」だけ聞き直し → 公開"],
      [I.FaBell, "生徒B", "LINEに案内が届く → リンクから開いて「参加する」"],
      [I.FaHandshake, "生産者", "「参加が決まりました」と届く"],
    ];
    items.forEach(([ic, who, t], i) => {
      const y = 1.15 + i * 0.66;
      circleIcon(s, ic, 0.6, y, 0.5, C.accent2, "demo step");
      text(s, who, { x: 1.25, y, w: 1.1, h: 0.5, fontSize: 15, bold: true, color: C.accent6, valign: "middle" });
      text(s, t, { x: 2.35, y, w: 7.1, h: 0.5, fontSize: 16, color: C.background1, valign: "middle" });
    });
    text(s, "PCの画面共有で、3人のブラウザとパソコン版LINEを並べます（通信が不安定なら録画に切り替え）",
      { x: 0.6, y: 4.55, w: 8.8, h: 0.3, fontSize: 12, color: C.background2 });
    s.addNotes(
      "⏱ 1:55〜4:00（デモ約2分）\n" +
      "【画面の並べ方（PC1台・画面共有）】\n" +
      "・Chrome の通常ウィンドウ＝生徒B（パソコン版LINEのリンクは、ここで開く）\n" +
      "・Chrome のシークレットウィンドウ＝生産者（マイクを許可しておく）\n" +
      "・Edge＝先生（シークレットどうしはログインを共有するので、先生は別のブラウザ）\n" +
      "・パソコン版LINE＝生徒BのLINE（スキマ日南とつないでおく）\n" +
      "・会議ツールで「コンピューターの音声を共有」をオン（読み上げを聞かせる）\n" +
      "【準備】発表の直前に DEMO_MODE=true で「デモ用に最初の状態へ戻す」（生徒Bは未承認に戻る。LINEのつながりは残る）\n" +
      "【手順】\n" +
      "1. 先生（Edge）：生徒Bの「学校の許可」にチェック →「承認する」\n" +
      "2. 生産者（シークレット）：「話して伝える」→「あしたの朝8時から11時まで、2人。きんかんの選別と箱詰め。箱は5キロくらい。北郷の倉庫」（時給はわざと言わない。重さを言わないとAIが15kg超と見積もり、高校生に届かないことがある）\n" +
      "3. 下書きが出る →「時給を教えてください」→「時給は1100円」→ 読み上げを聞いて「これで公開」\n" +
      "4. パソコン版LINEに案内が届く → リンクを押すと、Chrome の通常ウィンドウで生徒Bとして求人カードが開く →「参加する」\n" +
      "5. 生産者のウィンドウを再読み込み →「参加が決まりました（1/2人）」\n" +
      "※ 1分以上止まったら、すぐ録画に切り替える"
    );
  }

  // ===== 7. AIとプログラムの役割分担（4:00〜4:30） =====
  pres.addSection({ title: "技術" });
  {
    const s = content("技術", "AIは下書き、安全はプログラム");
    const col = (x, ic, fill, head, lines) => {
      card(s, x, 1.15, 3.35, 3.7);
      circleIcon(s, ic, x + 0.25, 1.35, 0.65, fill, head);
      text(s, head, { x: x + 1.05, y: 1.35, w: 2.2, h: 0.65, fontSize: 17, bold: true, valign: "middle" });
      bullets(s, lines, { x: x + 0.25, y: 2.15, w: 2.9, h: 2.6, fontSize: 13, paraSpaceAfter: 6 });
    };
    col(0.5, I.FaRobot, C.accent3, "AI\n（Gemini）", [
      "写真と日南弁の声を、1回で解析",
      "決まった形（JSON）で下書き",
      "持ち物・注意点を提案",
      "話に出ない項目は推測せず空欄 → 聞き直す",
    ]);
    phone(s, "03_生産者_下書き_聞き直し.jpg", 4.12, 1.15, 3.7, "時給が空欄のまま聞き直しているAIの下書き");
    col(6.15, I.FaShieldAlt, C.accent1, "プログラム\n（Python）", [
      "船の上の作業は登録できない",
      "時給は宮崎県の最低賃金以上",
      "5〜22時だけ（労働基準法61条）",
      "15kg以下だけ（年少者労働基準規則7条）",
      "承認済みの生徒に、近さ・経験の順で案内",
    ]);
    s.addNotes(
      "⏱ 4:00〜4:30\n" +
      "工夫した点は役割分担です。AIには「下書き」だけを任せ、言われていない時給は推測させずに空欄にして聞き直します。\n" +
      "法律や安全に関わる判定は、プログラムで毎回同じ結果になるようにしました。重さの上限は法令を調べ直して15kgにしています。"
    );
  }

  // ===== 8. システム構成（4:30〜4:50） =====
  {
    const s = content("技術", "システム構成と、安全の仕組み");
    const box = (x, y, w, h, head, sub, fill = C.background2) => {
      s.addShape(SHAPE.roundRect, { x, y, w, h, rectRadius: 0.1, fill: { color: fill }, line: { type: "none" }, objectName: head });
      text(s, [{ text: head, options: { bold: true, fontSize: 14, breakLine: !!sub } }, ...(sub ? [{ text: sub, options: { fontSize: 11 } }] : [])],
        { x: x + 0.12, y, w: w - 0.24, h, valign: "middle", align: "center" });
    };
    box(0.4, 1.25, 1.7, 0.7, "生産者", "スマホ（Web）");
    box(0.4, 2.3, 1.7, 0.7, "高校生", "スマホ（Web・LINE）");
    box(0.4, 3.35, 1.7, 0.7, "教員", "PC・スマホ");
    s.addShape(SHAPE.roundRect, { x: 2.75, y: 1.1, w: 3.7, h: 3.35, rectRadius: 0.12, fill: { color: "FFF4E5" }, line: { color: HEX.accent2, width: 1.5 }, objectName: "EC2" });
    text(s, [{ text: "AWS EC2", options: { bold: true, breakLine: true } }, { text: "Ubuntu Server 26.04 LTS", options: { fontSize: 11 } }], { x: 2.95, y: 1.18, w: 3.3, h: 0.5, fontSize: 14 });
    box(3.05, 1.8, 3.1, 0.6, "Nginx", "HTTPS（Duck DNS＋Let's Encrypt）", C.background1);
    box(3.05, 2.6, 3.1, 0.75, "FastAPI（Python）", "求人づくり・安全チェック・マッチング", C.background1);
    box(3.05, 3.55, 3.1, 0.6, "PostgreSQL", "求人・承認・計測", C.background1);
    text(s, "systemd：止まっても自動で再起動", { x: 2.95, y: 4.15, w: 3.4, h: 0.28, fontSize: 11, color: C.accent5 });
    line(s, 2.1, 1.6, 3.05, 2.1); line(s, 2.1, 2.65, 3.05, 2.4); line(s, 2.1, 3.7, 3.05, 2.55);
    box(7.0, 1.25, 2.6, 0.85, "Amazon S3", "写真・声を一時保存→すぐ削除\n（1日で自動削除）");
    box(7.0, 2.4, 2.6, 0.85, "Gemini API", "写真＋声 → 下書き（JSON）");
    box(7.0, 3.55, 2.6, 0.85, "LINE Messaging API", "案内・確定の通知\n（リンクは本人専用・7日）");
    line(s, 6.15, 2.85, 7.0, 1.7); line(s, 6.15, 2.95, 7.0, 2.85); line(s, 6.15, 3.05, 7.0, 3.95);
    text(s, [
      { text: "AWSの鍵はどこにも書かない：EC2に付けた LabInstanceProfile の一時的な認証情報で S3 を使う", options: { breakLine: true } },
      { text: "公開後に確認：S3 に残っていた写真・声は 0 個（解析後にすぐ削除されている）", options: {} },
    ], { x: 0.4, y: 4.5, w: 9.2, h: 0.55, fontSize: 12, bold: true, color: C.accent1 });
    s.addNotes(
      "⏱ 4:30〜4:50\n" +
      "授業で学んだ AWS の EC2 で公開しています。写真と声は S3 に一時保存し、解析が終わるとすぐ削除します。確かめたら残りは0個でした。\n" +
      "AWS の鍵はどこにも書かず、LabInstanceProfile の一時的な認証情報を使っています。LINE のリンクには、その生徒だけが7日間使える通行証を付けています。"
    );
  }

  // ===== 9. 試用の結果（4:50〜5:40） =====
  pres.addSection({ title: "検証と振り返り" });
  {
    const s = content("検証と振り返り", "実際に試した結果");
    text(s, "徳井さん＋班員で17回試した（9件を公開）",
      { x: 0.5, y: 1.05, w: 9, h: 0.35, fontSize: 14, color: C.text2, bold: true });
    const stat = (x, big, label, sub, warn = false) => {
      card(s, x, 1.55, 2.1, 1.85);
      text(s, big, { x: x + 0.1, y: 1.68, w: 1.9, h: 0.75, fontSize: 32, bold: true, color: warn ? C.accent4 : C.text2, align: "center", valign: "middle" });
      text(s, label, { x: x + 0.1, y: 2.45, w: 1.9, h: 0.45, fontSize: 13, bold: true, align: "center" });
      text(s, sub, { x: x + 0.1, y: 2.9, w: 1.9, h: 0.45, fontSize: 11, color: C.accent5, align: "center" });
    };
    stat(0.5, "61秒", "求人の作成時間", "中央値・目標60秒\n最短41秒");
    stat(2.8, "75%", "AIの最初の下書き", "9項目の平均・目標80%\n残りは聞き直し0.9回で");
    stat(5.1, "4.3秒", "AIの処理時間", "平均");
    stat(7.4, "6種類", "試した作物", "きんかん・みかん・日向夏\nきゅうり・いちご・さつまいも");
    card(s, 0.5, 3.6, 9, 1.2, C.background2, "voice");
    s.addImage({ data: I.quoteDark, x: 0.75, y: 3.85, w: 0.4, h: 0.4, altText: "", objectName: "quote" });
    text(s, [
      { text: "AIの下書き（日南弁・持ち物の提案）を見て", options: { fontSize: 12, color: C.accent5, breakLine: true } },
      { text: "「すごく良いと思います」", options: { fontSize: 20, bold: true, breakLine: true } },
      { text: FARMER, options: { fontSize: 12, color: C.accent5 } },
    ], { x: 1.35, y: 3.65, w: 7.95, h: 1.1, valign: "middle" });
    source(s, "数値はアプリが自動で記録（2026年11月23日〜12月3日）。作成時間は、最初にボタンを押してから公開まで");
    s.addNotes(
      "⏱ 4:50〜5:40\n" +
      "徳井さんと班員で、きんかん・みかん・日向夏など6種類の作物で17回試しました。\n" +
      "求人の作成は中央値61秒で、目標の60秒にほぼ届きました。AIの最初の下書きで埋まった項目は平均75%で、目標の80%には少し足りませんでしたが、残りは平均1回の聞き直しで埋まりました。\n" +
      "徳井さんは、AIの下書きを見て「すごく良いと思います」と言ってくれました。"
    );
  }

  // ===== 10. 農家さんの声から、次に直すこと（5:40〜6:20） =====
  {
    const s = content("検証と振り返り", "農家さんの声から、次に直すこと");
    const rows = [
      [I.FaMobileAlt, C.accent4, "「携帯を使い慣れていない世代には難しいかも」", "家族やJAの人が代わりに入力できる・電話で頼める仕組み"],
      [I.FaBook, C.accent2, "「仕事を覚えるまでが大変」", "写真で作業の手順を案内する「現場の作業ガイド」"],
      [I.FaRobot, C.accent3, "最初の下書きは75%（目標80%）", "AIへの指示を改善。足りない所は聞き直しで補う"],
    ];
    rows.forEach(([ic, fill, voice, next], i) => {
      const y = 1.15 + i * 1.2;
      card(s, 0.5, y, 6.0, 1.05);
      circleIcon(s, ic, 0.68, y + 0.22, 0.6, fill, voice);
      text(s, [
        { text: voice, options: { bold: true, fontSize: 15, breakLine: true } },
        { text: "→ " + next, options: { fontSize: 13, bold: true, color: C.accent1 } },
      ], { x: 1.45, y: y + 0.08, w: 4.9, h: 0.9, valign: "middle" });
    });
    card(s, 6.75, 1.15, 2.75, 3.45, C.text2, "fixed");
    text(s, [
      { text: "公開してから直した3つ", options: { bold: true, fontSize: 15, breakLine: true } },
      { text: " ", options: { fontSize: 6, breakLine: true } },
      { text: "録音のエラー", options: { bullet: { indent: 12 }, breakLine: true } },
      { text: "LINEのリンクの文字化け", options: { bullet: { indent: 12 }, breakLine: true } },
      { text: "スマホのログイン", options: { bullet: { indent: 12 }, breakLine: true } },
      { text: " ", options: { fontSize: 6, breakLine: true } },
      { text: "直すたびにテストを追加\n（今は53件）", options: { bold: true } },
    ], { x: 6.95, y: 1.3, w: 2.4, h: 3.2, fontSize: 13, color: C.background1, paraSpaceAfter: 4 });
    text(s, "→ 1・2は「これから」の構想として、市・JA・漁協と実証実験で確かめたい", { x: 0.5, y: 4.75, w: 9, h: 0.3, fontSize: 12, color: C.accent5 });
    s.addNotes(
      "⏱ 5:40〜6:20\n" +
      "うれしい声だけでなく、課題も教えてもらいました。「携帯を使い慣れていない世代には難しいかも」という声には、家族やJAの人が代わりに入力できる仕組みを考えています。\n" +
      "「仕事を覚えるまでが大変」という声には、写真で手順を案内する作業ガイドを作りたいです。\n" +
      "また、実際にスマホで公開してから見つかった問題を3つ直し、直すたびに自動テストを増やしました。"
    );
  }

  // ===== 11. まとめ（6:20〜7:00） =====
  {
    const s = pres.addSlide({ masterName: "DARK", sectionTitle: "検証と振り返り" });
    s.addText("日南の“3時間のスキマ”を、地域の力で埋める", { placeholder: "title" });
    card(s, 0.5, 1.15, 9, 1.55, "123F57", "farmer quote");
    s.addImage({ data: await icon("FaQuoteLeft", HEX.accent6), x: 0.75, y: 1.35, w: 0.4, h: 0.4, altText: "", objectName: "quote" });
    text(s, [
      { text: "昔とやり方が変わっていて色んな発見もあり、やりがいもすごく感じるので、それが少しでも伝わるといいな", options: { fontSize: 17, bold: true, breakLine: true } },
      { text: `— ${FARMER}／地元の高校生が関わることについて`, options: { fontSize: 12, color: C.accent6 } },
    ], { x: 1.35, y: 1.25, w: 7.95, h: 1.35, color: C.background1, valign: "middle" });
    text(s, "AIには下書きを任せ、安全はプログラムで守る。写真と声だけで、高校生が安全に地元の産業に関われる道をつくりました。",
      { x: 0.5, y: 2.9, w: 9, h: 0.75, fontSize: 15, color: C.background1 });
    const next = [
      [I.FaHandshake, "市・JA・漁協と、冬の収穫期に実証実験"],
      [I.FaBook, "現場の作業ガイド・代わりに入力する仕組み"],
    ];
    next.forEach(([ic, t], i) => {
      const x = 0.5 + i * 4.6;
      circleIcon(s, ic, x, 3.75, 0.5, C.accent2, "next");
      text(s, t, { x: x + 0.65, y: 3.75, w: 3.85, h: 0.5, fontSize: 14, color: C.background1, valign: "middle" });
    });
    text(s, "公開中：https://skima-nichinan.duckdns.org", { x: 0.5, y: 4.45, w: 9, h: 0.3, fontSize: 13, bold: true, color: C.accent6 });
    source(s, "アイコン：Font Awesome Free（CC BY 4.0）／統計：日南市ミニ統計（日南市総合政策課）／使用したOSSは THIRD_PARTY_LICENSES.md", true);
    s.addNotes(
      "⏱ 6:20〜7:00\n" +
      "徳井さんは、高校生が関わることについて「昔とやり方が変わっていて、色んな発見もあり、やりがいもすごく感じる。それが少しでも伝わるといい」と話してくれました。\n" +
      "AIには下書きを任せ、安全はプログラムで守る。この仕組みで、日南の“3時間のスキマ”を地域の力で埋めていきます。ありがとうございました。"
    );
  }

  // ===== 付録（質疑用） =====
  pres.addSection({ title: "付録（質疑用）" });
  // A1. マッチング
  {
    const s = content("付録（質疑用）", "付録：安全マッチング（絞り込み → スコア → 先着）");
    const flow = [
      [I.FaFilter, "絞り込み", "承認・5〜22時・15kg以下・空き時間"],
      [I.FaSortAmountDown, "スコア順", "近さ・経験・初心者"],
      [I.FaBell, "案内", "募集人数×2人に通知"],
      [I.FaCheck, "先着で確定", "定員で締切・キャンセルは次の人へ"],
    ];
    flow.forEach(([ic, head, sub], i) => {
      const x = 0.5 + i * 2.33;
      card(s, x, 1.15, 2.05, 1.55);
      circleIcon(s, ic, x + 0.15, 1.3, 0.55, C.text2, head);
      text(s, head, { x: x + 0.8, y: 1.3, w: 1.2, h: 0.55, fontSize: 15, bold: true, valign: "middle" });
      text(s, sub, { x: x + 0.15, y: 1.95, w: 1.8, h: 0.7, fontSize: 12 });
      if (i < 3) s.addImage({ data: I.arrowDark, x: x + 2.07, y: 1.78, w: 0.24, h: 0.24, altText: "", objectName: "arrow" });
    });
    const H = { bold: true, color: HEX.lt1, fill: { color: HEX.dk2 }, align: "center" };
    const row = (cells, hl) => cells.map((c, i) => ({ text: c, options: { align: i === 0 ? "left" : "center", ...(hl ? { bold: true } : {}) } }));
    s.addTable([
      [{ text: "生徒", options: H }, { text: "承認", options: H }, { text: "近さ", options: H }, { text: "経験", options: H }, { text: "初心者", options: H }, { text: "スコア", options: H }],
      row(["生徒A（同じ地区・経験あり）", "✓", "3", "1", "0", "4 → 1位"], true),
      row(["生徒D（となりの地区・初めて）", "✓", "2", "0", "1", "3 → 2位"]),
      row(["生徒B・C", "―", "", "", "", "対象外"]),
    ], { x: 0.5, y: 2.95, w: 5.95, colW: [2.65, 0.55, 0.55, 0.55, 0.7, 0.95], fontSize: 12, color: HEX.dk1, border: { type: "solid", pt: 0.5, color: "C9D1CC" }, rowH: 0.36, valign: "middle", fontFace: "BIZ UDPGothic" });
    card(s, 6.65, 2.95, 2.85, 1.6, C.background2, "concurrency");
    text(s, [
      { text: "2人が同時に押しても\n定員を超えない", options: { bold: true, fontSize: 15, breakLine: true } },
      { text: "「確定人数が定員未満のときだけ＋1」を、データベースの1つの命令で行う", options: { fontSize: 12 } },
    ], { x: 6.85, y: 3.1, w: 2.5, h: 1.4 });
    s.addNotes("質疑用。スコア＝近さ（同じ地区3・となり2・それ以外1）＋経験あり1＋初心者歓迎の求人で経験0回なら1。");
  }
  // A2. 配慮
  {
    const s = content("付録（質疑用）", "付録：安心して使えるための配慮");
    const q = (x, y, ic, fill, head, lines) => {
      card(s, x, y, 4.4, 1.75);
      circleIcon(s, ic, x + 0.2, y + 0.2, 0.55, fill, head);
      text(s, head, { x: x + 0.9, y: y + 0.2, w: 3.3, h: 0.55, fontSize: 16, bold: true, valign: "middle" });
      bullets(s, lines, { x: x + 0.25, y: y + 0.85, w: 4.0, h: 0.85, fontSize: 12, paraSpaceAfter: 2 });
    };
    q(0.5, 1.15, I.FaUserSecret, C.accent3, "プライバシー", ["写真・声は解析後すぐ削除（確認したら0個）", "生徒の情報は本人・教員・確定した生産者だけ"]);
    q(5.1, 1.15, I.FaLock, C.text2, "セキュリティ", ["HTTPS・鍵なしのS3・APIキーはGitに入れない", "LINEのリンクは本人・その求人だけの通行証（7日）"]);
    q(0.5, 3.1, I.FaRobot, C.accent2, "AIの倫理", ["画面に「AIによる下書き」と表示し、人が確認", "法令に関わる判定はAIに任せない"]);
    q(5.1, 3.1, I.FaCopyright, C.accent1, "著作権・ライセンス", ["使ったオープンソースのライセンス一覧を公開", "統計は出典を明記。画像素材は使っていない"]);
    s.addNotes("質疑用。");
  }
  // A3. 公開後に直したこと
  {
    const s = content("付録（質疑用）", "付録：公開してから見つけて、直したこと");
    const rows = [
      [I.FaMicrophone, C.accent4, "録音すると「うまく聞き取れません」", "原因：設定したAIのモデル名が存在しなかった（ログで特定）", "使えることを確かめてから設定する"],
      [I.FaBell, C.accent2, "LINEのリンクが携帯で文字化け", "原因：LINEの中のブラウザはログインしていない", "本人専用の通行証＋日本語のエラー画面"],
      [I.FaLock, C.accent3, "先生がスマホでログインできない", "原因：1文字目が自動で大文字になった", "パスコード欄の自動修正をオフに"],
    ];
    rows.forEach(([ic, fill, sym, cause, fix], i) => {
      const y = 1.15 + i * 1.25;
      card(s, 0.5, y, 5.95, 1.1);
      circleIcon(s, ic, 0.68, y + 0.25, 0.6, fill, sym);
      text(s, [
        { text: sym, options: { bold: true, fontSize: 15, breakLine: true } },
        { text: cause, options: { fontSize: 12, color: C.accent5, breakLine: true } },
        { text: "→ " + fix, options: { fontSize: 13, bold: true, color: C.accent1 } },
      ], { x: 1.45, y: y + 0.1, w: 4.85, h: 0.9, valign: "middle" });
    });
    card(s, 6.7, 1.15, 2.8, 3.6, C.background2, "line card");
    s.addImage({ path: IMG("10_LINE_案内.png"), x: 6.85, y: 1.35, w: 2.5, h: 2.5 * 331 / 460,
      altText: "LINEに届いた「スキマ日南とつながりました」と求人の案内のメッセージ", objectName: "LINE screenshot" });
    text(s, "実際にLINEに届いた案内。リンクから、ログインなしで求人カードが開く", { x: 6.85, y: 3.3, w: 2.5, h: 0.75, fontSize: 12 });
    text(s, "直すたびに自動テストを追加\n（今は53件）", { x: 6.85, y: 4.1, w: 2.5, h: 0.5, fontSize: 12, bold: true, color: C.accent1 });
    s.addNotes("質疑用。");
  }
  // A4. 問いの変化
  {
    const s = content("付録（質疑用）", "付録：問いはこう変わった");
    const qs = [
      ["最初の問い", "若者を農業・漁業に\n就職させるには？", C.background2, C.text1],
      ["統計と聞き取りから", "学生が安全に関われる\n“最小単位の仕事”は？", C.accent1, C.background1],
      ["新しい問い", "体験した学生は、地元に\n戻るきっかけを持てる？", C.text2, C.background1],
    ];
    qs.forEach(([lab, q, fill, fc], i) => {
      const x = 0.5 + i * 3.1;
      card(s, x, 1.15, 2.8, 1.45, fill, lab);
      text(s, lab, { x: x + 0.2, y: 1.25, w: 2.4, h: 0.3, fontSize: 12, bold: true, color: fc });
      text(s, q, { x: x + 0.2, y: 1.6, w: 2.4, h: 0.9, fontSize: 15, bold: true, color: fc });
      if (i < 2) s.addImage({ data: I.arrowDark, x: x + 2.83, y: 1.75, w: 0.24, h: 0.24, altText: "", objectName: "arrow" });
    });
    text(s, "試行錯誤したこと", { x: 0.5, y: 2.85, w: 9, h: 0.35, fontSize: 16, bold: true, color: C.text2 });
    bullets(s, [
      "重さの上限：20kg → 法令を調べ直して 15kg に",
      "機能が多すぎて完成しない → 5つの機能に絞り、残りは構想に",
      "使う予定のAIモデルが使えなかった → 使えるモデルを比べ、約2秒で正確なものに",
      "農家さんの「携帯に慣れていない世代には難しいかも」→ 代わりに入力する仕組みを構想に",
    ], { x: 0.5, y: 3.25, w: 9, h: 1.6, fontSize: 14, paraSpaceAfter: 6 });
    s.addNotes("質疑用。");
  }

  await pres.writeFile({ fileName: OUT });
  if (process.env.APPLY_THEME) {
    const { applyTheme } = require(process.env.APPLY_THEME);
    await applyTheme(OUT, THEME);
  }
  console.log("wrote", OUT);
})().catch((e) => { console.error(e); process.exit(1); });
