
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

      const matchesCategory = active === 'All' || active === category;
      const matchesSearch = text.includes(query);

      card.classList.toggle('hidden', !(matchesCategory && matchesSearch));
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

  // Supabase connection
  const supabaseReady = window.supabaseReady = import(
    'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm'
  ).then(({ createClient }) => {
    window.supabaseClient = createClient(
      'https://znuavrwwqkdsqfelgokg.supabase.co',
      'sb_publishable_OgoWASHf7oOiCUrU_geozA_FvABbyom'
    );

    return window.supabaseClient;
  });

  // Login and registration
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
          alert(
  'Akun ALL MARKET berhasil dibuat!\n\n' +
  'Silakan buka Gmail Anda dan cari email verifikasi dari ALL MARKET.\n\n' +
  'Klik tombol verifikasi di email tersebut agar akun Anda aktif.'
);

if (confirm('Ingin membuka Gmail sekarang?')) {
  window.open('https://mail.google.com/', '_blank');
}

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
  // Sell listing handler
  const sellForm = document.querySelector('#sellForm');

  if (sellForm) {
    sellForm.addEventListener('submit', async event => {
      event.preventDefault();

      const button = sellForm.querySelector('button');

      try {
        button.disabled = true;

        const supabase = await supabaseReady;

        const { data: { user }, error: authError } =
          await supabase.auth.getUser();

        if (authError) throw authError;

        if (!user) {
          alert('Silakan masuk ke akun ALL MARKET terlebih dahulu.');
          window.location.href = 'login.html';
          return;
        }

        const fields = sellForm.querySelectorAll('input, select, textarea');

        const title = fields[0].value.trim();
        const category = fields[1].value;
        const description = fields[2].value.trim();
        const price = fields[3].value.trim();

        const { error } = await supabase.from('listings').insert({
          user_id: user.id,
          seller_id: user.id,
          title,
          category,
          description: description + '\nHarga: ' + price,
          name: user.user_metadata?.display_name || user.email,
          status: 'active',
          currency: 'IDR'
        });

        if (error) throw error;

        alert('Listing berhasil dipublikasikan!');
        sellForm.reset();
        window.location.href = 'marketplace.html';

      } catch (error) {
        alert('Listing belum berhasil dipublikasikan: ' + error.message);
      } finally {
        button.disabled = false;
      }
    });

  // Owner Center access
  async function setupOwnerAccess() {
    const supabase = await supabaseReady;

    const { data: { user }, error: authError } =
      await supabase.auth.getUser();

    if (authError || !user) return;

    const { data: roleData, error: roleError } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .maybeSingle();

    if (roleError) {
      console.error('Role check failed:', roleError.message);
      return;
    }

    if (roleData?.role !== 'owner') return;

    const actions = document.querySelector('.top-actions');

    if (actions && !document.querySelector('#owner-center-link')) {
      const link = document.createElement('a');
      link.id = 'owner-center-link';
      link.className = 'btn btn-outline';
      link.href = 'owner.html';
      link.textContent = '♛ Owner Center';
      actions.prepend(link);
    }
  }

  setupOwnerAccess().catch(error => {
    console.error('Owner access error:', error);
  });
});
      
