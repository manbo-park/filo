import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { initLiveUpdate } from '@/lib/liveUpdate';

// 네이티브 앱에서 새 웹 번들이 정상 부팅됐음을 알린다(웹에서는 no-op).
void initLiveUpdate();

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <App />
    </StrictMode>,
);
