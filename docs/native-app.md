# 네이티브 앱(Capacitor) + 라이브 업데이트 가이드

filo는 기존 React/Vite 코드를 그대로 쓰면서 **Capacitor**로 iOS/Android 네이티브 앱으로 감쌉니다.
목표는 두 가지입니다.

1. **위치 권한을 네이티브 방식으로** — 한 번 허용하면 유지됩니다. (홈 화면 PWA에서 iOS가 세션마다 위치 권한을 다시 묻던 문제 해결)
2. **앱스토어 배포 최소화** — 웹 번들(JS/CSS/화면)은 **Capgo 라이브 업데이트(OTA)** 로 즉시 갱신하고, 앱스토어 심사는 최초 등록과 네이티브 변경 시에만 거칩니다.

웹 배포(Vercel)는 그대로 유지됩니다. 네이티브 앱은 같은 웹 빌드 결과물(`dist/`)을 껍데기에 담을 뿐입니다.

---

## 구성 요소

| 파일 | 역할 |
| --- | --- |
| `capacitor.config.ts` | 앱 ID/이름, `webDir=dist`, CapacitorUpdater(OTA) 설정 |
| `src/lib/geolocation.ts` | 웹/네이티브 위치 API 어댑터 (`requestGeoPermission`, `watchGeoPosition`) |
| `src/lib/liveUpdate.ts` | 부팅 시 `notifyAppReady()` 호출 (롤백 방지) |
| `/ios`, `/android` | `npx cap add`로 생성되는 네이티브 프로젝트 (`.gitignore` 처리됨) |

> 네이티브 프로젝트 폴더는 `capacitor.config.ts`에서 재생성 가능하므로 저장소에 커밋하지 않습니다.
> 단, 아래 **권한 문자열**은 생성 후 직접 넣어야 합니다.

---

## 최초 셋업 (한 번만)

```bash
npm install

# 네이티브 프로젝트 생성
npx cap add ios       # macOS + Xcode 필요
npx cap add android   # Android Studio 필요
```

### 위치 권한 문자열 추가 (필수)

`npx cap add` 직후, 각 플랫폼에 위치 사용 설명을 넣어야 위치 기록이 동작합니다.

- **iOS** — `ios/App/App/Info.plist`
  ```xml
  <key>NSLocationWhenInUseUsageDescription</key>
  <string>촬영한 프레임에 촬영 위치를 기록하기 위해 위치 정보를 사용합니다.</string>
  ```
- **Android** — `android/app/src/main/AndroidManifest.xml` (`<manifest>` 내부)
  ```xml
  <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
  <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
  ```

---

## 개발 / 빌드 사이클

```bash
npm run cap:sync        # build 후 모든 네이티브 플랫폼에 동기화
npm run cap:ios         # build + sync + Xcode 열기
npm run cap:android     # build + sync + Android Studio 열기
```

Xcode / Android Studio에서 실기기·시뮬레이터로 실행하고 서명 후 스토어에 업로드합니다.

---

## 라이브 업데이트(OTA) — 앱스토어 없이 즉시 배포

웹 번들만 바뀐 경우(대부분의 버그 수정·기능 변경) 스토어 심사 없이 사용자 기기로 바로 내려보냅니다.

### Capgo 클라우드 (권장)

```bash
npx @capgo/cli init          # 계정/앱 등록, config에 채널 주입
npm run build
npx @capgo/cli bundle upload --channel production
```

- `capacitor.config.ts`의 `CapacitorUpdater.autoUpdate: true` 로 앱은 부팅 시 최신 번들을 확인·다운로드합니다.
- `src/lib/liveUpdate.ts`의 `notifyAppReady()`가 새 번들의 정상 부팅을 확인합니다. 실패 시(부팅 크래시 등) `appReadyTimeout` 후 이전 번들로 자동 롤백됩니다.

### 스토어 재심사가 필요한 경우

- 네이티브 플러그인 추가/버전 변경, 권한 항목 변경, 앱 아이콘/이름 등 네이티브 설정 변경
- Capacitor 메이저 업그레이드

> **주의(정책):** OTA로는 "웹 자산(JS/CSS/HTML) 갱신"만 하세요. 앱의 핵심 목적을 바꾸는 갱신은 Apple/Google 정책 위반이 될 수 있습니다. 버그 수정·UI 개선·기능 보강 용도로 사용합니다.

---

## 데이터 저장 (현재 범위)

데이터는 여전히 기기 로컬(IndexedDB/localStorage)에 저장됩니다. 네이티브 전환으로 "브라우저마다 따로"는 "앱 하나로" 합쳐지지만, **여러 기기 간 동기화는 별도 작업**입니다(백엔드/클라우드 필요). 이번 범위에서는 기존 내보내기/가져오기 백업을 유지합니다.
