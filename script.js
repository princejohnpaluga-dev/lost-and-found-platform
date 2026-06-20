(() => {
  'use strict';

  const POSTS_KEY = 'lf_demo_posts_v1';


  const postForm = document.getElementById('postForm');
  const postStatus = document.getElementById('postStatus');

  const itemType = document.getElementById('itemType');
  const itemName = document.getElementById('itemName');
  const itemLocation = document.getElementById('itemLocation');
  const itemDesc = document.getElementById('itemDesc');
  const itemContact = document.getElementById('itemContact');

  const itemsGrid = document.getElementById('itemsGrid');
  const searchQuery = document.getElementById('searchQuery');
  const filterType = document.getElementById('filterType');
  const clearBtn = document.getElementById('clearBtn');

  const welcomeText = document.getElementById('welcomeText');
  const subText = document.getElementById('subText');

  function setStatus(el, msg, type = 'info') {
    if (!el) return;
    el.textContent = msg;
    el.dataset.type = type;
  }

  function loadPosts() {
    try {
      const raw = localStorage.getItem(POSTS_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function savePosts(posts) {
    localStorage.setItem(POSTS_KEY, JSON.stringify(posts));
  }

  function formatWhen(ts) {
    try {
      return new Date(ts).toLocaleString();
    } catch {
      return String(ts);
    }
  }

  function matches(post, q, type) {
    const query = String(q || '').trim().toLowerCase();
    if (type !== 'all' && post.type !== type) return false;
    if (!query) return true;

    const hay = [post.name, post.location, post.desc, post.contact].join(' ').toLowerCase();
    return hay.includes(query);
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '<')
      .replaceAll('>', '>')
      .replaceAll('"', '"')
      .replaceAll("'", '&#039;');
  }


  function render() {
    if (!itemsGrid || !searchQuery || !filterType) return;

    const q = searchQuery.value;
    const type = filterType.value;
    const posts = loadPosts();

    const filtered = posts
      .filter((p) => matches(p, q, type))
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

    itemsGrid.innerHTML = '';

    if (filtered.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'demo-cred';
      empty.style.padding = '12px';
      empty.textContent = 'No items found. Publish a post to get started.';
      itemsGrid.appendChild(empty);
      return;
    }

    for (const p of filtered) {
      const card = document.createElement('article');
      card.className = 'item-card';

      const badgeClass = p.type === 'lost' ? 'badge badge--lost' : 'badge badge--found';
      const badgeLabel = p.type === 'lost' ? 'Lost' : 'Found';

      card.innerHTML = `
        <div class="item-card__top">
          <div>
            <div class="item-card__titleRow">
              <div class="${badgeClass}">${badgeLabel}</div>
              <h3 class="item-card__name">${escapeHtml(p.name)}</h3>
            </div>
            <p class="item-card__line"><b>Location:</b> ${escapeHtml(p.location)}</p>
            <p class="item-card__line"><b>Description:</b> ${escapeHtml(p.desc)}</p>
            <p class="item-card__line"><b>Contact:</b> ${escapeHtml(p.contact)}</p>
          </div>
          <div class="item-card__posted">
            <div class="item-card__postedLabel">Posted</div>
            <div class="item-card__postedWhen">${escapeHtml(formatWhen(p.createdAt))}</div>
          </div>
        </div>
      `;

      itemsGrid.appendChild(card);
    }
  }

  function init() {
    // Only run dashboard logic if the expected elements exist.
    if (!postForm || !itemsGrid) return;

    if (welcomeText) welcomeText.textContent = 'Welcome';
    if (subText) subText.textContent = 'Post a lost/found item and browse matches (demo, stored locally).';

    postForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const posts = loadPosts();

      const newPost = {
        id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
        type: itemType?.value,
        name: String(itemName?.value || '').trim(),
        location: String(itemLocation?.value || '').trim(),
        desc: String(itemDesc?.value || '').trim(),
        contact: String(itemContact?.value || '').trim(),
        createdAt: Date.now(),
      };

      if (!newPost.type || !newPost.name || !newPost.location || !newPost.desc || !newPost.contact) {
        setStatus(postStatus, 'Please fill out all fields.', 'error');
        return;
      }

      posts.push(newPost);
      savePosts(posts);

      setStatus(postStatus, 'Post published! It should appear in the Browse section.', 'success');
      postForm.reset();
      if (itemType) itemType.value = 'lost';
      render();
    });

    if (searchQuery) searchQuery.addEventListener('input', () => render());
    if (filterType) filterType.addEventListener('change', () => render());
    if (clearBtn && searchQuery && filterType) {
      clearBtn.addEventListener('click', () => {
        searchQuery.value = '';
        filterType.value = 'all';
        render();
      });
    }

    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    render();
  }

  document.addEventListener('DOMContentLoaded', init);
})();

