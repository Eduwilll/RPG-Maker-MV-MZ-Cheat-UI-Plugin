# RPG Maker MV/MZ Cheat UI + 번역

<p align="left">
  <a href="https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin/releases">
    <img src="https://img.shields.io/github/v/release/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin" alt="GitHub Release" />
  </a>
  <a href="https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin/blob/main/LICENSE">
    <img src="https://img.shields.io/github/license/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin" alt="License" />
  </a>
  <a href="https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin/stargazers">
    <img src="https://img.shields.io/github/stars/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin?style=social" alt="GitHub Stars" />
  </a>
  <a href="https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin/network/members">
    <img src="https://img.shields.io/github/forks/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin" alt="GitHub Forks" />
  </a>
  <a href="https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin/issues">
    <img src="https://img.shields.io/github/issues/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin" alt="GitHub Issues" />
  </a>
  <a href="https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin/commits/main">
    <img src="https://img.shields.io/github/last-commit/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin" alt="GitHub Last Commit" />
  </a>
  <a href="https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin/pulls">
    <img src="https://img.shields.io/badge/PRs-welcome-brightgreen.svg" alt="PRs Welcome" />
  </a>
  <br/>
  <a href="https://deepwiki.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin">
    <img src="https://deepwiki.com/badge.svg" alt="Ask DeepWiki" />
  </a>
</p>

[English](README.md) · [Português (Brasil)](README_pt-br.md) · [Español](README_es.md) · [Français](README_fr.md) · [Deutsch](README_de.md) · [Русский](README_ru.md) · [Polski](README_pl.md) · [Türkçe](README_tr.md) · [简体中文](README_zh-cn.md) · [日本語](README_ja.md) · **한국어**

![General 오버레이와 라이브 미니맵이 표시된 RPG Maker MV/MZ Cheat Engine 배너](docs/public/images/covers/cover-github.png)

RPG Maker MV/MZ 게임을 위한 로컬 우선 치트 오버레이입니다. 실시간 데이터 편집,
인터랙티브 맵, 검색 가능한 대화 로그, 선택형 실시간 번역을 제공합니다.

