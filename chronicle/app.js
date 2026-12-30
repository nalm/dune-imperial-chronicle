const eras = [
  "기계와의 전쟁",
  "제국의 탄생",
  "대가문의 시대",
  "폴의 시대",
  "신황제의 시대",
  "대이동과 귀환",
  "신전 이후",
];
const modes = ["연표", "인과관계", "세력별 연표", "가계도·세력도", "판본 비교"];
const starts = [0, 14, 26, 46, 92, 108, 136],
  canon = [23, 28, 30, 31, 32, 33];
const $ = (s) => document.querySelector(s),
  join = (a) => a.join("");
const btn = (label, action, cls = "") =>
  `<button class="${cls}" onclick="${action}">${label}</button>`;
const ref = (url, name) =>
  `<a href="${url}" target="_blank" rel="noopener">${name} ↗</a>`;
let cap = Number(localStorage.progress) || 7,
  id,
  mode,
  zoom,
  e,
  list,
  all,
  era;
const allowed = (b) => cap === 7 || canon.slice(0, cap).includes(b);
const node = (n, s, cl = "", m = mode) =>
  all.some((v) => v.i === n)
    ? btn(
        s || records[n].title,
        "go(" + n + "," + m + ")",
        cl + (n === id ? " on" : ""),
      )
    : "";
function go(i, m = 0, z = zoom || 5) {
  $("#modal").close();
  const val = [i, m, z].join(".");
  if (location.hash === "#" + val) render();
  else location.hash = val;
}
function render() {
  let [i, m, z] = location.hash.slice(1).split(".").map(Number);
  all = records.filter((r) => allowed(r.b));
  id = location.hash && all.some((a) => a.i === i) ? i : -1;
  mode = id >= 0 && modes[m] ? m : 0;
  zoom = [3, 5, 7].includes(z) ? z : 5;
  e = records[id];
  era = e?.era;
  list = all.filter((a) => a.era === era);
  $("#tabs").innerHTML = join(
    modes.map((s, k) =>
      btn(s, "go(" + (e ? id : 48) + "," + k + ")", mode === k ? "on" : ""),
    ),
  );
  $("#limit").textContent =
    cap === 7 ? "◉　전체 공개 ﹀" : "원작 " + cap + "권까지 ﹀";
  let title = e ? eras[era] : "듄의 역사";
  const sub = !e
    ? "원작과 확장 소설, 영화와 드라마"
    : mode === 4
      ? "작품별 시간과 서술"
      : books[e.b][0];
  $("#root").innerHTML =
    `<div class="hero"><small>${e ? "시대　0" + (era + 1) + "　/　07" : "전체 연표"}</small><div class="row" style="justify-content:start"><h1>${title}</h1><span>${sub}</span></div></div><div class="eras">${join(eras.map((s, j) => (all.some((a) => a.era === j) ? btn("<span></span>" + s, "go(" + starts[j] + "," + mode + ")", era === j ? "on" : "") : "<button disabled>진도 제한</button>")))}</div><div class="split">${(e ? [timeline, causes, factions, family, compare][mode]() : overview()).map((v, i) => (i ? "<aside>" + v + "</aside>" : "<section>" + v + "</section>")).join("")}</div>`;
  $(".eras .on")?.scrollIntoView({ block: "nearest", inline: "center" });
  if (innerWidth < 801) scrollTo(0, 0);
  const tr = $(".track");
  if (tr) {
    let x;
    tr.onpointerdown = (ev) => (x = ev.clientX);
    tr.onpointerup = (ev) => {
      if (Math.abs(ev.clientX - x) > 50) move(ev.clientX < x ? 1 : -1);
    };
    tr.onwheel = (ev) => {
      if (tr.contains(document.activeElement)) {
        ev.preventDefault();
        scale(ev.deltaY > 0 ? 2 : -2);
      }
    };
  }
}
function overview() {
  const full = cap === 7;
  return [
    `<h3>제국력으로 보는 듄의 역사</h3><small>${full ? "우주 조합의 독점 체제부터 대이동 이후까지　 /　 시간에 비례한 눈금" : "원작 " + cap + "권까지 공개 · 나머지 시대는 진도 설정에서 열 수 있습니다"}</small>
 ${
   full
     ? `<div class="overview dots"><div class="axis">${[
         [0, 25, "제국력의 기점"],
         [67, 48, "폴의 시대"],
         [90, 92, "신황제 시대"],
         [100, 108, "대이동 이후"],
       ]
         .map(
           ([x, n, s]) =>
             `<button class="point ${x === 67 ? "on" : x === 100 ? "last" : ""}" style="left:${x}%" onclick="go(${n})"><span class="pin"></span><b>${s}</b></button>`,
         )
         .join(
           "",
         )}<small style="left:32%">약 10,200년</small><small style="left:78%">약 3,500년</small><small style="left:96%">약 1,500년</small></div><div class="lens"></div></div>`
     : '<div class="grid">' +
       all
         .filter((a) => canon.includes(a.b) && records[a.i - 1].b !== a.b)
         .map((a) => node(a.i, books[a.b][3], "card"))
         .join("") +
       "</div>"
 }
 <div class="expand"><div class="row gold">폴의 시대 · 확대 ${node(48, "사건 보기 →")}</div><div class="mini">${node(74, "『듄』 결말")}${cap >= 2 ? "<i>약 12년</i>" + node(77, "『듄의 메시아』") : ""}${cap >= 3 ? "<i>약 9년</i>" + node(85, "『듄의 아이들』") : ""}</div></div>`,
    '<small class="gold">탐색 시작</small><h2>같은 역사, 다른 시선</h2><p>시대를 선택하면 그 안의 사건과 가문, 각 작품에서 달라진 내용을 볼 수 있다.</p>' +
      [
        [1, "무엇이 이 사건을 일으켰을까?"],
        [3, "그때 아라키스는 누가 다스렸을까?"],
        [4, "소설과 영화의 시간은 어떻게 다를까?"],
      ]
        .map(([m, q]) => node(48, "<small>" + modes[m] + "</small>" + q, "", m))
        .join("") +
      node(48, "폴의 시대에서 시작하기", "primary") +
      btn("전체 작품과 출처 보기", "library()"),
  ];
}
const source = () =>
  ref(books[e.b][4], books[e.b][2] + " · " + books[e.b][0]) +
  "<small>작품 단위 요약 · 세부 장면과 연대는 검토 중</small>" +
  ([46, 48, 49, 55, 56, 57].includes(id)
    ? ref("https://goldenbough.minumsa.com/book/2943/", "황금가지 1권 줄거리")
    : [52, 53].includes(id)
      ? ref(
          "https://reactormag.com/rereading-frank-herberts-dune-dune-part-six/",
          "Reactor 장면 해설",
        )
      : "");
