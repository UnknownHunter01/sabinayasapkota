document.addEventListener('DOMContentLoaded', () => {
  const headerToggle = document.querySelector('.header-toggle');
  const header = document.querySelector('#header');

  if (!headerToggle || !header) return;

  function toggleHeader() {
    header.classList.toggle('header-show');
    headerToggle.classList.toggle('bi-list');
    headerToggle.classList.toggle('bi-x');
  }

  headerToggle.addEventListener('click', toggleHeader);

  document.querySelectorAll('#navmenu a').forEach(link => {
    link.addEventListener('click', () => {
      if (header.classList.contains('header-show')) {
        toggleHeader();
      }
    });
  });
});
