(async function preloadCaseImages() {
 const caseContent = document.querySelector('main.case-photo-page');
 if (!caseContent) return;
 const images = [...caseContent.querySelectorAll('.case-photo-stack img')];
 const halfway = Math.ceil(images.length / 2);
 const continueLoading = images.length > halfway && new Promise(resolve => {
  function checkProgress() {
   const bounds = caseContent.getBoundingClientRect();
   const scrollableHeight = bounds.height - window.innerHeight;
   if (bounds.top >= 0 || -bounds.top < scrollableHeight * 0.3) return;
   window.removeEventListener('scroll', checkProgress);
   resolve();
  }
  window.addEventListener('scroll', checkProgress, {passive: true});
  checkProgress();
 });

 for (const [index, image] of images.entries()) {
  if (index === halfway) await continueLoading;
  image.loading = 'eager';
  try {
   await image.decode();
  } catch {
   // A missing image should not stop the rest of the queue.
  }
 }
})();
