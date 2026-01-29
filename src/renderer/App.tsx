import { TrayPopup } from './components/TrayPopup';
import { SettingsWindow } from './components/SettingsWindow';
import { BreakOverlay } from './components/BreakOverlay';
import { PreBreakNotification } from './components/PreBreakNotification';

/**
 * Determines which component to render based on URL hash.
 * The main process sets window location hash to indicate window type.
 *
 * Examples:
 *   #/tray
 *   #/settings
 *   #/overlay
 *   #/prebreak
 */
function getWindowType(): string {
  // hash is like "#/settings" or "#/overlay"
  const hash = window.location.hash;
  if (hash.startsWith('#/')) {
    return hash.slice(2); // Remove "#/"
  }
  return 'tray';
}

export function App() {
  const windowType = getWindowType();

  switch (windowType) {
    case 'settings':
      return <SettingsWindow />;
    case 'overlay':
      return <BreakOverlay />;
    case 'prebreak':
      return <PreBreakNotification />;
    case 'tray':
    default:
      return <TrayPopup />;
  }
}