const links = () => all.filter((r) => r.from === id);
const prev = () => all.find((r) => r.i === e.from);
const related = () =>
  (prev()
    ? node(e.from, "<small>직접 계기</small>" + prev().title, "", 1)
    : "") +
  links()
    .map((a) => node(a.i, "<small>영향</small>" + a.title, "", 1))
    .join("");
const details = () =>
  '<small class="gold">선택한 사건　 /　 ' +
  (id + 1) +
  "</small><h2>" +
  e.title +
  "</h2><p>" +
  e.body +
  "</p>" +
  related() +
  source() +
  node(id, "인과관계 펼치기", "primary", 1) +
  node(id, "이 시점의 가계도와 세력 보기", "", 3);
function move(d) {
  let a = all[all.indexOf(e) + d];
  if (a) go(a.i, mode);
}
function scale(d) {
  go(id, mode, Math.max(3, Math.min(7, zoom + d)));
}
const controls = () =>
  '<div class="controls">' +
  btn("←", "move(-1)") +
  btn("전체", "go(-1)") +
  btn("→", "move(1)") +
  "</div>";
const heading = (s) =>
  '<div class="row"><h3>' +
  s +
  "</h3>" +
  controls() +
  "</div><small>" +
  books[e.b][2] +
  "　 /　 " +
  e.title +
  "</small>";
