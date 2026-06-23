export class InjectionScript {
  static getAutoInjectionScript(): string {
    return `
(function() {
  const script = document.createElement('script');
  script.src = 'https://cdn.taptap.com/debugger-sdk/latest.js';
  script.onload = function() {
    if (window.TapTapDebuggerSDK) {
      const sdk = new window.TapTapDebuggerSDK();
      sdk.init({ autoStart: true });
      window.__TAP_DEBUGGER_SDK__ = sdk;
    }
  };
  document.head.appendChild(script);
})();
`;
  }

  static getManualInjectionScript(): string {
    return `
const sdk = new TapTapDebuggerSDK();
sdk.init({
  port: 9527,
  autoStart: false
});

document.addEventListener('debugger:connect', function() {
  sdk.startCollecting();
});
`;
  }

  static getConditionalInjectionScript(condition: string): string {
    return `
(function() {
  if (${condition}) {
    const sdk = new TapTapDebuggerSDK();
    sdk.init({ autoStart: true });
    window.__TAP_DEBUGGER_SDK__ = sdk;
  }
})();
`;
  }
}