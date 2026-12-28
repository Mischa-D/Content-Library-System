// known issue with tauri/Wry: linux might report locales that are invalid for browser code
if (navigator.language === 'C' || navigator.language === 'POSIX') {
  Object.defineProperties(navigator, {
    language: {
      configurable: true,
      get: () => 'en-US',
    },
    languages: {
      configurable: true,
      get: () => ['en-US'],
    },
  });
}