표준 MV/MZ 게임과 [FOSSIL](https://github.com/FossilMZ/fossil-MV-MZ)로 부팅하는
MZ 게임에서 동작합니다. 오버레이는 게임의 NW.js 프로세스 안에서 실행되며, 외부
트레이너나 메모리 스캐너, 계정이 필요 없습니다.

**[문서](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/)** ·
**[설치](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/getting-started)** ·
**[기능](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/features/features)** ·
**[호환성](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/plugins/compatibility)** ·
**[변경 내역](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/meta/changelog)**

## 로컬 우선, 안전한 설계

- **내 PC에서 실행됩니다.** UI는 게임 프로세스의 일부입니다. 프로젝트 서버로
  데이터를 보내지 않으며 텔레메트리도 없습니다.
- **인터넷 없이 동작합니다.** **Offline** 에디션은 패널, 컴포넌트, 라이브러리,
  테마, 아이콘, 폰트를 포함한 전체 플러그인을 번들 없이 제공합니다. 네트워크를
  끊어도 치트 UI가 열립니다.
- **더 작은 Online 패키지.** **Online (cached)** 패키지는 다운로드가 훨씬
  작습니다. 고정된 의존성을 한 번 받아 SHA-256으로 검증한 뒤 오프라인으로
  실행됩니다.
- **번역은 선택 사항입니다.** 선택한 엔드포인트로만 텍스트를 보냅니다. 로컬
  LibreTranslate, Ollama, ezTrans는 내 PC에서 처리하고, 공개/클라우드 엔진은 번역을
  요청한 텍스트만 받습니다.
- **API 키는 브라우저 저장소에 남지 않습니다.** 번역 API 키는 데스크톱 설정
  파일의 별도 자격 증명 항목에 보관되며, 브라우저 세션에서는 메모리에만
  유지됩니다.
- **되돌릴 수 있는 설치.** 설치 프로그램이 원본 게임 파일을 백업하고 복원/제거를
  지원합니다. 데이터베이스 편집은 `data/*.json`을 덮어쓰지 않습니다.
- **자동 요청은 하나.** 시작할 때 GitHub에서 새 버전을 확인하며, 오프라인이면
  조용히 넘어갑니다.

[로컬·오프라인·개인정보 안내 →](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/local-and-offline)

## 빠른 시작

1. [Releases](https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin/releases)에서
   `RPGMakerCheatInstaller-v*-windows.zip`을 받습니다.
2. 설치 프로그램을 실행하고 게임 폴더를 선택한 뒤 **오프라인**(권장) 또는
   **온라인(캐시됨)**을 고르고 **설치**를 누릅니다.
3. 게임을 실행하고 **`Ctrl + C`**를 누릅니다.

설치 프로그램이 MV/MZ를 자동 감지하고 원본 파일을 백업하며 FOSSIL 게임도
처리합니다. 수동 설치 방법은 [설치 안내](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/getting-started)에
있습니다.

[설치 프로그램](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/installation/installer) ·
[MV 수동 설치](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/installation/install-mv) ·
[MZ 수동 설치](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/installation/install-mz) ·
[문제 해결](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/troubleshooting/troubleshooting)

## 한눈에 보기

- 골드, 스탯, 아이템, 액터, 적, 트룹, 스킬, 클래스, 스위치, 변수 실시간 편집.
- 앞면과 상세 뒷면을 가진 트레이딩 카드형 툴팁과 아이템/무기/방어구 유형 필터.
- 아트워크, 아이콘, 스탯, 특성, 상태를 보여주는 액터·적 프로필 시트.
- 인터랙티브 맵, 미니맵, 텔레포트, 저장 위치.
- 화자 초상화와 검색/내보내기를 지원하는 메시지 로그.
- 그림, 화면 효과, 오디오 채널, 게임 타이머 유틸리티.
- 영어, 브라질 포르투갈어, 스페인어, 프랑스어, 독일어, 러시아어, 폴란드어, 터키어, 중국어 간체, 일본어, 한국어 인터페이스(Appearance에서 전환). 설치 프로그램과 저장 편집기도 같은 언어를 사용하며, 설치할 때 플러그인 언어를 미리 선택할 수 있습니다.
- LibreTranslate, Ollama, ezTrans와 로컬 번역 뱅크를 지원하는 선택형 번역.

[전체 기능 보기 →](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/features/features)

## UI 샘플

<table>
  <tr>
    <td width="50%">
      <img src="docs/public/images/enemies-panel.png" alt="트룹 아트워크와 전투 액션">
      <br><sub>트룹 아트워크와 전투 액션</sub>
    </td>
    <td width="50%">
      <img src="docs/public/images/map-minimap-panel.png" alt="실시간 타일이 표시되는 인터랙티브 맵">
      <br><sub>실시간 타일이 표시되는 인터랙티브 맵</sub>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/public/images/message-log-panel.png" alt="검색 가능한 대화 기록">
      <br><sub>검색 가능한 대화 기록</sub>
    </td>
    <td width="50%">
      <img src="docs/public/images/actors-panel.png" alt="액터 및 파티 편집">
      <br><sub>액터 및 파티 편집</sub>
    </td>
  </tr>
</table>

## 문서

- [시작하기](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/getting-started)
- [로컬·오프라인·개인정보](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/local-and-offline)
- [기능 참조](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/features/features)
- [단축키](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/features/shortcuts)
- [번역](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/translation/translation-usage)
- [플러그인 호환성](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/plugins/compatibility)
- [문제 해결](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/troubleshooting/troubleshooting)
- [변경 내역](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/meta/changelog)
- [개발 및 테스트](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/development)

## 개발

UI는 Vue 2 + Vuetify로 만들었으며 에셋은 로컬에 번들됩니다. 기본 dev-sync는
편집 가능한 소스 모듈을 직접 실행하며, `--bundle-only`를 추가하면 생성된 번들을
테스트할 수 있습니다. 브라우저 미리보기, 빌드 및 테스트는
[개발 및 테스트](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/development)
문서에서 확인하세요.

## 크레딧

- **원본 플러그인**: [paramonos](https://github.com/paramonos/RPG-Maker-MV-MZ-Cheat-UI-Plugin)
- **번역 아이디어**: [sieucapoccho3717](https://github.com/sieucapoccho3717/RPG-Maker-MV-MZ-Cheat-UI-Plugin)
- **맵 이벤트 패널**: [Justype](https://github.com/Justype/RPG-Maker-MV-MZ-Cheat-UI-Plugin)
- **유지보수 및 확장**: [Eduwilll](https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin)

[MIT 라이선스](LICENSE)로 배포됩니다.

## 문제 신고 및 기능 요청

- **버그?** 게임, 엔진, 플러그인 목록과 로그를 포함해
  [버그 리포트](https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin/issues/new?template=bug_report.yml)를
  열어주세요.
- **아이디어?** 문제와 원하는 동작을 설명하는
  [기능 요청](https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin/issues/new?template=feature_request.yml)을
  열어주세요.
