const intro = document.getElementById('intro');
const trailer = document.getElementById('trailer');
const video = document.getElementById('video');
const prebookSurface = document.getElementById('prebook-surface');

function showPrebookSurface() {
  if (trailer) {
    trailer.hidden = true;
    trailer.style.display = 'none';
  }
  if (video) {
    video.pause();
  }
  if (prebookSurface) {
    prebookSurface.hidden = false;
    prebookSurface.style.display = 'flex';
  }
}

function enableSoundOnInteraction() {
  if (!video) return;
  video.muted = false;
  video.play().catch(() => {});
}

function playVideo() {
  if (!video) {
    showPrebookSurface();
    return;
  }

  video.muted = false;
  video.play().catch(() => {
    // Browsers often block unmuted autoplay until a user gesture occurs
    video.muted = true;
    video.play().catch(() => {
      showPrebookSurface();
    });

    window.addEventListener('pointerdown', enableSoundOnInteraction, { once: true });
    window.addEventListener('keydown', enableSoundOnInteraction, { once: true });
  });
}

window.showTrailer = function () {
  if (!trailer || !trailer.hidden) return;
  trailer.hidden = false;
  if (intro) {
    intro.classList.add('done');
    intro.style.display = 'none';
  }
  playVideo();
};

if (video) {
  video.addEventListener('click', enableSoundOnInteraction);
  video.addEventListener('ended', showPrebookSurface);
  video.addEventListener('error', showPrebookSurface);
}
