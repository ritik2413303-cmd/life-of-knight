// इंट्रो खत्म होने के बाद वीडियो
const intro = document.getElementById('intro');
const trailer = document.getElementById('trailer');
const video = document.getElementById('video');
const soundBtn = document.getElementById('sound');
const skipBtn = document.getElementById('skip-video');
const endActions = document.getElementById('end-actions');

function playVideo() {
  endActions.hidden = true;
  skipBtn.hidden = false;
  video.muted = false;
  soundBtn.hidden = true;
  video.play().catch(() => {
    // ब्राउज़र बिना क्लिक के आवाज़ वाला वीडियो रोकता है
    video.muted = true;
    soundBtn.hidden = false;
    video.play().catch(() => { soundBtn.hidden = false; });
  });
}

function showButtons() {
  skipBtn.hidden = true;
  soundBtn.hidden = true;
  endActions.hidden = false;
}

window.showTrailer = function () {
  if (!trailer.hidden) return;
  trailer.hidden = false;
  intro.classList.add('done');
  playVideo();
};

soundBtn.addEventListener('click', () => {
  video.muted = false;
  video.play();
  soundBtn.hidden = true;
});
skipBtn.addEventListener('click', () => {
  video.pause();
  if (video.duration) video.currentTime = video.duration - 0.1;
  showButtons();
});
document.getElementById('again').addEventListener('click', () => {
  video.currentTime = 0;
  playVideo();
});
video.addEventListener('ended', showButtons);
video.addEventListener('error', showButtons);
