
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

  // ALL MARKET - Supabase Connection
  const supabaseReady = import(
    'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm'
  ).then(({ createClient }) => {
    window.supabaseClient = createClient(
      'https://znuavrwwqkdsqfelgokg.supabase.co',
      'sb_publishable_OgoWASHf7oOiCUrU_geozA_FvABbyom'
    );

    return window.supabaseClient;
  });

  // Registration and Login
  document.querySelectorAll('[data-demo-form]').forEach(form => {
    form.addEventListener('submit', async event => {
      event.preventDefault();

      const inputs = [...form.querySelectorAll('input')];
      const button = form.querySelector('button');

      try {
        button.disabled = true;
        const supabase = await supabaseReady;

        if (inputs.length === 3) {
          const [name, email, password] = inputs;

          const { error } = await supabase.auth.signUp({
            email: email.value.trim(),
            password: password.value,
            options: {
              data: { display_name: name.value.trim() },
              emailRedirectTo: window.location.origin + '/login.html'
            }
          });

          if (error) throw error;

          alert('Pendaftaran berhasil! Periksa email untuk verifikasi.');
        } else if (inputs.length === 2) {
          const [email, password] = inputs;

          const { error } = await supabase.auth.signInWithPassword({
            email: email.value.trim(),
            password: password.value
          });

          if (error) throw error;

          alert('Login berhasil!');
          window.location.href = 'marketplace.html';
        } else {
          throw new Error('Form tidak dikenali.');
        }

        form.reset();

      } catch (error) {
        alert(error.message);
      } finally {
        button.disabled = false;
      }
    });
  });
});
