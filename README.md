# PICKIP Web

PICKIP 웹 클라이언트의 독립 프로젝트입니다. React, TypeScript, Vite로 시작합니다.

## 실행

Node.js 24 LTS를 사용합니다. `.nvmrc`에 버전을 표시했습니다.

```bash
npm ci
npm run dev
```

`npm run check`로 lint, 화면 테스트, TypeScript 검사와 프로덕션 빌드를 확인합니다. 로컬 개발 서버는 `vite.config.ts`에서 `/api`를 `http://localhost:8080`으로 전달합니다.

## 배포

프로덕션 웹 주소는 `https://pickip-web.vercel.app`입니다. Vercel은 Git 연동으로 `main`의 변경을 자동 배포합니다. PR은 기존 GitHub Actions의 `npm run check`를 통과해야 합니다. `vercel.json`은 SPA 직접 접근을 `index.html`로 보내고 `/api/*`를 Google Cloud VM의 API로 전달합니다. API 응답은 Vercel에 캐시하지 않습니다.

Vercel 프로젝트의 프레임워크는 Vite, 빌드 명령은 `npm run build`, 출력 디렉터리는 `dist`, Node.js는 24입니다. 프런트엔드에 카카오 비밀키를 넣지 않습니다. 백엔드 VM의 `WEB_HOST`는 프로덕션 Vercel 호스트로 설정해야 로그인 복귀 URI와 요청 출처 검증이 일치합니다. PR별 미리보기 주소는 별도 OAuth 허용 목록이 없으므로 실제 로그인 검증에 사용하지 않습니다.

루트 `Dockerfile`과 `deploy/nginx.conf`는 이전 VM 웹 배포의 기록입니다. 현재 운영 웹 배포에는 사용하지 않습니다.

## 구조

```text
src/
  app/       앱 진입점과 전역 설정
  pages/     화면 단위 구성
  shared/    여러 기능에서 함께 쓰는 UI·자산·도구
```

기능이 생기면 `src/features/<기능명>` 안에 해당 기능의 API, 상태, 화면 조각을 함께 둡니다. 아직 없는 기능의 빈 디렉터리는 만들지 않습니다. 페이지는 필요한 feature를 조합하고, feature는 다른 feature의 내부 파일을 직접 가져오지 않습니다.

디자인 원본은 `pickip-design`에 있습니다. 로그인·플랫폼 연결·수집 규칙·보관함은 백엔드 API에 연결되어 있습니다. 인증과 연결 설정은 [docs/integration.md](docs/integration.md)에서 관리합니다.

랜딩·앱 다운로드 안내와 첫 설정 흐름은 [시작 가이드 문서](docs/onboarding.md)에서 관리합니다.