function timeline() {
  let n = Math.min(zoom, list.length),
    st = Math.max(
      0,
      Math.min(list.length - n, list.indexOf(e) - Math.floor(n / 2)),
    ),
    chunk = list.slice(st, st + n);
  let pi = chunk.indexOf(prev()),
    x = ((pi + 0.5) * 100) / n,
    y = ((chunk.indexOf(e) + 0.5) * 100) / n;
  return [
    heading(id >= 46 && id <= 55 ? "칼라단에서 아라키스로" : eras[era]) +
      '<div class="track dots" tabindex="0">' +
      (pi >= 0
        ? `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M${x} 47 C${x} -6 ${y} -6 ${y} 44" fill="none" stroke="#efb472" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg>`
        : "") +
      chunk
        .map((a) =>
          node(
            a.i,
            '<span class="pin"></span><b><small>' +
              books[a.b][2] +
              "</small>" +
              a.title +
              "</b>",
          ),
        )
        .join("") +
      '</div><div class="row"><small>사건 순서　 ·　 ' +
      (st + 1) +
      "–" +
      (st + n) +
      " / " +
      list.length +
      '</small><div class="controls">' +
      btn("−", "scale(2)") +
      btn("＋", "scale(-2)") +
      btn("목록", "library(" + e.b + ")") +
      '</div></div><div class="divider"><h3>이 시대의 작품</h3>' +
      shelf() +
      "</div>",
    details(),
  ];
}
function shelf() {
  return (
    '<div class="grid">' +
    books
      .map((b, i) =>
        b &&
        allowed(i) &&
        [6, 10, 22, 30, 31, 34, 37].findIndex((t) => i <= t) === era
          ? btn(
              "<small>" + b[2] + " · " + b[1] + "</small>" + b[0],
              "library(" + i + ")",
              "card" + (e.b === i ? " on" : ""),
            )
          : "",
      )
      .join("") +
    "</div>"
  );
}
function causes() {
  let next = links();
  return [
    heading("사건의 원인과 결과") +
      '<div class="flow dots">' +
      (prev() ? node(e.from, null, "card") + "<em>계기</em>" : "") +
      node(id, null, "card") +
      (next.length
        ? "<em>영향</em><div>" +
          next.map((a) => node(a.i, null, "card")).join("") +
          "</div>"
        : "") +
      "</div><h3>연결의 근거</h3><p>" +
      (prev() ? prev().body + " " : "") +
      e.body +
      '</p><small>화살표는 작품을 바탕으로 정리한 인과 해석입니다. 직접적인 연결을 확인하기 어려운 사건은 순서만 표시합니다.</small><div class="grid">' +
      list
        .filter((a) => a.from !== null && a.i !== id)
        .map((a) => node(a.i, null, "card"))
        .join("") +
      "</div>",
    details()
      .replace("인과관계 펼치기", "사건 연표 보기")
      .replace("go(" + id + ",1)", "go(" + id + ",0)"),
  ];
}
const groups = [
  "아트레이데스|레토|폴|제시카|던컨|가니마|알리아|시오나|무앗딥",
  "하코넨|남작|페이드|발야",
  "코리노|황제|샤담|이룰란",
  "프레멘|챠니|카인즈|스틸가",
  "베네 게세리트|대모|자매단|오드레이드",
  "우주 조합|항법|벤포트|도약",
  "기계|옴니우스|에라스무스",
  "틀레이락스|골라|스키테일",
  "명예의 어머니|무르벨라",
];
function factions() {
  let rows = groups
    .map((g) => {
      let a = list.filter((r) => new RegExp(g).test(r.title + r.body));
      return a.length
        ? '<div class="lane"><strong>' +
            g.split("|")[0] +
            '</strong><div class="grid" style="flex:1;grid-template-columns:repeat(auto-fit,minmax(112px,1fr))">' +
            a.map((r) => node(r.i, r.i + 1 + " · " + r.title)).join("") +
            "</div></div>"
        : "";
    })
    .join("");
  return [
    heading("세력별 연표") +
      '<p class="muted">시대 안에서 관련 인물과 세력이 언급된 순서 · 숫자는 공통 사건 번호입니다.</p>' +
      rows,
    details(),
  ];
}

