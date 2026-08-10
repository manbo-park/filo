import { Capacitor } from '@capacitor/core';

/**
 * Capgo 라이브 업데이트(OTA) 초기화.
 *
 * 네이티브 앱에서만 동작한다. 새 웹 번들이 정상 부팅되었음을 알려(notifyAppReady)
 * appReadyTimeout 내 롤백을 방지한다. 이 호출이 없으면 갱신 번들이 실패로 간주되어
 * 이전 번들로 되돌아간다.
 *
 * 실제 갱신 다운로드/적용은 capacitor.config.ts의 CapacitorUpdater(autoUpdate) 설정과
 * Capgo 채널 구성으로 자동 처리된다. docs/native-app.md 참고.
 */
export async function initLiveUpdate(): Promise<void> {
    if (!Capacitor.isNativePlatform()) return;
    try {
        const { CapacitorUpdater } = await import('@capgo/capacitor-updater');
        await CapacitorUpdater.notifyAppReady();
    } catch (err) {
        // 업데이터 플러그인이 없거나 초기화에 실패해도 앱 실행 자체는 막지 않는다.
        console.error('라이브 업데이트 초기화 실패', err);
    }
}
