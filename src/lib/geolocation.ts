import { Capacitor } from '@capacitor/core';

/**
 * 웹(navigator.geolocation)과 네이티브(@capacitor/geolocation) 위치 API를 감싸는 어댑터.
 *
 * 네이티브 앱에서는 OS 권한 모델("앱 사용 중 허용")을 사용하므로 한 번 허용하면 유지된다.
 * (홈 화면 PWA에서 iOS가 세션마다 권한을 다시 묻던 문제를 해결)
 * 웹에서는 기존 브라우저 Geolocation API로 자동 폴백한다.
 */

/** 화면 코드가 사용하는 최소 위치 형태. 웹/네이티브 응답을 이 형태로 정규화한다. */
export interface GeoPosition {
    coords: {
        latitude: number;
        longitude: number;
        accuracy: number;
    };
}

const isNative = Capacitor.isNativePlatform();

const WATCH_OPTIONS = { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 };

/**
 * 위치 권한을 요청한다. 허용되면 true.
 * - 네이티브: OS 권한 다이얼로그(정밀/대략 위치)를 띄운다.
 * - 웹: getCurrentPosition 호출이 곧 권한 프롬프트 역할을 한다.
 */
export async function requestGeoPermission(): Promise<boolean> {
    if (isNative) {
        const { Geolocation } = await import('@capacitor/geolocation');
        try {
            const status = await Geolocation.requestPermissions();
            return status.location === 'granted' || status.coarseLocation === 'granted';
        } catch {
            return false;
        }
    }
    return new Promise((resolve) => {
        navigator.geolocation.getCurrentPosition(
            () => resolve(true),
            () => resolve(false),
        );
    });
}

/**
 * 위치를 지속적으로 감시한다. 정리 함수(Promise)를 반환한다.
 * 오류 콜백은 의도적으로 무시한다(기존 동작 유지 — 위치가 없으면 그냥 기록하지 않음).
 */
export async function watchGeoPosition(
    onPosition: (pos: GeoPosition) => void,
): Promise<() => void> {
    if (isNative) {
        const { Geolocation } = await import('@capacitor/geolocation');
        const id = await Geolocation.watchPosition(WATCH_OPTIONS, (pos) => {
            if (pos) {
                onPosition({
                    coords: {
                        latitude: pos.coords.latitude,
                        longitude: pos.coords.longitude,
                        accuracy: pos.coords.accuracy,
                    },
                });
            }
        });
        return () => {
            void Geolocation.clearWatch({ id });
        };
    }

    const webId = navigator.geolocation.watchPosition(
        (pos) => {
            onPosition({
                coords: {
                    latitude: pos.coords.latitude,
                    longitude: pos.coords.longitude,
                    accuracy: pos.coords.accuracy,
                },
            });
        },
        () => {},
        WATCH_OPTIONS,
    );
    return () => navigator.geolocation.clearWatch(webId);
}