function family() {
  const families = [
    [
      0,
      "아가멤논",
      "보리안",
      "아버지 → 아들",
      "기계와 인간의 대립",
      "아가멤논의 아들 보리안이 인간의 편에 선다.",
      [5, 7, 13],
    ],
    [
      14,
      "보리안 아트레이데스",
      "하코넨 가문",
      "코린 전투 이후",
      "가문 간 반목",
      "전투에서 비롯된 원한이 다음 세대로 이어진다.",
      [14, 15, 21],
    ],
    [
      26,
      "파울루스 공작",
      "헬레나",
      "부모",
      "레토 공작",
      "칼라단의 작위가 아버지에게서 아들에게 이어진다.",
      [26, 29, 30],
    ],
    [
      40,
      "레토 공작",
      "제시카",
      "부모",
      "폴 아트레이데스",
      "폴의 부모와 아라키스의 통치권은 서로 다른 관계다.",
      [46, 48, 57, 74],
    ],
    [
      81,
      "폴 아트레이데스",
      "챠니",
      "부모",
      "레토 2세 · 가니마",
      "쌍둥이의 고모는 알리아다.",
      [81, 84, 90],
    ],
    [
      92,
      "모네오",
      "시오나",
      "아버지 → 딸",
      "아트레이데스 혈통",
      "모네오는 신황제의 시종장이고 딸 시오나는 저항 세력에 선다.",
      [92, 99, 106],
    ],
    [
      108,
      "마일스 테그",
      "다르위 오드레이드",
      "아버지 → 딸",
      "베네 게세리트",
      "테그는 군사 지휘관으로, 오드레이드는 대모로 자매단에 관여한다.",
      [116, 125, 134],
    ],
    [
      136,
      "시이나",
      "던컨 아이다호",
      "공동 항해",
      "이타카의 탈출자들",
      "무르벨라의 새 자매단과 다른 길을 택한 집단이다.",
      [136, 140, 147],
    ],
  ]
    .reverse()
    .find((a) => a[0] <= id);
  const [, a, b, k, c, d, points] = families;
  let power =
    id < 46
      ? ""
      : id < 48
        ? "하코넨 가문"
        : id < 55
          ? "아트레이데스 가문"
          : id < 74
            ? "하코넨 가문"
            : id < 84
              ? "폴의 제국"
              : id < 90
                ? "알리아의 섭정"
                : id < 106
                  ? "레토 2세"
                  : id < 114
                    ? "대이동과 사막의 귀환"
                    : id < 123
                      ? "라키스의 사제단"
                      : "라키스 파괴 이후";
  return [
    heading("가계와 세력의 변화") +
      `<div class="dots divider"><div class="grid"><div class="card">${a}</div><div class="card">${b}</div></div><div class="branch"></div><div class="card on" style="margin:20px auto;width:60%"><small>${k}</small>${c}</div><p style="text-align:center">${d}</p></div><div class="divider">시점 이동<div class="grid">${points.map((i) => node(i, null, "card")).join("")}</div><input aria-label="시점 이동" type="range" min="0" max="${all.length - 1}" value="${all.indexOf(e)}" onchange="go(all[this.value].i,3)"></div>`,
    '<small class="gold">현재 시점</small><h2>' +
      e.title +
      "</h2><p>" +
      e.body +
      "</p>" +
      (power
        ? "<small>아라키스 · 통치와 변천</small><h3>" + power + "</h3>"
        : "") +
      source() +
      node(id, "선택한 사건 보기", "primary", 0) +
      node(id, "세력별 연표 보기", "", 2),
  ];
}
const films = [
  [
    "듄 · 1984",
    46,
    "데이비드 린치는 원작 1권을 영화 한 편으로 담았다. 빌뇌브의 두 영화와 이야기의 경계가 다르다.",
    "https://sf-encyclopedia.com/entry/dune",
  ],
  [
    "듄 · 2000",
    46,
    "TV 미니시리즈는 원작 1권을 세 부분으로 나누어 전개한다.",
    "https://www.syfy.com/syfy-wire/remembering-syfys-children-of-dune-miniseries",
  ],
  [
    "듄의 아이들 · 2003",
    77,
    "제목은 3권과 같지만 2권 『듄의 메시아』부터 3권까지 다룬다.",
    "https://www.syfy.com/syfy-wire/remembering-syfys-children-of-dune-miniseries",
  ],
  [
    "듄 · 2021",
    48,
    "폴과 제시카의 사막 여정까지 다룬다. 원작 후반은 두 번째 영화로 이어진다.",
    "https://www.legendary.com/film/dune/",
  ],
  [
    "듄 파트 2 · 2024",
    63,
    "소설 중간의 약 2년 도약을 영화가 압축해 인물의 등장 방식이 달라졌다.",
    "https://www.inverse.com/entertainment/dune-2-changes-timeline-time-jump-alia-jon-spahits-interview",
  ],
  [
    "듄 파트 3",
    77,
    "감독은 전편과의 간격을 17년으로 설명했다. 소설 두 권 사이의 간격보다 약 5년 길다.",
    "https://variety.com/2026/film/news/dune-3-trailer-timothee-chalamet-zendaya-robert-pattinson-1236690715/",
  ],
  [
    "듄 프로퍼시",
    16,
    "Sisterhood of Dune에서 영감을 받은 작품이다. 폴의 시대보다 약 1만 년 앞선 시기를 다룬다.",
    "https://press.wbd.com/us/media-release/hbo-original-drama-series-dune-prophecy-debuts-november-17",
  ],
];
function compare() {
  if (cap !== 7)
    return [
      heading("판본 비교") +
        "<p>영상판과 확장작의 내용은 전체 공개에서 비교할 수 있습니다.</p>" +
        btn("공개 범위 변경", "settings()", "box"),
      details(),
    ];
  const notes = [
    [
      "기계와의 전쟁",
      "원작 용어집은 성전의 종료와 코린 전투를 다른 시점에 둔다. 확장작은 코린 전투를 기계와의 마지막 결전으로 묘사한다.",
      6,
    ],
    [
      "자매단의 기원",
      "원작에 등장하는 자매단의 과거를 확장 소설이 구체화한다. 드라마 프로퍼시는 이 작품에서 영감을 얻었다.",
      7,
    ],
    [
      "이주하기 전의 두 여성",
      "Princess of Dune은 원작이 시작되기 2년 전의 이룰란과 챠니를 따라간다.",
      19,
    ],
    ["황위 교체 이후", "원작 두 권 사이의 공백을 Paul of Dune이 다룬다.", 27],
    [
      "기억으로 남은 통치",
      "신황제 시대는 소설 4권이 기준이다. 수록 영상 중 본편에 직접 대응하는 작품은 없다.",
      31,
    ],
    [
      "신전의 마지막 여정",
      "6권의 사건과 같은 시기를 단편 Sea Child에서도 다룬다.",
      34,
    ],
    [
      "원작 이후의 결말",
      "원작은 6권에서 끝난다. 두 작가가 쓴 후속편이 탈출자들의 이야기를 이어간다.",
      35,
    ],
  ][era];
  return [
    heading("이 시대의 다른 기록") +
      '<div class="divider"><h3>' +
      notes[0] +
      "</h3><p>" +
      notes[1] +
      "</p>" +
      btn(
        "관련 작품 · " + books[notes[2]][0] + " →",
        "library(" + notes[2] + ")",
        "box",
      ) +
      '</div><h3 class="divider">다음 이야기까지 흐른 시간</h3>' +
      '<div class="divider dots"><small>각 작품의 결말에서 출발 · 같은 축척</small>' +
      [
        ["소설　약 12년", "『듄』 결말", "『듄의 메시아』", 12, "gold"],
        ["영화　17년", "〈파트 2〉 결말", "〈파트 3〉", 17, ""],
      ]
        .map(
          ([s, a, b, n, c]) =>
            `<div style="margin:40px 0;color:${c ? "var(--g)" : "var(--c)"}"><strong>${s}</strong><div style="width:${(n / 17) * 100}%"><div class="bar"></div><div class="row">${a}<span>${b}</span></div></div></div>`,
        )
        .join("") +
      '</div><h3>영상판 7편 · 작품별 차이</h3><div class="grid">' +
      films.map(([s], i) => btn(s, "movie(" + i + ")", "card")).join("") +
      "</div>",
    '<small class="gold">각색에 따른 차이</small><h2>영화에서 약 5년 더</h2><p>' +
      films[5][2] +
      "</p>" +
      ref(
        "https://libguides.umflint.edu/blogs/system/I-read-Dune",
        "소설 · 미시간대 도서관",
      ) +
      ref(films[5][3], "영화 · Variety") +
      btn("두 권 사이의 확장 소설", "library(27)", "primary") +
      node(id, "현재 사건으로 돌아가기", "", 0),
  ];
}
function show(title, body) {
  const d = $("#modal");
  d.innerHTML =
    '<div class="row"><h3>' +
    title +
    "</h3>" +
    btn("닫기 ×", "this.closest('dialog').close()") +
    "</div>" +
    body;
  d.showModal();
  d.scrollTop = 0;
}
function movie(i) {
  const [s, n, b, url] = films[i];
  show(
    s,
    "<p>" +
      b +
      "</p>" +
      ref(url, "비교 근거") +
      node(n, "관련 시기 · " + records[n].title, "result", 0),
  );
}
function settings() {
  show(
    "스포일러 설정",
    "<p>완독한 원작까지만 표시합니다. 제한 중에는 확장작과 영상판을 숨깁니다.</p>" +
      Array.from({ length: 7 }, (_, i) =>
        btn(
          (i === 6 ? "전체 공개" : "원작 " + (i + 1) + "권까지") +
            (cap === i + 1 ? "　✓" : ""),
          "progress(" + (i + 1) + ")",
          "result",
        ),
      ).join(""),
  );
}
function progress(n) {
  cap = n;
  localStorage.progress = n;
  go(-1);
}
function library(b) {
  if (b) {
    const book = books[b],
      match = all.filter((a) => a.b === b);
    let nearby = {
      3: 7,
      5: 11,
      9: 24,
      11: 26,
      12: 32,
      15: 34,
      17: 38,
      18: 40,
      24: 55,
      25: 55,
      26: 57,
      34: 124,
      36: 142,
    }[b];
    show(
      book[0],
      "<p>" +
        book.slice(1, 4).join(" · ") +
        "</p>" +
        ref(book[4], "공식 작품 자료") +
        (match.length
          ? match.map((a) => node(a.i, null, "result", 0)).join("")
          : node(
              nearby,
              "관련 시대 보기 · " + records[nearby]?.title,
              "result",
              0,
            )),
    );
    return;
  }
  show(
    "연대기 검색",
    '<input type="search" aria-label="검색" placeholder="예: 칼라단, 폴, Dune" oninput="results(this.value)"><div id="results"></div>',
  );
  results("");
  $("#modal input").focus();
}
function results(s) {
  s = s.trim().toLowerCase();
  const hits = all.filter((r) =>
    (r.title + r.body + books[r.b][0]).toLowerCase().includes(s),
  );
  $("#results").innerHTML =
    (s
      ? "<small>사건 " +
        hits.length +
        "개</small>" +
        hits
          .map((r) => node(r.i, r.title + " · " + eras[r.era], "result", 0))
          .join("")
      : "") +
    "<p>작품 색인 · 세계관 순서</p>" +
    books
      .map((b, i) =>
        b && allowed(i) && b.join(" ").toLowerCase().includes(s)
          ? btn(
              b[0] + "　<small>" + b.slice(1, 4).join(" · ") + "</small>",
              "library(" + i + ")",
              "result",
            )
          : "",
      )
      .join("") +
    (cap === 7
      ? films
          .map(([name], i) =>
            name.toLowerCase().includes(s)
              ? btn(name, "movie(" + i + ")", "result")
              : "",
          )
          .join("")
      : "");
}
async function share() {
  try {
    await navigator.clipboard.writeText(location.href);
    show("링크를 복사했습니다", "");
  } catch {
    prompt("주소 복사", location.href);
  }
}
window.onhashchange = render;
window.onkeydown = (ev) => {
  if ($("#modal").open) return;
  if (ev.key === "/") {
    ev.preventDefault();
    library();
  }
  if (e && ev.key === "ArrowRight") move(1);
  if (e && ev.key === "ArrowLeft") move(-1);
};
render();
