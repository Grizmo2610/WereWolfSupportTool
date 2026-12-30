import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'io.github.grizmo2610.werewolf',
  appName: 'Werewolf',
  webDir: 'dist-app',
  backgroundColor: '#05070b',
  android: { minWebViewVersion: 111, minHuaweiWebViewVersion: 111 },
  server: { errorPath: 'webview-update.html' },
  plugins: {
    App: { disableBackButtonHandler: true },
    SystemBars: { style: 'DARK' },
  },
}

export default config
