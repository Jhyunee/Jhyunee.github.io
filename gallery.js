// Arrow buttons move a film strip; clicking a photo opens it full size.
document.querySelectorAll('.roll').forEach(roll => {
  const film = roll.querySelector('.film'), buttons = roll.querySelectorAll('.roll-nav button');
  const update = () => {
    buttons[0].disabled = film.scrollLeft < 2;
    buttons[1].disabled = film.scrollLeft + film.clientWidth > film.scrollWidth - 2;
  };
  buttons.forEach(b => b.addEventListener('click', () => {
    film.scrollBy({ left: b.dataset.step * film.clientWidth * .7, behavior: 'smooth' });
  }));
  film.addEventListener('scroll', update);
  addEventListener('resize', update);
  update();
});

const viewer = document.querySelector('.viewer');
document.addEventListener('click', e => {
  const photo = e.target.closest('button.shot');
  if (photo) {
    const img = photo.querySelector('img');
    viewer.querySelector('img').src = img.src;
    viewer.querySelector('img').alt = img.alt;
    viewer.querySelector('p').textContent = photo.closest('li').querySelector('p').innerText.replace('\n', '  ');
    viewer.classList.toggle('mouse', e.detail > 0); // detail is 0 when opened from the keyboard
    viewer.showModal();
  } else if (viewer.open && !e.target.closest('.viewer img')) viewer.close();
});

// After a mouse click, leave no focus outline behind when the photo closes.
viewer.addEventListener('close', () => { if (viewer.classList.contains('mouse')) document.activeElement.blur(); });

// If a photo fails to load, fetch it again, up to three times.
document.querySelectorAll('.shot img').forEach(img => {
  const src = img.src;
  let tries = 0;
  const retry = () => { if (tries < 3) setTimeout(() => { img.src = src + '&retry=' + ++tries; }, 800 * (tries + 1)); };
  img.addEventListener('error', retry);
  if (img.complete && !img.naturalWidth) retry();
});
