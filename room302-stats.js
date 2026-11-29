(function () {
  if (location.origin !== 'https://zhuochenli1114-a11y.github.io' || window.self !== window.top ||
      navigator.doNotTrack === '1' || navigator.globalPrivacyControl || navigator.webdriver) return;

  // Preserve the tracking preference saved by earlier versions of the website.
  try {
    if (location.hash === '#toggle-goatcounter') {
      if (localStorage.getItem('skipgc') === 't') localStorage.removeItem('skipgc');
      else localStorage.setItem('skipgc', 't');
    }
    if (localStorage.getItem('skipgc') === 't') return;
  } catch { /* The visit can still be counted when browser storage is unavailable. */ }
  const counted = new Set();
  // Send only the public page path and the two explicitly supported interactions.
  function countInUmami(metric) {
    const payload = {
      website: '79cb8af1-06dd-49f9-af9c-579e45d8d6d2',
      hostname: location.hostname,
      url: location.pathname,
      language: navigator.language,
      screen: window.screen.width + 'x' + window.screen.height
    };
    if (metric === 'film') payload.name = '播放动画';
    if (metric === 'game') payload.name = '进入游戏';
    fetch('https://gateway.umami.is/api/send', {
      method: 'POST', headers: {'Content-Type':'application/json'},
      credentials: 'omit', referrerPolicy: 'no-referrer', keepalive: true,
      body: JSON.stringify({type:'event', payload})
    }).catch(() => {});
  }
  function count(metric) {
    if (counted.has(metric)) return;
    counted.add(metric);
    countInUmami(metric);
  }
  function visitWhenVisible() {
    if (document.visibilityState !== 'visible') return;
    count('visit');
    document.removeEventListener('visibilitychange',visitWhenVisible);
  }
  document.addEventListener('visibilitychange',visitWhenVisible);
  visitWhenVisible();
  window.addEventListener('room302-exploring', () => count('game'));
  document.addEventListener('playing', e => {
    if (e.target.id === 'animation-video') count('film');
  }, true);
})();
