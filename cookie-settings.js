(() => {
 const key = 'portfolio-analytics-consent';
 const version = 2;
 const banner = document.querySelector('.cookie-notice');
 const settings = document.querySelector('[data-cookie-settings]');
 if (!banner || !settings) return;
 window.portfolioConsentVersion = version;

 function storedChoice() {
  try {
   const record = JSON.parse(localStorage.getItem(key));
   if (record?.choice === 'decline') return 'decline';
   return record?.version === version && record.choice === 'allow'
    ? record.choice : null;
  } catch {
   return null;
  }
 }

 let choice = storedChoice();
 window.portfolioAnalyticsAllowed = () => choice === 'allow';
 banner.hidden = choice !== null;
 settings.hidden = false;
 settings.addEventListener('click', () => {
  banner.hidden = false;
  banner.querySelector('button').focus();
 });

 function applyChoice(next) {
  const wasAllowed = choice === 'allow';
  choice = next;
  banner.hidden = choice !== null;
  if (wasAllowed && choice !== 'allow' && window.portfolioMetrikaInstalled) {
   location.reload();
  } else if (!wasAllowed && choice === 'allow') {
   window.dispatchEvent(new Event('portfolio-analytics-allowed'));
  }
 }

 banner.addEventListener('click', event => {
  const button = event.target.closest('[data-cookie-choice]');
  if (!button) return;
  const next = button.dataset.cookieChoice;
  try {
   localStorage.setItem(key, JSON.stringify({version, choice: next, date: new Date().toISOString()}));
  } catch {
   // The choice can still apply to this page if browser storage is unavailable.
  }
  applyChoice(next);
  if (window.innerHeight > settings.getBoundingClientRect().top) settings.focus({preventScroll: true});
 });
 window.addEventListener('storage', event => {
  if (event.key === key || event.key === null) applyChoice(storedChoice());
 });
 window.addEventListener('pageshow', event => {
  if (event.persisted) applyChoice(storedChoice());
 });
})();
