// इंट्रो खत्म होने के बाद वीडियो
const intro = document.getElementById('intro');
const trailer = document.getElementById('trailer');
const video = document.getElementById('video');
const NEXT_SITE_URL = 'https://darkfantasygamepurchase.vercel.app';

function goToNextSite() {
  window.location.href = NEXT_SITE_URL;
}

function playVideo() {
  if (!video) return;
  video.muted = false;
  video.play().catch(() => {
    // ब्राउज़र बिना क्लिक के आवाज़ वाला वीडियो रोके तो म्यूट में चलाओ
    video.muted = true;
    video.play().catch(() => {
      goToNextSite();
    });
  });
}

window.showTrailer = function () {
  if (!trailer || !trailer.hidden) return;
  trailer.hidden = false;
  if (intro) intro.classList.add('done');
  playVideo();
};

if (video) {
  video.addEventListener('ended', goToNextSite);
  video.addEventListener('error', goToNextSite);
}
