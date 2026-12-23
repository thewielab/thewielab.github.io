# The Wie Lab | Organelle Network Laboratory

가톨릭대학교 의과대학 생리학교실 세포소기관 네트워크 연구실의 홈페이지입니다. GitHub Pages에서 별도의 빌드 도구 없이 작동합니다. 영어와 한국어를 지원하며, 주요 연구 분야와 연구실 구성원, PubMed 등재 논문을 소개합니다.

[English](https://thewielab.github.io/?lang=en) · [한국어](https://thewielab.github.io/?lang=ko) · [Publications](https://thewielab.github.io/publications.html)

## 사이트 구성

| 페이지 | 내용 | 수정할 파일 |
| --- | --- | --- |
| [홈](https://thewielab.github.io/?lang=ko) | 연구 소개, 대표 논문, 학생 체험으로 연결되는 사진 | `index.html` |
| [연구](https://thewielab.github.io/research.html?lang=ko) | 연구 분야, 방법, 협력 기관과 연구 이야기 | `research.html` |
| [가상 실험실](https://thewielab.github.io/virtual-lab.html?lang=ko) | 세포소기관 지도, 세포 영상, 가상 현미경, 이온채널 | `virtual-lab.html` |
| [논문](https://thewielab.github.io/publications.html?lang=ko) | 검색 가능한 전체 목록과 대표 논문 | `publications.html`, `papers.js` |
| [구성원](https://thewielab.github.io/people.html?lang=ko) | 연구책임자, 연구원과 동문 | `people.html` |
| [연구실 생활](https://thewielab.github.io/lab-life.html?lang=ko) | 사진과 캡션 | `lab-life.html` |
| [학생 안내](https://thewielab.github.io/join.html?lang=ko) | 첫 프로젝트, 관심 분야별 문의, 자주 묻는 질문, 오시는 길 | `join.html` |

기존 첫 화면으로 연결되는 섹션 링크는 `index.html`의 `destinations`에서 새 주소로 안내합니다. 섹션 ID나 파일 이름을 바꾸면 이 목록과 내부 링크, `sitemap.xml`도 확인하세요.

## 업데이트할 때

저장소에서 대상 파일을 열고 연필 아이콘으로 수정한 다음 커밋합니다. 변경 사항을 공개 전에 확인하려면 로컬 복사본에서 먼저 수정하세요.

| 수정 항목 | 파일 | 찾을 위치 |
| --- | --- | --- |
| 첫 화면, 구성원, 오시는 길 | `index.html`, `people.html`, `join.html` | `hero-copy`, `roster`, `contact-grid` |
| 학생 관심 분야와 자주 묻는 질문 | `join.html`, `site.js` | `students`와 `updateDraft` |
| 세포 사진, 동영상과 관찰 질문 | `assets`, `virtual-lab.html` | `inside-the-cell` 안의 영상, 표지, 대체 텍스트, 해설 |
| 연구 이야기 | `research.html` | `research-stories`에서 질문, 연구 결과, 논문 링크와 그림 번호를 함께 확인 |
| 이온채널 체험 | `virtual-lab.html`, `site.js` | `explore-ion-channels`의 화면과 `setupChannels`의 전류 계산 |
| 논문 목록 | `papers.js` | `window.WIE_PAPERS` 배열 첫 항목 |
| 대표 논문과 연구 요약 | `site.js` | `highlights` 안의 PMID와 영문·국문 설명 |
| 연구 분야, 실험 방법, 교수 경력 | `site.js` | `topics`, `methods`, `career` |
| 검색용 별칭 | `site.js` | `keywords`의 PMID별 키워드 |
| 사진과 캡션 | `assets`, `lab-life.html`, `site.js` | 같은 이름으로 이미지 교체 또는 `life-photos`과 `photos` 수정 |
| 공통 메뉴와 하단 | 모든 HTML 파일 | `mast`와 `footer` |
| 연락처 | `join.html`, `index.html`, `site.js` | 지도, 메일 링크, 구조화 데이터와 문의 예시 |
| 글꼴, 색상, 화면 폭별 레이아웃 | `style.css`, `explore.css`, `layout.css` | 공통 스타일, 학생 체험, 페이지별 디자인 순으로 적용 |

HTML 요소의 영문은 태그 안에, 국문은 `data-ko`에 있습니다. 연구 설명을 비롯한 자바스크립트 문구는 영문, 국문 순서입니다. 한글은 페이지에서 쓰는 글자 위주로 경량화했습니다. 새로 추가한 글자가 포함되지 않으면 기기의 기본 한글 글꼴이 표시됩니다.

### 논문 추가

1. [PubMed 저자 검색](https://pubmed.ncbi.nlm.nih.gov/?term=Wie%2C+Jinhong%5BFull+Author+Name%5D)으로 해당 논문의 저자, 제목, 연도, 권·호, 페이지 또는 논문번호, DOI, PMID를 확인합니다.
2. `papers.js`에서 첫 번째 중괄호 묶음을 쉼표까지 복사해 그 앞에 붙이고 논문 정보를 교체합니다. 제목에는 끝의 마침표를 생략합니다. 저자는 `Wie J, Kim S`처럼 쉼표와 공백으로 구분합니다. `details`는 `591(7850), 431–437` 또는 `27(23), 11046` 형식을 사용합니다. 정정 공지가 있는 논문은 `correction`에 별도 PMID를 기록합니다.
3. 주제 코드는 `organelle`, `channels`, `neuro`, `materials`, `cancer` 중 하나입니다. 새 논문은 연도 선택 메뉴와 결과 수에 자동 반영됩니다. 논문 데이터는 사이트에 저장되므로 새 논문이 PubMed에서 자동으로 추가되지는 않습니다.
4. 전체 논문 목록에서 추가한 PMID를 검색하여 제목과 링크를 확인합니다. 검색된 논문만 RIS 파일로 내보낼 수 있습니다. 대표 논문에도 넣으려면 `site.js`의 `highlights`에 같은 PMID와 두 언어의 설명을 추가합니다.

### 연구 이야기와 이온채널 체험

- 연구 이야기는 위진홍 교수와 공동 연구진의 연구를 바탕으로 작성했습니다. 리소좀 칼륨 채널은 [Wie 외, 2021](https://pubmed.ncbi.nlm.nih.gov/33505021/), 신경세포에서 UNC80의 위치는 [Wie 외, 2020](https://pubmed.ncbi.nlm.nih.gov/32620897/), 생체재료에 따른 세포 신호는 [Seo 외, 2026](https://pubmed.ncbi.nlm.nih.gov/43176482/)을 참조하세요.
- 이온채널 체험은 세포막을 사이에 둔 단일 이온의 흐름을 보여 주는 교육용 선형 모형입니다. 전압은 세포 안쪽에서 바깥쪽 전위를 뺀 값이며, 양전하가 밖으로 나가면 전류가 양수입니다. 채널이 열리면 전류(pA)는 전도도(pS) × (막전압 − 역전전위)(mV) ÷ 1,000입니다. 닫히면 전류는 0입니다.
- 전도도와 역전전위는 설명을 위해 선택한 예시 값입니다. 실제 리소좀 전류는 [논문 그림 1b–c](https://pmc.ncbi.nlm.nih.gov/articles/PMC7979525/)에서 확인할 수 있습니다.

### 세포소기관 지도와 학생 체험

- [세포소기관 지도](https://thewielab.github.io/virtual-lab.html?lang=ko#explore-organelles)의 위치와 모양은 교육용 개념도입니다. 점선은 기능적 관계를 뜻합니다. 구조와 연결에 관한 두 언어의 설명과 PubMed 번호는 `explore.js`의 `structures`와 `routes`에서 관리합니다. `papers.js`에 실린 위진홍 교수 참여 논문은 배경 문헌과 구분합니다.
- [가상 현미경](https://thewielab.github.io/virtual-lab.html?lang=ko#virtual-microscopy)은 `assets/mitochondria-pair.webp`의 왼쪽 HT와 오른쪽 Mito-BFP를 같은 화면 좌표에서 보여 줍니다. 각 826 × 720픽셀, 표시된 5 µm 눈금은 약 54픽셀입니다. 교육용 2차원 길이는 각 선분의 픽셀 거리를 더해 5/54를 곱한 근삿값입니다. 화면 배율은 계산에 영향을 주지 않습니다. 예시 선은 연습용으로 정한 한 구간입니다. 사진 교체 시 영상 정렬, 눈금, 예시 좌표를 다시 확인하세요.
- 사용자가 그린 선과 그 길이는 페이지를 벗어나면 사라질 수 있습니다. 측정표는 사용자의 기기에서 CSV로 저장하며 서버로 보내지 않습니다.
- [첫 연구 프로젝트](https://thewielab.github.io/join.html?lang=ko#first-project)는 학생 안내 안의 4주 체험 예시입니다. 일정과 문구는 `join.html`의 `first-project`에서 수정합니다. 세 기능의 화면 스타일은 `explore.css`에 있습니다.

## 자료 출처와 범위

- 연구실 명칭, 연구 방향, 사진과 소속은 [기존 홈페이지](https://sites.google.com/view/wielab/), [연구 분야](https://sites.google.com/view/wielab/research), [교수 소개](https://sites.google.com/view/wielab/professor), [구성원](https://sites.google.com/view/wielab/members), [오시는 길](https://sites.google.com/view/wielab/location)에서 확인했습니다.
- [기존 논문 목록](https://sites.google.com/view/wielab/publications)과 대조한 PubMed 등재 논문을 수록했습니다. 연구실 개설 전 위진홍 교수의 연구와 공동 연구도 포함합니다. 2026년 12월 22일 기준 24편이며, 정정문 2건은 원 논문 옆에 연결했습니다. 다른 분야의 논문은 기존 목록에서 볼 수 있습니다.
- 2025년 대한생리학회 [KJPP 우수논문상 종설 부문](https://www.koreaphysiology.org/index.php?gt=com/com01&bt=1&key=468&handler=read)을 해당 논문에 연결했습니다.
- 배경 문헌은 각 설명에서 연구실의 논문과 구분했습니다. 외부 연구진의 논문은 PMID 27213518, 30540949, 32703809, 24923787입니다.
- 세포 속 관찰은 The Wie Lab의 현미경 사진과 영상입니다. HT와 Mito-BFP는 같은 시야입니다. 두 영상을 순서대로 한 프레임씩 짝지어 나란히 배치했습니다. ER은 별도 시야입니다. 웹용 영상은 해상도와 압축 형식을 조정했고 원래 재생 길이와 프레임 수를 유지했습니다.
- 첫 화면과 연구 분야의 삽화는 과학적 개념을 설명하기 위해 생성한 일러스트입니다. 실험 영상이나 구조 분석 자료로 사용하지 마세요. 실제 인물, 연구실, 교내 사진과 지도는 기존 홈페이지에 게시된 자료입니다.
- 웹 글꼴은 DM Sans, Newsreader, Noto Sans KR이며 각 라이선스는 `assets/fonts` 폴더에 포함되어 있습니다. 글꼴과 이미지 모두 이 저장소에서 직접 로드됩니다.
