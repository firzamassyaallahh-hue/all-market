
document.addEventListener('DOMContentLoaded', () => {
  // Mobile navigation
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.topbar nav');

  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      nav.classList.toggle('open');
    });
  }

  // Marketplace search and category filter
  const search = document.querySelector('#listing-search');
  const cards = [...document.querySelectorAll('.product-card')];
  const filters = [...document.querySelectorAll('[data-filter]')];

  let active = 'All';

  function applyFilter() {
    const query = (search?.value || '').trim().toLowerCase();

    cards.forEach(card => {
      const category = card.dataset.category || 'Other';
      const text = card.innerText.toLowerCase();

      const matchesCategory =
        active === 'All' || active === category;

      const matchesSearch = text.includes(query);

      card.classList.toggle(
        'hidden',
        !(matchesCategory && matchesSearch)
      );
    });
  }

  filters.forEach(button => {
    button.addEventListener('click', () => {
      filters.forEach(item => item.classList.remove('active'));

      button.classList.add('active');
      active = button.dataset.filter;

      applyFilter();
    });
  });

  if (search) {
    search.addEventListener('input', applyFilter);
  }

  // Demo forms
  document.querySelectorAll('[data-demo-form]').forEach(form => {
    form.addEventListener('submit', event => {
      event.preventDefault();

      alert(
        'Ini masih prototype ALL MARKET. ' +
        'Login dan database belum diaktifkan.'
      );
    });
  });
});
