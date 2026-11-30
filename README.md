# ODD BEADS
- `index.html` : 오드비즈 구매사이트 첫 화면 (ENTER PLAZA 버튼 → 입장 연출 → `plaza.html`)
- `plaza.html` : 3D 광장 (비즈 줍기 · 가게 8곳 · 샵 연동). 이전 레고풍 버전은 `plaza_lego.html`
- `emotion-mix.html` : 이전 첫 화면(EMOTION MIX)

## 로컬 확인
```bash
python3 -m http.server 4173
```
브라우저에서 `http://localhost:4173/`을 열면 됩니다.

## HTTPS 배포
이 프로젝트는 별도 빌드가 필요 없는 정적 웹사이트입니다. 폴더 전체를 정적 호스팅의 루트로 업로드하면 됩니다.
- 루트 파일과 `assets/`, `vendor/` 폴더를 함께 배포해야 합니다.
- 광장과 커스텀 샵의 브라우저 저장소 연동은 동일한 도메인 기준으로 동작합니다.
- GitHub Pages 배포 워크플로우는 `.github/workflows/pages.yml`에 포함되어 있습니다.

GitHub 저장소의 **Settings → Pages → Build and deployment → Source: GitHub Actions**로 설정한 뒤 `main` 브랜치에 파일을 올리면 HTTPS 주소가 생성됩니다.
