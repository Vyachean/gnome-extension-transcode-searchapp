# Layout-aware App Search

[English / All languages](../../README.md) · 한국어

키보드 배열을 전환하지 않고 GNOME 활동 개요에서 앱을 검색하세요. 작은 오타도 처리할 수 있습니다.

**GNOME Shell 51** · [GitHub Releases](https://github.com/Vyachean/gnome-extension-transcode-searchapp/releases/latest)

## 기능

예를 들어 앱 이름이 ‘계산기’라면 오타인 `계상기`로도 찾을 수 있습니다. 한글 입력기의 문자 조합 자체는 키보드 배열 변환 대상이 아닙니다. GNOME 기본 검색 결과가 우선합니다. 배열 변환과 오타 교정은 각각 끌 수 있습니다. 설정은 시스템 언어를 따릅니다. 실행 중 외부 JavaScript 라이브러리나 백그라운드 서비스를 사용하지 않습니다.

## 호환성

GNOME Shell 51만 지원하며 v0.2.1은 Bluefin에서 테스트했습니다. 표준 XKB 배열과 미국 영어 배열을 최대 세 가지로 변환하고 단어당 한 번 편집합니다. 음역, 사용자 정의 배열, 입력기 문자 조합은 지원하지 않습니다.

## 설치

sudo 없이 데스크톱 사용자로 실행하세요. Bash, jq, flock, unzip, GNU coreutils, curl, GLib 스키마 도구와 GNOME 확장 도구가 필요합니다. 원본 Transcode App Search 또는 GNOME Fuzzy App Search가 있다면 같은 검색을 변경하므로 비활성화하고 다시 로그인하세요.

1. 안정 릴리스에서 스크립트를 다운로드합니다.

```bash
curl -q -fLsS --proto '=https' --proto-redir '=https' --max-time 60 -o "$HOME/transcode-appsearch-update.sh.download" https://github.com/Vyachean/gnome-extension-transcode-searchapp/releases/latest/download/transcode-appsearch-update.sh && mv -- "$HOME/transcode-appsearch-update.sh.download" "$HOME/transcode-appsearch-update.sh"
```

2. 설치하기 전에 스크립트를 검토합니다. ([Source](../../transcode-appsearch-update.sh))

```bash
bash "$HOME/transcode-appsearch-update.sh" install
```

3. 로그아웃 후 다시 로그인하여 확장을 활성화합니다.

```bash
gnome-extensions enable transcode-appsearch@vyachean.github.io
```

## 설정

```bash
gnome-extensions prefs transcode-appsearch@vyachean.github.io
```

두 기능은 기본적으로 활성화되며 변경 사항은 즉시 적용됩니다. 업데이트 확인은 요청할 때만 GitHub에 연결하며 아무것도 설치하지 않습니다.

## 업데이트 및 제거

v0.1.0에서 업데이트할 때는 먼저 위 명령으로 새 스크립트를 받으세요. 필요한 작업만 실행하세요.

- 확인: `bash "$HOME/transcode-appsearch-update.sh" check`
- 업데이트: `bash "$HOME/transcode-appsearch-update.sh" update`
- 이전 버전으로 되돌리기: `bash "$HOME/transcode-appsearch-update.sh" rollback`
- 제거: `bash "$HOME/transcode-appsearch-update.sh" uninstall`

업데이트 또는 롤백 후 다시 로그인하세요. 활성화 상태와 이전 복사본 하나를 유지합니다. 기본적으로 안정 릴리스를 선택합니다. SHA-256은 무결성을 확인하며 독립적인 진위 검증은 아닙니다.

## 자세한 정보

[설치 및 복구 (English)](../installation.md) · [개발 (English)](../development.md) · [아키텍처 (English)](../architecture.md) · [현지화 (English)](../localization.md) · [Extstream](https://github.com/Vyachean/extstream)

GitHub Releases가 유일한 배포 경로입니다. 포크와 번역은 AI의 도움으로 작성되었으며 번역은 원어민의 독립적인 검토를 거치지 않았습니다. 수정 제안을 환영합니다.

[Transcode App Search](https://github.com/statyan/gnome-extension-transcode-searchapp) · [GPL-2.0](../../LICENSE) · [Updater GPL-3.0-only](../../LICENSE.updater) · [XKB copyright](../../XKB-COPYRIGHT) · [Authors](../../AUTHORS.md)
