# The Wie Lab | Organelle Network Laboratory

가톨릭대학교 의과대학 생리학교실 세포소기관 네트워크 연구실의 홈페이지입니다. GitHub Pages에서 별도의 빌드 도구 없이 작동합니다. 영어와 한국어를 지원하며, 주요 연구 분야와 연구실 구성원, PubMed 등재 논문을 소개합니다.

[English](https://thewielab.github.io/?lang=en) · [한국어](https://thewielab.github.io/?lang=ko) · [Publications](https://thewielab.github.io/publications.html)

## 사이트 구성

| 페이지 | 내용 | 수정할 파일 |
| --- | --- | --- |
| [홈](https://thewielab.github.io/?lang=ko) | 연구 소개, 대표 논문, 학생 체험으로 연결되는 사진 | `index.html` |
| [연구](https://thewielab.github.io/research.html?lang=ko) | 연구 비전, 연구 분야, 협력 기관, 연구 이야기, 질환 사례와 열린 연구 질문 | `research.html` |
| [연구 방법과 장비](https://thewielab.github.io/methods.html?lang=ko) | 동일 시야 비교, 소포체 영상과 발표 논문의 단백질 분석 | `methods.html`, `methods.js`, `research-guide.css` |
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
| [연구 비전](https://thewielab.github.io/research.html?lang=ko#research-vision) | `research.html` | `research-vision`에서 핵심 질문과 장기 목표를 두 언어로 수정 |
| [리소좀 이온채널](https://thewielab.github.io/research.html?lang=ko#research) | `site.js` | `topics.channels.channelOverview`에서 TMEM175, TRPML, TPC별 이온과 활성화 신호 설명을 수정 |
| [세포에서 질환까지](https://thewielab.github.io/research.html?lang=ko#from-cell-to-disease) | `research.html` | `from-cell-to-disease`에 질환별 버튼, 연구진, 실험 모델, 결과, 후속 질문과 PubMed 링크를 함께 수정 |
| 연구 이야기 | `research.html` | [TMEM175](https://thewielab.github.io/research.html?lang=ko#research-stories), [TRPML](https://thewielab.github.io/research.html?lang=ko#trpml), [UNC80](https://thewielab.github.io/research.html?lang=ko#unc80), [CaP](https://thewielab.github.io/research.html?lang=ko#cap)의 질문, 결과, 논문 링크와 그림 번호를 확인. 각 버튼의 `data-anchor`는 바로가기, `aria-controls`는 해당 글의 ID와 일치해야 합니다. |
| [열린 연구 질문](https://thewielab.github.io/research.html?lang=ko#open-questions) | `research.html` | `open-questions`의 질문, 이미 관찰된 사실, 후속 질문과 원 논문 PMID를 함께 확인 |
| 연구 방법 체험 | `methods.html`, `methods.js` | `#structure`, `#calcium`, `#protein` 주소를 유지하고 그림과 관찰 위치, 영상 시간, 논문 그림 번호를 함께 점검 |
| 이온채널 체험 | `virtual-lab.html`, `site.js` | `explore-ion-channels`의 화면과 `setupChannels`의 전류 계산 |
| 논문 목록 | `papers.js` | PubMed 자동 갱신, 주제는 각 논문의 `topic`에서 변경 |
| 대표 논문과 연구 요약 | `site.js` | `highlights` 안의 PMID와 영문·국문 설명 |
| 연구 분야, 실험 방법, 교수 경력 | `site.js` | `topics`, `methods`, `career` |
| 검색용 별칭 | `site.js` | `keywords`의 PMID별 키워드 |
| 사진과 캡션 | `assets`, `lab-life.html`, `site.js` | 같은 이름으로 이미지 교체 또는 `life-photos`과 `photos` 수정 |
| 공통 메뉴와 하단 | 모든 HTML 파일 | `mast`와 `footer` |
| 연락처 | `join.html`, `index.html`, `site.js` | 지도, 메일 링크, 구조화 데이터와 문의 예시 |
| 글꼴, 색상, 화면 폭별 레이아웃 | `style.css`, `explore.css`, `layout.css` | 공통 스타일, 학생 체험, 페이지별 디자인 순으로 적용 |

HTML 요소의 영문은 태그 안에, 국문은 `data-ko`에 있습니다. 연구 설명을 비롯한 자바스크립트 문구는 영문, 국문 순서입니다. 한글은 페이지에서 쓰는 글자 위주로 경량화했습니다. 새로 추가한 글자가 포함되지 않으면 기기의 기본 한글 글꼴이 표시됩니다.

### PubMed 논문 자동 갱신

[PubMed 목록 미리보기](https://github.com/thewielab/thewielab.github.io/actions/workflows/pubmed-preview.yml)에서 **Run workflow**를 누르고 `main`으로 실행합니다. 완료된 실행의 요약에서 추가·변경·제외된 PMID를 확인하고 **Artifacts** 아래의 **Wie-Lab-PubMed**를 내려받을 수 있습니다. 검토용 파일은 14일 동안 보관합니다.

미리보기는 저장소 읽기 권한만 사용합니다. 현재 예약 실행과 자동 공개는 꺼져 있습니다. 검토를 마친 뒤 압축 파일에 들어 있는 `papers.js`를 저장소 최상위에 반영하면 [전체 논문 목록](https://thewielab.github.io/publications.html?lang=ko)이 갱신됩니다.

- [PubMed 저자 검색](https://pubmed.ncbi.nlm.nih.gov/?term=%28Wie%2C+Jinhong%5BFAU%5D+OR+ORCID+0000-0002-1095-8867%5BAUID%5D%29+NOT+Published+Erratum%5BPT%5D)에 사용한 위진홍 교수의 영문 성명과 ORCID를 기준으로 NCBI ESearch와 EFetch에서 서지정보를 가져옵니다. 저자 이니셜만으로는 새 논문을 추가하지 않습니다.
- `Published Erratum`, `ErratumFor`, 정정문 제목 등을 확인해 정정 공지를 제외합니다. 정정 공지가 연결된 원논문은 유지합니다. PMID와 DOI로 중복을 확인합니다.
- 검토를 마친 기존 서지정보와 주제는 유지합니다. 새 논문은 제목에 따라 주제를 배정하고, 이후 권·호, 쪽수, DOI가 확정되면 갱신합니다. 주제 코드는 `organelle`, `channels`, `neuro`, `materials`, `cancer`, `other` 중 하나입니다. `papers.js`에서 `topic`을 바꾸면 이후에도 그 분류를 사용합니다.
- 논문 정보가 바뀌거나 새 달에 처음 조회에 성공하면 `papers.js`에 저장합니다. 목록의 기준 월은 한국시간입니다. PubMed 요청이 실패하거나 결과가 불완전하면 이전 목록이 계속 표시됩니다. 홈페이지 방문자가 PubMed에 직접 접속할 필요는 없습니다.
- 첫 화면에서 소개하는 논문은 `index.html`의 `featured-paper`와 주변 링크에서 변경합니다. 논문 페이지의 대표 논문과 두 언어의 연구 요약은 `site.js`의 `highlights`에서 직접 선택합니다. 전체 목록의 검색, 연도 필터와 RIS 내보내기는 새 논문에도 적용됩니다.

로컬에서 Python 3.10 이상으로 저장소의 최상위 폴더에서 실행할 수 있습니다. 첫 명령은 오프라인 테스트이며 두 번째 명령은 파일을 바꾸지 않고 실제 PubMed 결과를 대조합니다.

```sh
python3 -m unittest discover -s .github -v
python3 .github/sync_pubmed.py --dry-run
```

변경 내용을 확인한 뒤 `python3 .github/sync_pubmed.py`를 실행하면 로컬의 `papers.js`에 반영됩니다. 이 파일을 `main`에 커밋하면 홈페이지가 갱신됩니다.

### 연구 이야기와 이온채널 체험

- 연구 이야기는 위진홍 교수와 공동 연구진의 연구를 바탕으로 작성했습니다. 리소좀 칼륨 채널은 [Wie 외, 2021](https://pubmed.ncbi.nlm.nih.gov/33505021/), 막 지질에 의한 TRPML 활성화 모형은 [Hirschi 외, 2017](https://pubmed.ncbi.nlm.nih.gov/29019979/), 신경세포에서 UNC80의 위치는 [Wie 외, 2020](https://pubmed.ncbi.nlm.nih.gov/32620897/), 생체재료에 따른 세포 신호는 [Seo 외, 2026](https://pubmed.ncbi.nlm.nih.gov/43176482/)을 참조하세요.
- 이온채널 체험은 세포막을 사이에 둔 단일 이온의 흐름을 보여 주는 교육용 선형 모형입니다. 전압은 세포 안쪽에서 바깥쪽 전위를 뺀 값이며, 양전하가 밖으로 나가면 전류가 양수입니다. 채널이 열리면 전류(pA)는 전도도(pS) × (막전압 − 역전전위)(mV) ÷ 1,000입니다. 닫히면 전류는 0입니다.
- 전도도와 역전전위는 설명을 위해 선택한 예시 값입니다. 실제 리소좀 전류는 [논문 그림 1b–c](https://pmc.ncbi.nlm.nih.gov/articles/PMC7979525/)에서 확인할 수 있습니다.

### 세포소기관 지도와 학생 체험

- [세포소기관 지도](https://thewielab.github.io/virtual-lab.html?lang=ko#explore-organelles)의 위치와 모양은 교육용 개념도입니다. 점선은 기능적 관계를 뜻합니다. 구조와 연결에 관한 두 언어의 설명과 PubMed 번호는 `explore.js`의 `structures`와 `routes`에서 관리합니다. `papers.js`에 실린 위진홍 교수 참여 논문은 배경 문헌과 구분합니다.
- [가상 현미경](https://thewielab.github.io/virtual-lab.html?lang=ko#virtual-microscopy)은 `assets/mitochondria-pair.webp`의 왼쪽 HT와 오른쪽 Mito-BFP를 같은 화면 좌표에서 보여 줍니다. 각 826 × 720픽셀, 표시된 5 µm 눈금은 약 54픽셀입니다. 교육용 2차원 길이는 각 선분의 픽셀 거리를 더해 5/54를 곱한 근삿값입니다. 화면 배율은 계산에 영향을 주지 않습니다. 예시 선은 연습용으로 정한 한 구간입니다. 사진 교체 시 영상 정렬, 눈금, 예시 좌표를 다시 확인하세요.
- 사용자가 그린 선과 그 길이는 페이지를 벗어나면 사라질 수 있습니다. 측정표는 사용자의 기기에서 CSV로 저장하며 서버로 보내지 않습니다.
- [첫 연구 프로젝트](https://thewielab.github.io/join.html?lang=ko#first-project)는 학생 안내 안의 4주 체험 예시입니다. 일정과 문구는 `join.html`의 `first-project`에서 수정합니다. 세 기능의 화면 스타일은 `explore.css`에 있습니다.

## 자료 출처와 범위

- 연구실 명칭, 연구 방향, 사진과 소속은 [기존 홈페이지](https://sites.google.com/view/wielab/), [연구 분야](https://sites.google.com/view/wielab/research), [교수 소개](https://sites.google.com/view/wielab/professor), [구성원](https://sites.google.com/view/wielab/members), [오시는 길](https://sites.google.com/view/wielab/location)에서 확인했습니다.
- [기존 논문 목록](https://sites.google.com/view/wielab/publications)과 대조한 PubMed 등재 논문을 수록했습니다. 연구실 개설 전 위진홍 교수의 연구와 공동 연구도 포함합니다. 자동 갱신 도입 시점에 확인한 24편을 기준으로 새 논문을 추가합니다. 다른 분야의 논문은 기존 목록에서 볼 수 있습니다.
- 2025년 대한생리학회 [KJPP 우수논문상 종설 부문](https://www.koreaphysiology.org/index.php?gt=com/com01&bt=1&key=468&handler=read)을 해당 논문에 연결했습니다.
- 배경 문헌은 각 설명에서 연구실의 논문과 구분했습니다. 외부 연구진의 논문은 PMID 27213518, 30540949, 32703809, 24923787입니다.
- 세포 속 관찰은 The Wie Lab의 현미경 사진과 영상입니다. HT와 Mito-BFP는 같은 시야입니다. 두 영상을 순서대로 한 프레임씩 짝지어 나란히 배치했습니다. ER은 별도 시야입니다. 웹용 영상은 해상도와 압축 형식을 조정했고 원래 재생 길이와 프레임 수를 유지했습니다.
- 첫 화면과 연구 분야의 삽화는 과학적 개념을 설명하기 위해 생성한 일러스트입니다. 실험 영상이나 구조 분석 자료로 사용하지 마세요. 실제 인물, 연구실, 교내 사진과 지도는 기존 홈페이지에 게시된 자료입니다.
- 웹 글꼴은 DM Sans, Newsreader, Noto Sans KR이며 각 라이선스는 `assets/fonts` 폴더에 포함되어 있습니다. 글꼴과 이미지 모두 이 저장소에서 직접 로드됩니다.
