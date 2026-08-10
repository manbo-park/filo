import type { CapacitorConfig } from '@capacitor/cli';

// 네이티브 껍데기 설정.
// - webDir: `npm run build` 결과물(dist)을 앱에 번들해 오프라인 동작을 보장한다.
// - CapacitorUpdater(Capgo): 스토어 심사 없이 웹 번들을 OTA로 갱신한다. (라이브 업데이트)
//   autoUpdate 채널/서버 설정은 `npx @capgo/cli init` 이후 자동 주입되거나,
//   자체 호스팅 시 아래 updateUrl/statsUrl 등을 채운다. docs/native-app.md 참고.
const config: CapacitorConfig = {
    appId: 'app.filo.logbook',
    appName: 'filo',
    webDir: 'dist',
    plugins: {
        CapacitorUpdater: {
            // 부팅 시 최신 번들을 자동으로 내려받아 다음 실행에 반영한다.
            autoUpdate: true,
            // notifyAppReady() 호출 없이 이 시간이 지나면 이전 번들로 롤백한다(부팅 실패 방지).
            appReadyTimeout: 10000,
            // JS만 바뀐 갱신은 앱 재시작 없이 즉시 반영 시도.
            directUpdate: true,
        },
    },
};

export default config;
