import items from "./records.json";
import texts from "./pages.json";
const $ = (id) => document.getElementById(id);
document
  .querySelectorAll("[data-page]")
  .forEach((el) => (el.onclick = () => readPage(Number(el.dataset.page))));
$("close-modal").onclick = () => $("modal").close();
const categories = ["실무", "AI 연구", "ML 엔지니어링", "MLOps", "협업 · 발표"];
function button(parent, text, fn, cls = "") {
  let b = document.createElement("button");
  b.textContent = text;
  b.onclick = fn;
  b.className = cls;
  parent.append(b);
  return b;
}
function mark(id, i) {
  Array.from($(id).querySelectorAll(":scope > button")).forEach((el, j) =>
    el.setAttribute("aria-pressed", j === i),
  );
}
let filter = -1;
function mountLiquid(nav) {
  const rows = Array.from(nav.children);
  let active = 0,
    layer,
    frame,
    pos;
  function movePill(n, snap = false) {
    active = n;
    if (!layer) return;
    cancelAnimationFrame(frame);
    const base = nav.getBoundingClientRect();
    const boxes = rows.map((_, j) => {
      const t = nav.children[j].getBoundingClientRect(),
        l = t.left - base.left,
        y = t.top - base.top;
      const ghost = layer.children[j];
      ghost.classList.toggle("chosen", j === n);
      Object.assign(ghost.style, {
        left: l + "px",
        top: y + "px",
        width: t.width + "px",
        height: t.height + "px",
      });
      return [l, y, t.width, t.height];
    });
    const end = boxes[n],
      start = pos || end;
    function paint(v) {
      pos = v;
      const [x, y, w, h] = v;
      layer.style.clipPath =
        "inset(" +
        y +
        "px " +
        (base.width - x - w) +
        "px " +
        (base.height - y - h) +
        "px " +
        x +
        "px round 99px)";
    }
    if (
      snap ||
      !pos ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      paint(end);
      return;
    }
    const dx = end[0] + end[2] / 2 - start[0] - start[2] / 2,
      dy = end[1] - start[1],
      wrap = Math.abs(dy) > 8;
    const begin = performance.now();
    function tick(now) {
      const t = Math.max(0, Math.min(1, (now - begin) / (wrap ? 560 : 510)));
      if (t === 1) {
        paint(end);
        return;
      }
      const u = t * t * (3 - 2 * t),
        wave = Math.sin(Math.PI * u);
      const v = start.map((a, k) => a + (end[k] - a) * u);
      const stretch = wrap
        ? -v[2] * 0.33 * wave
        : Math.min(76, Math.abs(dx) * 0.46) * wave;
      const height = v[3] * (wrap ? 0.2 : -0.09) * wave;
      v[0] -= stretch / 2;
      v[2] += stretch;
      v[1] -= height / 2;
      v[3] += height;
      paint(v);
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  }
  nav.classList.add("fluid");
  layer = document.createElement("div");
  layer.className = "liquid";
  layer.setAttribute("aria-hidden", "true");
  rows.forEach((x, j) => {
    const g = document.createElement("div");
    g.className = "ghost";
    g.textContent = nav.children[j].textContent;
    layer.append(g);
  });
  nav.append(layer);
  movePill(0, true);
  const observer = new ResizeObserver(() => movePill(active, true));
  observer.observe(nav);
  rows.forEach((x, j) => observer.observe(nav.children[j]));
  return (n) => {
    if (n !== active) movePill(n);
  };
}
let filterMotion;
function list() {
  filterMotion?.(filter + 1);
  mark("filters", filter + 1);
  let q = $("query").value.trim().toLowerCase().split(/\s+/);
  let results = items.filter(
    (x) =>
      (filter === -1 || x.cat === filter) &&
      q.every((t) =>
        [
          x.name,
          x.title,
          x.desc,
          x.date,
          x.raw,
          x.role,
          x.tech,
          x.code,
          categories[x.cat],
        ]
          .join(" ")
          .toLowerCase()
          .includes(t),
      ),
  );
  $("count").textContent = results.length
    ? "총 " + results.length + "건"
    : "일치하는 이력이 없습니다.";
  $("list").replaceChildren();
  results.forEach((x) => {
    let b = document.createElement("a");
    b.className = "project";
    b.href = "#" + x.code;
    $("list").append(b);
    b.innerHTML =
      "<small>" +
      x.code +
      "<br>" +
      categories[x.cat] +
      "</small><b>" +
      x.name +
      "</b><span>" +
      x.desc +
      "<br><time>" +
      x.date +
      "</time></span><i>↓</i>";
  });
  $("expand").hidden = results.length > 0;
  $("expand").textContent = "검색 초기화";
  $("expand").onclick = () => {
    filter = -1;
    $("query").value = "";
    list();
  };
}
["전체", ...categories].forEach((v, i) =>
  button($("filters"), v, () => {
    filter = i - 1;
    list();
  }),
);
filterMotion = mountLiquid($("filters"));
$("query").oninput = () => {
  list();
};
list();
const modal = $("modal"),
  body = $("body");
function openView(n, total, fn, ret) {
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
  body.replaceChildren();
  $("position").textContent = n + " / " + total;
  $("prev").disabled = n <= 1;
  $("forward").disabled = n >= total;
  $("prev").onclick = () => fn(n - 1);
  $("forward").onclick = () => fn(n + 1);
  $("back").hidden = true;
}
function readPage(n) {
  openView(n, 52, readPage);
  const img = new Image();
  img.src = import.meta.env.BASE_URL + "showcase/pages/" + n + ".jpg";
  img.alt = "포트폴리오 " + n + "쪽";
  img.onclick = () => img.classList.toggle("zoom");
  body.append(img);
  let d = document.createElement("details");
  d.innerHTML = "<summary>텍스트로 읽기</summary><pre></pre>";
  d.lastChild.textContent = texts[n];
  body.append(d);
}
const stageTitles = [
  [
    "제한된 관측값으로 발전량 예측",
    "변수 간 관계부터 확인",
    "모델과 데이터 조합별 실험",
    "LLM 시제품의 운영 안정성",
    "기존 코드의 병목부터 진단",
    "제품 흐름 개선과 회귀 검증",
    "에이전트 도구의 도입 기준",
    "실무에 쓸 기술 선별",
    "팀 세미나와 질의응답",
    "현업 피드백을 반영한 도입 검토",
  ],
  [
    "대표 진단이 없는 입원 기록",
    "복수 진단을 정답 후보로 활용",
    "진단 맥락과 시계열 신호 결합",
    "6,130개 진단 코드와 희귀 중재 예측 성능",
  ],
  [
    "퇴원 전 진단명 분류",
    "간호 시점에 확보한 기록 활용",
    "임상 텍스트와 정형 데이터 결합",
    "141개 진단 코드 분류 성능 개선",
  ],
  [
    "생성된 의료 리포트의 품질을 어떻게 비교할까?",
    "추론과 평가를 분리한 이유",
    "R2Gen 추론과 정답 리포트 대조",
    "의료 리포트 생성과 정량 평가 자동화",
  ],
  [
    "반복되는 공감 표현",
    "LLM을 보상 평가자로 선택",
    "AI 피드백 기반 강화학습",
    "응답 다양성과 유창성 비교",
  ],
  [
    "블로그 글의 실시간 · 배치 처리",
    "입력 경로가 달라도 같은 전처리 적용",
    "감성 분석과 요약 모델 연동",
    "NLP 모델 4종을 비동기 서비스에 통합",
  ],
  [
    "매일 일기를 써야 하는 부담",
    "대화 응답과 일기 생성 시점 분리",
    "실시간 대화와 새벽 배치 구현",
    "모델 4종을 대화형 일기 앱에 연결",
  ],
  [
    "혼자 개발할 때 놓치는 검토 항목",
    "직무별 검토 범위 분리",
    "프로젝트 정보에 맞춘 프롬프트 설계",
    "6개 직무별 피드백 제공",
  ],
  [
    "외부 데이터와 여러 단계의 LLM 호출 연결",
    "입출력 흐름 중심의 학습 설계",
    "로컬 모델과 외부 도구 연동",
    "7개 장으로 실습 과정 문서화",
  ],
  [
    "비정형 응답을 코드에서 다루는 어려움",
    "같은 과제로 프레임워크 비교",
    "에이전트 출력 구조와 도구 정의",
    "7개 장의 비교 실습 완성",
  ],
  [
    "퇴원 요약 없이 합병증 예측",
    "환자 기록의 결측 패턴부터 확인",
    "의료진과 검증할 수 있는 데이터 구성",
    "오류와 결측을 반영한 코호트 정제",
  ],
  [
    "그래프 관계와 속성을 함께 처리하는 비용",
    "Rust 엔진과 Python 인터페이스 결합",
    "Arrow 속성 저장과 이웃 탐색 구현",
    "영화 지식그래프 전처리 0.43초",
  ],
  [
    "별도 서버가 필요한 그래프 분석 환경",
    "파일 기반의 임베디드 구조 선택",
    "저장 형식과 질의 언어 구현",
    "GraphRAG 검색 재현율과 지연 비교",
  ],
  [
    "실험 점수만으로 설명하기 어려운 성능 차이",
    "값의 출처와 기록 시점 보존",
    "요구사항 96개를 검증 가능한 작업으로 분해",
    "테스트 614개 통과",
  ],
  [
    "사내 복지몰의 인프라 구축",
    "장애 대응과 운영 비용을 함께 고려",
    "AWS와 Kakao Cloud 연동",
    "비용 예측과 5단계 부하 테스트",
  ],
  [
    "수동 설정으로 생기는 환경 차이",
    "이미지 · 인프라 · 시크릿 관리 분리",
    "Packer · Terraform · Vault 실습",
  ],
  [
    "배포 후 병목과 오류 추적",
    "로그와 요청 흐름 연결",
    "AWS에서 모니터링 대시보드 구축",
  ],
  [
    "소규모 팀의 AI 코드 품질 관리",
    "명세와 검증 중심으로 절차 간소화",
    "기업 사례 세 건과 Contexta 분석",
    "학생 개발자를 위한 20분 단독 발표",
  ],
  [
    "30명 동아리의 규모 확대",
    "먼저 정한 역할과 회계 기준",
    "200명 이상 조직의 운영 체계 구축",
  ],
  [
    "협업 필터링의 한계",
    "논문과 원서를 활용한 수업 설계",
    "지식그래프 추천 모델 6주 과정",
  ],
  [
    "라이브러리 사용법에 치우친 학습",
    "기초부터 심화까지 이어지는 학습 순서",
    "13주 분량의 강의와 실습 제작",
  ],
  [
    "한국어 키워드 추출에 필요한 모델 이해",
    "기초 신경망부터 Transformer까지",
    "한국어 모델 개발 실습 지도",
  ],
  [
    "재무 지표를 어떻게 해석할까?",
    "데이터 분석과 금융 이론 결합",
    "재무제표 분석 6주 과정",
  ],
  [
    "학업과 팀 프로젝트의 문서 관리",
    "학생이 바로 쓸 수 있는 사례 선정",
    "교내 교육과 컨퍼런스 부스 운영",
  ],
  [
    "대규모 행사에서의 실습 지원",
    "입장부터 퇴장까지 담당 범위 설정",
    "Hands-On A 세션 운영",
  ],
  [
    "여러 트랙이 동시에 진행되는 행사",
    "시간표와 공간 배치 사전 확인",
    "세션 전환과 참가자 이동 지원",
  ],
  [
    "6개 회의실에서 진행되는 31개 프로그램",
    "지역 커뮤니티와의 협업",
    "세션 운영과 현장 안내",
  ],
];
items.forEach((x, i) => {
  const record = document.createElement("div");
  record.className = "record";
  record.id = x.code;
  record.tabIndex = -1;
  $("records" + x.cat).append(record);
  const side = document.createElement("div"),
    story = document.createElement("div");
  side.className = "meta";
  story.className = "story";
  record.append(side, story);
  side.innerHTML =
    "<small>" + x.code + "　/　" + x.date + "</small><h3>" + x.name + "</h3>";
  for (const [key, value] of [
    ["역할", x.role],
    ["기술", x.tech],
  ])
    if (value) {
      let p = document.createElement("p");
      p.innerHTML = "<b>" + key + "</b> " + value;
      side.append(p);
    }

  const link = document.createElement("a");
  link.href = "#archive";
  link.textContent = "전체 이력 ↑";
  side.append(link);
  const lead = document.createElement("strong");
  lead.textContent = x.desc;
  story.append(lead);
  if (x.title !== x.name) {
    let title = document.createElement("div");
    title.className = "subtitle";
    title.textContent = x.title;
    story.append(title);
  }
  const bar = document.createElement("div"),
    panel = document.createElement("div");
  bar.className = "steps";
  bar.setAttribute("role", "tablist");
  bar.setAttribute("aria-label", x.name + " 진행 단계");
  panel.className = "stage";
  panel.id = "panel-" + x.code;
  panel.setAttribute("role", "tabpanel");
  panel.tabIndex = 0;
  const stages = [
    ["문제", "문제"],
    ["판단 근거", "판단 근거"],
    ["실행", "실행"],
    ["성과", "결과"],
  ].filter(([key]) => x.blocks.some(([k]) => k === key));
  bar.style.gridTemplateColumns = "repeat(" + stages.length + ",1fr)";
  const next = button(
    story,
    "",
    () => select((current + 1) % stages.length),
    "more",
  );
  story.insertBefore(bar, next);
  story.insertBefore(panel, next);
  let current = 0;
  function select(n) {
    current = n;
    bar.style.setProperty("--count", stages.length);
    bar.style.setProperty("--index", n);
    Array.from(bar.children).forEach((el, j) => {
      el.setAttribute("aria-selected", j === n);
      el.tabIndex = j === n ? 0 : -1;
    });
    panel.replaceChildren();
    panel.setAttribute("aria-labelledby", bar.children[n].id);
    x.blocks.forEach(([key, v], j) => {
      if (key !== stages[n][0]) return;
      const h = document.createElement("h4");
      h.textContent = stageTitles[i][j];
      panel.append(h);
      const lines =
        i === 3 && j === 0
          ? [
              "임상 영상과 텍스트, 정형 데이터를 함께 다루는 연구에서 의료 리포트의 품질을 같은 기준으로 평가해야 했습니다.",
              "모델 체크포인트마다 같은 조건에서 리포트를 생성하고, 정답 리포트와 자동으로 비교할 도구가 없었습니다.",
            ]
          : v.split(/(?<=다\.) /);
      const ul = document.createElement("ul");
      lines.forEach((line) => {
        const li = document.createElement("li");
        li.textContent = line;
        ul.append(li);
      });
      panel.append(ul);
    });
    next.textContent = n === stages.length - 1 ? "처음으로 ↺" : "다음 단계 →";
  }
  stages.forEach(([, label], j) => {
    const tab = button(bar, label, () => select(j));
    tab.id = x.code + "-step-" + j;
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", panel.id);
    tab.onkeydown = (e) => {
      const n = stages.length,
        t = {
          ArrowRight: (j + 1) % n,
          ArrowLeft: (j + n - 1) % n,
          Home: 0,
          End: n - 1,
        }[e.key];
      if (t !== undefined) {
        e.preventDefault();
        select(t);
        bar.children[t].focus();
      }
    };
  });
  select(0);
  const picture = $("visual-" + x.code);
  if (picture) {
    record.append(picture.content.cloneNode(true));
    record.querySelector(".owner").textContent = x.name;
    record
      .querySelector(".visual")
      .setAttribute("aria-label", x.name + " 이력 설명");

    const picker = record.querySelector(".picker");
    if (picker) {
      const opts = picker.querySelectorAll("button");
      opts.forEach(
        (btn, i) =>
          (btn.onclick = () => {
            opts.forEach((b, j) => b.setAttribute("aria-pressed", i === j));
            picker
              .querySelectorAll(".picked")
              .forEach((el, j) => (el.hidden = i !== j));
          }),
      );
    }
    const play = record.querySelector(".play");
    if (play) {
      const stops = Array.from(record.querySelectorAll(".stop"));
      let step = -1,
        timer;
      function pause() {
        clearInterval(timer);
        timer = null;
        play.textContent =
          step === stops.length - 1 ? "↻ 다시 보기" : "▶ 이어 보기";
      }
      function advance() {
        if (record.hidden) {
          pause();
          return;
        }
        step = (step + 1) % stops.length;
        stops.forEach((el, i) => {
          el.classList.toggle("current", i === step);
          el.classList.toggle("passed", i < step);
        });
        if (step === stops.length - 1) pause();
      }
      play.onclick = () => {
        if (timer) {
          pause();
          return;
        }
        play.textContent = "Ⅱ 일시 정지";
        timer = setInterval(advance, 2400);
        advance();
      };
      new MutationObserver(() => {
        if (record.hidden && timer) pause();
      }).observe(record, { attributes: true, attributeFilter: ["hidden"] });
    }
    const controls = record.querySelectorAll(".switcher button");
    controls.forEach(
      (b, n) =>
        (b.onclick = () => {
          controls.forEach((el, k) => el.setAttribute("aria-pressed", k === n));
          record
            .querySelectorAll("[data-mode]")
            .forEach((el) => (el.hidden = Number(el.dataset.mode) !== n));
        }),
    );
  }
});

const shortNames = [
  "인코어드",
  "CAGE",
  "ICD 코딩",
  "멀티모달 AI",
  "RLAIF",
  "BloGeek",
  "FRIMO",
  "Devridge",
  "LangChain",
  "Pydantic AI",
  "EMR 간호감시",
  "Lynxes",
  "CaracalDB",
  "Contexta",
  "Dalkom Shop",
  "멀티클라우드",
  "모니터링 · 테스트",
  "AWS Student Community Day",
  "코드인",
  "EDA",
  "MLADS",
  "NEKA",
  "수나로움",
  "Notion Campus Leader",
  "Build with AI",
  "DevFest Seoul",
  "DevFest Incheon",
];
const caseLinks = new Map();
categories.forEach((category, k) => {
  const host = $("records" + k),
    rows = items.filter((x) => x.cat === k),
    nav = document.createElement("div");
  nav.className = "choices";
  host.before(nav);
  if (rows.length === 1) {
    const tag = document.createElement("span");
    tag.textContent = rows[0].name;
    nav.append(tag);
    caseLinks.set(rows[0].code, (animate) =>
      animate
        ? window.glideTo(host.parentElement)
        : host.parentElement.scrollIntoView(),
    );
    return;
  }
  nav.setAttribute("role", "tablist");
  nav.setAttribute("aria-label", category + " 이력");
  const benchmark = host.parentElement.querySelector(".bench");

  let movePill;
  function show(n) {
    movePill(n);

    if (benchmark)
      benchmark.hidden = !["OSS-02", "OSS-03"].includes(rows[n].code);
    rows.forEach((x, j) => {
      const tab = nav.children[j];
      tab.setAttribute("aria-selected", j === n);
      tab.tabIndex = j === n ? 0 : -1;
      $(x.code).hidden = j !== n;
    });
  }
  rows.forEach((x, j) => {
    const tab = button(nav, shortNames[items.indexOf(x)], () => {
      show(j);
      history.replaceState(null, "", "#" + x.code);
    });
    tab.id = "choose-" + x.code;
    tab.title = x.name;
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", x.code);
    $(x.code).setAttribute("role", "tabpanel");
    $(x.code).setAttribute("aria-labelledby", tab.id);
    tab.onkeydown = (e) => {
      const n = rows.length,
        v = {
          ArrowRight: (j + 1) % n,
          ArrowLeft: (j + n - 1) % n,
          Home: 0,
          End: n - 1,
        }[e.key];
      if (v !== undefined) {
        e.preventDefault();
        nav.children[v].click();
        nav.children[v].focus();
      }
    };
    caseLinks.set(x.code, (animate) => {
      show(j);
      animate
        ? window.glideTo(host.parentElement)
        : host.parentElement.scrollIntoView();
    });
  });

  movePill = mountLiquid(nav);
  show(0);
});
function followCase(animate) {
  caseLinks.get(location.hash.slice(1))?.(animate === true);
}
window.addEventListener("hashchange", followCase);
$("list").addEventListener("click", (e) => {
  const a = e.target.closest("a.project");
  if (a && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
    e.preventDefault();
    if (location.hash !== a.hash) history.pushState(null, "", a.hash);
    followCase(true);
    $(a.hash.slice(1)).focus({ preventScroll: true });
  }
});
document.addEventListener("keydown", (e) => {
  if (modal.open && e.key === "ArrowRight") $("forward").click();
  if (modal.open && e.key === "ArrowLeft") $("prev").click();
});

const skillSets = [
  [
    [
      "AI Researcher",
      "모델이 배우는 과정을 설계합니다.",
      "PUB-02",
      [
        [
          "학습 데이터 구축",
          "Pre-processing",
          "학습 자료를 모으고 중복과 오류를 걸러 어떤 데이터를 얼마나 섞을지 정합니다.",
        ],
        [
          "사전학습",
          "Pre-training",
          "대규모 데이터로 범용 모델을 처음부터 학습합니다. 모델 구조와 연산량, 학습 안정성을 함께 고려합니다.",
        ],
        [
          "중간학습",
          "Mid-training",
          "기존 모델이 일반적인 능력을 유지하면서 특정 분야의 지식이나 긴 문맥을 익히도록 추가 학습합니다.",
        ],
        [
          "사후학습",
          "Post-training",
          "지시문과 답변, 선호도나 보상을 활용해 원하는 행동을 학습시킵니다.",
        ],
        [
          "모델 · 출력 가공",
          "Post-processing",
          "학습을 마친 모델의 크기를 줄이거나 출력 방식을 조정해 실제 사용 환경에 맞춥니다.",
        ],
      ],
    ],
    [
      "ML Engineer",
      "데이터를 분석해 판단 근거를 만듭니다.",
      "RES-01",
      [
        [
          "구조와 품질 파악",
          "Data Profiling",
          "분포와 결측, 이상값을 살펴 데이터로 답할 수 있는 질문을 찾습니다.",
        ],
        [
          "정제와 가공",
          "Data Wrangling",
          "서로 다른 기록의 단위와 기준을 맞추고 분석할 수 있는 형태로 합칩니다.",
        ],
        [
          "패턴과 가설 발견",
          "Data Mining",
          "반복되는 패턴과 변수 사이의 관계에서 검증할 가설을 찾습니다.",
        ],
        [
          "통계적 · 수리적 모델링",
          "Data Modeling",
          "데이터의 특성과 문제에 맞는 모델로 관계를 설명하거나 결과를 예측합니다.",
        ],
        [
          "가설과 결과 검증",
          "Data Testing",
          "통계 검정과 비교 실험으로 관찰한 차이가 얼마나 믿을 만한지 확인합니다.",
        ],
        [
          "해석과 의사결정 지원",
          "Data Storytelling",
          "분석 결과와 한계를 상대가 이해할 수 있게 설명하고 다음 선택에 필요한 정보를 전달합니다.",
        ],
      ],
    ],
    [
      "MLOps Engineer",
      "모델을 배포하고 운영 상태를 살핍니다.",
      "OSS-01",
      [
        [
          "인프라와 자원 할당",
          "Provisioning",
          "학습과 실행에 필요한 서버, 저장 공간, 네트워크를 구성합니다.",
        ],
        [
          "실행 환경 패키징",
          "Packaging",
          "모델과 코드, 의존성을 묶어 다른 환경에서도 같은 조건으로 실행할 수 있게 합니다.",
        ],
        [
          "운영 환경 배포",
          "Deploying",
          "새 버전을 검증하고 문제가 생기면 이전 상태로 되돌릴 수 있게 배포합니다.",
        ],
        [
          "추론 서비스 제공",
          "Serving",
          "요청을 받아 예측 결과를 돌려주는 과정에서 응답 시간과 처리량을 관리합니다.",
        ],
        [
          "상태와 성능 관측",
          "Monitoring",
          "실행 로그와 지표로 오류, 지연, 모델 품질의 변화를 추적합니다.",
        ],
        [
          "유지보수와 안정성",
          "Maintaining",
          "장애를 복구하고 재발을 막기 위해 운영 절차와 시스템을 개선합니다.",
        ],
      ],
    ],
  ],
  [
    [
      "Data Specialist",
      "데이터에서 출발해 판단까지 잇습니다.",
      "PUB-03",
      [
        [
          "수집과 통합",
          "Data Integration",
          "출처가 다른 자료를 같은 분석 단위로 연결합니다.",
        ],
        [
          "패턴 탐지와 학습",
          "Pattern Learning",
          "눈으로 찾기 어려운 규칙과 변화를 데이터에서 배웁니다.",
        ],
        [
          "추론과 근거 설명",
          "Reasoning",
          "어떤 관측값과 조건이 판단에 영향을 줬는지 살핍니다.",
        ],
        [
          "쉬운 설명",
          "Plain Explanation",
          "복잡한 결과를 익숙한 사례와 그림으로 풀어냅니다.",
        ],
        [
          "의사결정 지원",
          "Decision Support",
          "분석 결과를 바탕으로 가능한 선택과 각각의 한계를 제시합니다.",
        ],
      ],
    ],
    [
      "Product-minded Engineer",
      "사용자가 겪는 문제에서 시작합니다.",
      "PRJ-01",
      [
        [
          "해결할 문제 정의",
          "Problem",
          "사용자가 어디에서 불편을 겪는지 확인하고 개선 여부를 판단할 기준을 세웁니다.",
        ],
        [
          "사용 가능한 제품 구현",
          "Build",
          "응답 속도와 비용, 실패 시 동작까지 고려해 실제로 쓸 수 있게 만듭니다.",
        ],
        [
          "출시와 개선",
          "Ship",
          "사용자에게 전달한 뒤 이용 방식과 피드백을 살펴 다음 변경에 반영합니다.",
        ],
      ],
    ],
    [
      "Cross-functional Engineer",
      "서로 다른 역할 사이의 간격을 좁힙니다.",
      "PRJ-03",
      [
        [
          "인접 직무 경험",
          "Adjacent Roles",
          "운영과 인프라, 기획 등 연결된 업무를 직접 맡아 다른 직무의 제약을 이해합니다.",
        ],
        [
          "직무 간 통역",
          "Role Translation",
          "현업의 요구를 구현 기준으로 바꾸고 기술적 제약을 상대의 언어로 설명합니다.",
        ],
        [
          "지속 가능한 협업",
          "Team Ecosystem",
          "공통 도구와 가이드, 인수인계 절차를 만들어 담당자가 바뀌어도 팀이 일할 수 있게 합니다.",
        ],
      ],
    ],
  ],
];
const skills = $("skills"),
  switches = skills.querySelector(".skillSwitch"),
  panes = skills.querySelector(".skillPanes");
function block(parent, heading, body) {
  const el = document.createElement("div");
  el.className = "skillBlock";
  el.innerHTML = "<h4>" + heading + "</h4>" + body;
  parent.append(el);
  return el;
}
function activateSkill(n) {
  Array.from(switches.children).forEach((b, i) => {
    b.setAttribute("aria-selected", i === n);
    b.tabIndex = i === n ? 0 : -1;
    panes.children[i].hidden = i !== n;
  });
}
["직무 역량", "특성 역량", "하드 스킬", "소프트 스킬"].forEach((name, n) => {
  const tab = button(switches, name, () => activateSkill(n)),
    pane = document.createElement("div");
  tab.id = "skillTab" + n;
  pane.id = "skillPanel" + n;
  tab.setAttribute("role", "tab");
  tab.setAttribute("aria-controls", pane.id);
  pane.setAttribute("role", "tabpanel");
  pane.setAttribute("aria-labelledby", tab.id);
  panes.append(pane);
  tab.onkeydown = (e) => {
    let k = {
      ArrowLeft: (n + 3) % 4,
      ArrowRight: (n + 1) % 4,
      Home: 0,
      End: 3,
    }[e.key];
    if (k !== undefined) {
      e.preventDefault();
      activateSkill(k);
      switches.children[k].focus();
    }
  };
  const desc = [
    "세 직무를 17개 역량으로 나눴습니다. 항목을 펼치면 역량별 정의를 볼 수 있습니다.",
    "여러 직무에서 공통으로 중요하게 여기는 11가지 판단 기준입니다.",
    "실제로 사용한 언어와 도구, 기법을 분야별로 정리했습니다.",
    "다른 사람과 일하고 새로운 문제를 배울 때 지키는 여섯 가지 방식입니다.",
  ];
  pane.innerHTML =
    '<p class="skillLead">' + desc[n] + '</p><div class="skillGrid"></div>';
  const grid = pane.lastChild;
  if (n < 2)
    skillSets[n].forEach(([title, summary, code, entries]) => {
      const column = block(grid, title, "<p>" + summary + "</p>");
      entries.forEach(([label, en, def]) => {
        const d = document.createElement("details");
        d.innerHTML =
          "<summary>" +
          label +
          '</summary><div lang="en">' +
          en +
          "</div><p>" +
          def +
          "</p>";
        column.append(d);
      });
    });
  if (n === 2) {
    let column;
    grid.classList.add("toolsGrid");
    texts[5]
      .trim()
      .split("\n")
      .slice(2, -1)
      .forEach((t) => {
        t = t.trim();
        if (!t) return;
        if (
          [
            "언어",
            "딥러닝",
            "ML · 데이터 분석",
            "평가 · 해석",
            "LLM 응용",
            "데이터 처리",
            "그래프 데이터",
            "클라우드 · IaC",
            "배포 · CI/CD",
            "관측 · 운영",
          ].includes(t)
        )
          column = block(grid, t, "");
        else {
          const tag = document.createElement("span");
          tag.textContent = t;
          column.append(tag);
        }
      });
  }
  if (n === 3) {
    const lines = texts[6].split("\n");
    for (let i = 2; i < 32; i += 5) {
      const col = block(
        grid,
        lines[i],
        "<p>" +
          lines[i + 1] +
          "</p><ul>" +
          lines
            .slice(i + 2, i + 5)
            .map((v) => "<li>" + v + "</li>")
            .join("") +
          "</ul>",
      );
    }
  }
});
activateSkill(0);

// FAQ links may target a hidden tab. Reveal it before images finish loading.
const initialHash = location.hash;
if (caseLinks.has(initialHash.slice(1))) {
  followCase();
  const initialY = window.scrollY;
  document.fonts.ready.then(() => {
    if (location.hash === initialHash && window.scrollY === initialY) followCase();
  });
}
