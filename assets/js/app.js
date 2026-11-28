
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

    // ALL MARKET - Real Registration
  document.querySelectorAll('[data-demo-form]').forEach(form => {
    form.addEventListener('submit', async event => {
      event.preventDefault();

      const inputs = [...form.querySelectorAll('input')];

      if (inputs.length !== 3) {
        alert('Login akan kita aktifkan setelah pendaftaran.');
        return;
      }

      const [name, email, password] = inputs;
      const button = form.querySelector('button');

      try {
        button.disabled = true;
        button.textContent = 'Creating account...';

        let attempts = 0;
        while (!window.supabaseClient && attempts < 50) {
          await new Promise(resolve => setTimeout(resolve, 100));
          attempts++;
        }

        if (!window.supabaseClient) {
          throw new Error('Koneksi database belum siap.');
        }

        const { data, error } =
          await window.supabaseClient.auth.signUp({
            email: email.value.trim(),
            password: password.value,
            options: {
              data: {
                display_name: name.value.trim()
              },
              emailRedirectTo: window.location.origin + '/login.html'
            }
          });

        if (error) throw error;

        alert(
          data.session
            ? 'Akun berhasil dibuat!'
            : 'Pendaftaran berhasil! Silakan cek email untuk verifikasi.'
        );

        form.reset();

      } catch (error) {
        alert(error.message);
      } finally {
        button.disabled = false;
        button.textContent = 'Create account';
      }
    });
  });
// ALL MARKET - Supabase Connection
(async () => {
  const SUPABASE_URL = 'https://znuavrwwqkdsqfelgokg.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_OgoWASHf7oOiCUrU_geozA_FvABbyom';

  try {
    const { createClient } = await import(
      'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm'
    );

    window.supabaseClient = createClient(
      SUPABASE_URL,
      SUPABASE_KEY
    );

    console.log('ALL MARKET: Supabase connected!');
  } catch (error) {
    console.error('Supabase connection failed:', error);
  }
})();
