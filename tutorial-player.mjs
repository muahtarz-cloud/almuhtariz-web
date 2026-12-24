for (const link of document.querySelectorAll('a[data-video]')) {
  link.addEventListener('click', event => {
    const id = link.dataset.video;
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || !/^[\w-]{11}$/.test(id)) return;
    event.preventDefault();
    const frame = document.createElement('iframe');
    frame.title = link.querySelector('img').alt;
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0';
    const box = document.createElement('div');
    box.className = 'clip';
    box.append(frame);
    link.replaceWith(box);
    frame.focus();
  });
}
