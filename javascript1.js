
document.addEventListener('DOMContentLoaded', function () {

  /* =========================================
     SHARED STORAGE
  ========================================== */

  const CART_KEY = 'style365Cart';
  const FAV_KEY = 'style365Favourites';

  let cart = JSON.parse(
    localStorage.getItem(CART_KEY) ||
    localStorage.getItem('cart') ||
    '[]'
  );

  let favourites = JSON.parse(localStorage.getItem(FAV_KEY) || '[]');

  const $ = (id) => document.getElementById(id);

  const cartDrawer = $('shopping-cart');
  const cartItemsContainer = $('cartItemsContainer');
  const cartBadge = $('cartBadge');
  const cartTitle = $('cartDrawerTitle');
  const cartSubtotal = $('cartSubtotal');

  const favDrawer = $('fav-drawer');
  const favItemsContainer = $('favItemsContainer');
  const favBadge = $('favBadge');
  const favDrawerTitle = $('favDrawerTitle');

  const searchForm = $('search-form');
  const searchBox = $('search-box');
  const loginForm = $('login-form');
  const navmenu = $('navmenu');

  function formatPrice(amount) {
    return 'Rs. ' + Number(amount || 0).toLocaleString('en-PK');
  }

  function getCartQuantity() {
    return cart.reduce((total, item) => total + Number(item.quantity || 1), 0);
  }

  function getCartTotal() {
    return cart.reduce(
      (total, item) => total + Number(item.price || 0) * Number(item.quantity || 1),
      0
    );
  }

  function saveCart() {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    localStorage.setItem('cart', JSON.stringify(cart));
    renderCart();
  }

  function saveFavourites() {
    localStorage.setItem(FAV_KEY, JSON.stringify(favourites));
    renderFavourites();
  }

  /* =========================================
     CART
  ========================================== */

  function renderCart() {
    if (!cartItemsContainer) return;

    const quantity = getCartQuantity();

    if (cartBadge) cartBadge.textContent = quantity;
    if (cartTitle) cartTitle.textContent = `Your Bag (${quantity})`;
    if (cartSubtotal) cartSubtotal.textContent = formatPrice(getCartTotal());

    if (!cart.length) {
      cartItemsContainer.innerHTML =
        '<p class="empty-drawer-msg">Your bag is currently empty.</p>';
      return;
    }

    cartItemsContainer.innerHTML = cart.map(item => `
      <div class="cart-item" data-id="${item.id}" style="
        display:flex;
        gap:12px;
        align-items:center;
        padding:12px 0;
        border-bottom:1px solid #eee;
      ">
        <img src="${item.image || ''}" alt="${item.name}" style="
          width:75px;
          height:85px;
          object-fit:cover;
          border-radius:8px;
        ">

        <div style="flex:1">
          <h4 style="margin:0 0 5px">${item.name}</h4>
          <p style="margin:0 0 6px">${formatPrice(item.price)}</p>

          <div style="display:flex;align-items:center;gap:8px">
            <button class="cart-qty-btn" data-action="minus" data-id="${item.id}" type="button">−</button>
            <span>${item.quantity}</span>
            <button class="cart-qty-btn" data-action="plus" data-id="${item.id}" type="button">+</button>

            <button class="cart-remove-btn" data-action="remove" data-id="${item.id}" type="button">
              <i class="bx bx-trash"></i>
            </button>
          </div>
        </div>

        <strong>${formatPrice(item.price * item.quantity)}</strong>
      </div>
    `).join('');
  }

  function addToCart(card, openDrawer = true) {
    if (!card) return;

    const id = card.dataset.title;
    const name = card.dataset.title;
    const price = Number(card.dataset.price || 0);
    const image = card.dataset.img ||
      card.querySelector('.product-image img')?.src ||
      '';

    const existing = cart.find(item => item.id === id);

    if (existing) {
      existing.quantity++;
    } else {
      cart.push({
        id,
        name,
        price,
        image,
        quantity: 1
      });
    }

    saveCart();

    if (openDrawer && cartDrawer) {
      closeAllPopups();
      cartDrawer.classList.add('active');
    }
  }

  /* Add to Cart - all pages */
  document.addEventListener('click', function (e) {
    const button = e.target.closest('.add-cart-btn');
    if (!button) return;

    const card = button.closest('.product-card');
    if (card) addToCart(card);
  });

  /* Cart Quantity / Remove */
  if (cartItemsContainer) {
    cartItemsContainer.addEventListener('click', function (e) {

      const button = e.target.closest('[data-action]');
      if (!button) return;

      const id = button.dataset.id;
      const action = button.dataset.action;
      const item = cart.find(product => product.id === id);

      if (!item) return;

      if (action === 'plus') {
        item.quantity++;
      }

      if (action === 'minus') {
        item.quantity--;

        if (item.quantity <= 0) {
          cart = cart.filter(product => product.id !== id);
        }
      }

      if (action === 'remove') {
        cart = cart.filter(product => product.id !== id);
      }

      saveCart();
    });
  }

  /* =========================================
     HEADER POPUPS
  ========================================== */

  function closeAllPopups() {
    if (searchForm) searchForm.classList.remove('active');
    if (favDrawer) favDrawer.classList.remove('active');
    if (cartDrawer) cartDrawer.classList.remove('active');
    if (loginForm) loginForm.classList.remove('active');
    if (navmenu) navmenu.classList.remove('active');
  }

  if ($('search-btn')) {
    $('search-btn').addEventListener('click', function (e) {
      e.stopPropagation();

      const active = searchForm?.classList.contains('active');

      closeAllPopups();

      if (!active && searchForm) {
        searchForm.classList.add('active');
        searchBox?.focus();
      }
    });
  }

  if ($('cart-btn')) {
    $('cart-btn').addEventListener('click', function (e) {
      e.stopPropagation();

      const active = cartDrawer?.classList.contains('active');

      closeAllPopups();

      if (!active && cartDrawer) {
        cartDrawer.classList.add('active');
      }
    });
  }

  if ($('close-cart')) {
    $('close-cart').addEventListener('click', function () {
      cartDrawer?.classList.remove('active');
    });
  }

  if ($('fav-btn')) {
    $('fav-btn').addEventListener('click', function (e) {
      e.stopPropagation();

      const active = favDrawer?.classList.contains('active');

      closeAllPopups();

      if (!active && favDrawer) {
        favDrawer.classList.add('active');
      }
    });
  }

  if ($('close-fav')) {
    $('close-fav').addEventListener('click', function () {
      favDrawer?.classList.remove('active');
    });
  }

  if ($('user-btn')) {
    $('user-btn').addEventListener('click', function (e) {
      e.stopPropagation();

      const active = loginForm?.classList.contains('active');

      closeAllPopups();

      if (!active && loginForm) {
        loginForm.classList.add('active');
      }
    });
  }

  if ($('menu-icon')) {
    $('menu-icon').addEventListener('click', function (e) {
      e.stopPropagation();

      const active = navmenu?.classList.contains('active');

      closeAllPopups();

      if (!active && navmenu) {
        navmenu.classList.add('active');
      }
    });
  }

  /* =========================================
     SEARCH
  ========================================== */

  function performSearch() {
    if (!searchBox) return;

    const query = searchBox.value.trim().toLowerCase();

    document.querySelectorAll('.product-card').forEach(card => {
      const title = card.dataset.title || '';
      const content = card.textContent.toLowerCase();

      card.style.display =
        !query || title.toLowerCase().includes(query) || content.includes(query)
          ? ''
          : 'none';
    });
  }

  if (searchForm) {
    searchForm.addEventListener('submit', function (e) {
      e.preventDefault();
      performSearch();
    });
  }

  if (searchBox) {
    searchBox.addEventListener('input', performSearch);
  }

  /* =========================================
     NEW ARRIVALS FILTER / SORT
     Only runs if New Arrivals elements exist
  ========================================== */

  const grid = $('naProductGrid');

  if (grid) {

    const cards = Array.from(grid.querySelectorAll('.product-card'));
    const tabs = document.querySelectorAll('.na-tab');
    const sortSelect = $('naSortSelect');
    const resultCount = $('naResultCount');
    const emptyState = $('naEmptyState');
    const resetBtn = $('naResetFiltersBtn');

    let activeCategory = 'all';
    let searchQuery = '';

    function applyFilterAndSort() {

      const sortBy = sortSelect?.value || 'featured';

      const sorted = [...cards].sort((a, b) => {

        if (sortBy === 'price-asc') {
          return Number(a.dataset.price) - Number(b.dataset.price);
        }

        if (sortBy === 'price-desc') {
          return Number(b.dataset.price) - Number(a.dataset.price);
        }

        if (sortBy === 'rating') {
          return Number(b.dataset.rating || 0) - Number(a.dataset.rating || 0);
        }

        return cards.indexOf(a) - cards.indexOf(b);
      });

      let visibleCount = 0;

      sorted.forEach(card => {

        const matchesCategory =
          activeCategory === 'all' ||
          card.dataset.category === activeCategory;

        const haystack =
          (card.dataset.title + ' ' + card.textContent).toLowerCase();

        const matchesSearch =
          !searchQuery || haystack.includes(searchQuery);

        const visible = matchesCategory && matchesSearch;

        card.style.display = visible ? '' : 'none';

        if (visible) visibleCount++;

        grid.appendChild(card);
      });

      if (resultCount) {
        resultCount.textContent =
          `Showing ${visibleCount} ${visibleCount === 1 ? 'piece' : 'pieces'}`;
      }

      if (emptyState) {
        emptyState.style.display = visibleCount === 0 ? 'block' : 'none';
      }
    }

    tabs.forEach(tab => {
      tab.addEventListener('click', function () {

        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');

        activeCategory = tab.dataset.filter || 'all';
        searchQuery = searchBox?.value.trim().toLowerCase() || '';

        applyFilterAndSort();
      });
    });

    if (sortSelect) {
      sortSelect.addEventListener('change', applyFilterAndSort);
    }

    if (searchBox) {
      searchBox.addEventListener('input', function () {
        searchQuery = searchBox.value.trim().toLowerCase();
        applyFilterAndSort();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {

        activeCategory = 'all';
        searchQuery = '';

        if (searchBox) searchBox.value = '';
        if (sortSelect) sortSelect.value = 'featured';

        tabs.forEach(tab => {
          tab.classList.toggle('active', tab.dataset.filter === 'all');
        });

        applyFilterAndSort();
      });
    }

    applyFilterAndSort();
  }

  /* =========================================
     QUICK VIEW
  ========================================== */

  const modal = $('quickViewModal');
  const closeBtn = $('qvCloseBtn');
  const qvImage = $('qvImage');
  const qvCategory = $('qvCategory');
  const qvTitle = $('qvTitle');
  const qvRating = $('qvRating');
  const qvPrice = $('qvPrice');
  const qvDescription = $('qvDescription');
  const qvAddCartBtn = $('qvAddCartBtn');
  const qvWishlistBtn = $('qvWishlistBtn');

  let activeCard = null;

  function syncQuickViewWishlist() {
    if (!activeCard || !qvWishlistBtn) return;

    const wishButton = activeCard.querySelector('.wishlist-btn');
    const isSaved = wishButton?.classList.contains('active');

    qvWishlistBtn.classList.toggle('active', !!isSaved);

    const icon = qvWishlistBtn.querySelector('i');
    if (icon) {
      icon.className = isSaved ? 'bx bxs-heart' : 'bx bx-heart';
    }

    const label = qvWishlistBtn.querySelector('span');
    if (label) {
      label.textContent = isSaved ? 'In Wishlist' : 'Add to Wishlist';
    }
  }

  function openQuickView(card) {
    if (!modal) return;

    activeCard = card;

    const title = card.dataset.title || 'Product';
    const price = Number(card.dataset.price || 0);
    const image = card.dataset.img || '';
    const category = card.querySelector('.category')?.textContent || '';
    const description = card.querySelector('.product-description')?.textContent || '';
    const rating = card.querySelector('.rating')?.innerHTML || '';
    const oldPrice = card.querySelector('.product-price span')?.textContent || '';

    if (qvImage) {
      qvImage.src = image;
      qvImage.alt = title;
    }

    if (qvCategory) qvCategory.textContent = category;
    if (qvTitle) qvTitle.textContent = title;
    if (qvDescription) qvDescription.textContent = description;
    if (qvRating) qvRating.innerHTML = rating;

    if (qvPrice) {
      qvPrice.innerHTML = `
        <span>${formatPrice(price)}</span>
        ${oldPrice ? `<span class="qv-old-price">${oldPrice}</span>` : ''}
      `;
    }

    syncQuickViewWishlist();

    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeQuickView() {
    if (!modal) return;

    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    activeCard = null;
  }

  document.addEventListener('click', function (e) {
    const button = e.target.closest('.quick-view-btn');
    if (!button) return;

    const card = button.closest('.product-card');
    if (card) openQuickView(card);
  });

  if (qvAddCartBtn) {
    qvAddCartBtn.addEventListener('click', function () {
      if (activeCard) {
        addToCart(activeCard);
        closeQuickView();
      }
    });
  }

  if (qvWishlistBtn) {
    qvWishlistBtn.addEventListener('click', function () {
      if (!activeCard) return;

      toggleFavourite(activeCard);
      syncQuickViewWishlist();
    });
  }

  if (closeBtn) closeBtn.addEventListener('click', closeQuickView);

  if (modal) {
    modal.addEventListener('click', function (e) {
      if (e.target === modal) closeQuickView();
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeQuickView();
      closeAllPopups();
    }
  });

  /* =========================================
     FAVOURITES
  ========================================== */

  function renderFavourites() {
    if (!favItemsContainer) return;

    if (favBadge) favBadge.textContent = favourites.length;

    if (favDrawerTitle) {
      favDrawerTitle.textContent = `Favourites (${favourites.length})`;
    }

    if (!favourites.length) {
      favItemsContainer.innerHTML =
        '<p class="empty-drawer-msg">No saved items yet.</p>';
      return;
    }

    favItemsContainer.innerHTML = favourites.map(item => `
      <div class="fav-box" data-name="${item.name}" style="
        display:flex;
        align-items:center;
        gap:12px;
        padding:10px;
        border-bottom:1px solid #eee;
      ">
        <img src="${item.image || ''}" alt="${item.name}" style="
          width:65px;
          height:75px;
          object-fit:cover;
        ">

        <div style="flex:1">
          <h4>${item.name}</h4>
          <p>${formatPrice(item.price)}</p>

          <button class="fav-move-cart-btn" data-name="${item.name}" type="button">
            <i class="bx bx-cart-add"></i> Add to Cart
          </button>

          <button class="fav-remove-btn" data-name="${item.name}" type="button">
            Remove
          </button>
        </div>
      </div>
    `).join('');

    syncHeartButtons();
  }

  function syncHeartButtons() {
    document.querySelectorAll('.product-card').forEach(card => {
      const button = card.querySelector('.wishlist-btn');
      const icon = button?.querySelector('i');

      if (!button || !icon) return;

      const saved = favourites.some(item => item.name === card.dataset.title);

      button.classList.toggle('active', saved);
      icon.className = saved ? 'bx bxs-heart' : 'bx bx-heart';
    });
  }

  function toggleFavourite(card) {
    if (!card) return;

    const name = card.dataset.title;
    const existing = favourites.find(item => item.name === name);

    if (existing) {
      favourites = favourites.filter(item => item.name !== name);
    } else {
      favourites.push({
        name,
        price: Number(card.dataset.price || 0),
        image: card.dataset.img || ''
      });
    }

    saveFavourites();
    syncHeartButtons();
  }

  document.addEventListener('click', function (e) {

    const button = e.target.closest('.wishlist-btn');
    if (!button) return;

    const card = button.closest('.product-card');
    if (!card) return;

    toggleFavourite(card);
  });

  if (favItemsContainer) {
    favItemsContainer.addEventListener('click', function (e) {

      const removeButton = e.target.closest('.fav-remove-btn');
      const addButton = e.target.closest('.fav-move-cart-btn');

      if (removeButton) {
        const name = removeButton.dataset.name;
        favourites = favourites.filter(item => item.name !== name);
        saveFavourites();
        syncHeartButtons();
      }

      if (addButton) {
        const name = addButton.dataset.name;
        const item = favourites.find(product => product.name === name);

        if (!item) return;

        const card = Array.from(document.querySelectorAll('.product-card'))
          .find(card => card.dataset.title === name);

        if (card) {
          addToCart(card);
        } else {
          const existing = cart.find(product => product.id === name);

          if (existing) {
            existing.quantity++;
          } else {
            cart.push({
              id: name,
              name,
              price: Number(item.price || 0),
              image: item.image,
              quantity: 1
            });
          }

          saveCart();
          if (cartDrawer) cartDrawer.classList.add('active');
        }
      }
    });
  }

  /* =========================================
     HOME HERO SLIDER
  ========================================== */

  const heroSlides = document.querySelectorAll('.hero-slide');
  const heroDots = document.querySelectorAll('.hero-dot');
  const heroNext = $('heroNext');
  const heroPrev = $('heroPrev');

  if (heroSlides.length) {

    let currentHero = 0;

    function showHeroSlide(index) {
      heroSlides.forEach(s => s.classList.remove('active'));
      heroDots.forEach(d => d.classList.remove('active'));

      currentHero = (index + heroSlides.length) % heroSlides.length;

      heroSlides[currentHero]?.classList.add('active');
      heroDots[currentHero]?.classList.add('active');
    }

    let heroTimer = setInterval(() => {
      showHeroSlide(currentHero + 1);
    }, 5000);

    function restartHeroTimer() {
      clearInterval(heroTimer);
      heroTimer = setInterval(() => {
        showHeroSlide(currentHero + 1);
      }, 5000);
    }

    if (heroNext) {
      heroNext.addEventListener('click', () => {
        showHeroSlide(currentHero + 1);
        restartHeroTimer();
      });
    }

    if (heroPrev) {
      heroPrev.addEventListener('click', () => {
        showHeroSlide(currentHero - 1);
        restartHeroTimer();
      });
    }

    heroDots.forEach(dot => {
      dot.addEventListener('click', () => {
        showHeroSlide(Number(dot.dataset.slide || 0));
        restartHeroTimer();
      });
    });
  }

  /* =========================================
     TRENDING PRODUCT SLIDER
  ========================================== */

  const slider = $('productsSlider');
  const progressBar = $('sliderProgressBar');

  if (slider) {

    function updateProgressBar() {
      if (!progressBar) return;

      const maxScroll = slider.scrollWidth - slider.clientWidth;

      if (maxScroll <= 0) {
        progressBar.style.width = '100%';
        return;
      }

      const percentage = (slider.scrollLeft / maxScroll) * 100;
      progressBar.style.width = `${Math.max(20, percentage)}%`;
    }

    slider.addEventListener('scroll', updateProgressBar);
    window.addEventListener('resize', updateProgressBar);

    updateProgressBar();

    if ($('nextBtn')) {
      $('nextBtn').addEventListener('click', () => {
        slider.scrollBy({ left: 340, behavior: 'smooth' });
      });
    }

    if ($('prevBtn')) {
      $('prevBtn').addEventListener('click', () => {
        slider.scrollBy({ left: -340, behavior: 'smooth' });
      });
    }
  }

  /* =========================================
     TESTIMONIAL SLIDER
  ========================================== */

  const testSlider = $('testimonialsSlider');

  if (testSlider) {

    const testNextBtn = $('testNext');
    const testPrevBtn = $('testPrev');

    function slideTestimonialsForward() {
      const maxScroll = testSlider.scrollWidth - testSlider.clientWidth;

      if (testSlider.scrollLeft + 10 >= maxScroll) {
        testSlider.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        testSlider.scrollBy({ left: 380, behavior: 'smooth' });
      }
    }

    function slideTestimonialsBackward() {
      if (testSlider.scrollLeft <= 10) {
        testSlider.scrollTo({
          left: testSlider.scrollWidth,
          behavior: 'smooth'
        });
      } else {
        testSlider.scrollBy({ left: -380, behavior: 'smooth' });
      }
    }

    if (testNextBtn) testNextBtn.addEventListener('click', slideTestimonialsForward);
    if (testPrevBtn) testPrevBtn.addEventListener('click', slideTestimonialsBackward);

    let testimonialAutoMove = setInterval(slideTestimonialsForward, 4500);

    testSlider.addEventListener('mouseenter', () => {
      clearInterval(testimonialAutoMove);
    });

    testSlider.addEventListener('mouseleave', () => {
      testimonialAutoMove = setInterval(slideTestimonialsForward, 4500);
    });
  }

  /* =========================================
     CHECKOUT
  ========================================== */

  const checkoutSection = $('checkoutSection');
  const checkoutBtn = $('checkoutBtn');
  const checkoutTotalEl = $('checkoutTotal');
  const checkoutSummary = $('checkoutOrderSummary');
  const checkoutMessage = $('checkoutMessage');
  const checkoutForm = $('checkoutForm');
  const placeOrderBtn = $('placeOrderBtn');

  const GOOGLE_SCRIPT_URL =
    'dont do any thing here';

  function refreshCheckout() {
    if (!checkoutSection) return;

    const total = getCartTotal();

    if (checkoutTotalEl) {
      checkoutTotalEl.textContent = formatPrice(total);
    }

    if (checkoutSummary) {
      checkoutSummary.innerHTML = cart.length
        ? cart.map(item => `
          <div class="checkout-summary-row">
            <img src="${item.image || ''}" alt="${item.name}">
            <div class="summary-info">
              <strong>${item.name}</strong><br>
              Qty: ${item.quantity} × ${formatPrice(item.price)}
            </div>
            <strong>${formatPrice(item.price * item.quantity)}</strong>
          </div>
        `).join('')
        : '<p>Your cart is empty.</p>';
    }
  }

  if (checkoutBtn && checkoutSection) {
    checkoutBtn.addEventListener('click', function (e) {

      e.preventDefault();

      if (!cart.length) {
        alert('Your cart is empty. Please add products first.');
        return;
      }

      closeAllPopups();
      checkoutSection.style.display = 'block';

      refreshCheckout();
      checkoutSection.scrollIntoView({ behavior: 'smooth' });
    });
  }

  if ($('backToShopBtn')) {
    $('backToShopBtn').addEventListener('click', function () {
      if (checkoutSection) checkoutSection.style.display = 'none';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  if (checkoutForm) {
    checkoutForm.addEventListener('submit', async function (e) {

      e.preventDefault();

      if (!cart.length) {
        if (checkoutMessage) {
          checkoutMessage.textContent = 'Your cart is empty!';
          checkoutMessage.style.color = '#e11d48';
        }
        return;
      }

      const total = getCartTotal();

      const orderData = {
        name: $('customerName')?.value.trim() || '',
        phone: $('customerPhone')?.value.trim() || '',
        email: $('customerEmail')?.value.trim() || '',
        city: $('customerCity')?.value.trim() || '',
        address: $('customerAddress')?.value.trim() || '',
        payment: $('paymentMethod')?.value || '',
        products: cart,
        total
      };

      if (placeOrderBtn) {
        placeOrderBtn.disabled = true;
        placeOrderBtn.textContent = 'Submitting Order...';
      }

      if (checkoutMessage) checkoutMessage.textContent = '';

      try {

        const response = await fetch(GOOGLE_SCRIPT_URL, {
          method: 'POST',
          body: JSON.stringify(orderData)
        });

        const result = await response.json();

        if (!result.success) {
          throw new Error(result.message || 'Order submission failed');
        }

        if (checkoutMessage) {
          checkoutMessage.style.color = 'green';
          checkoutMessage.textContent =
            'Order placed successfully! Order ID: ' + result.orderId;
        }

        cart = [];
        saveCart();

        if (checkoutForm) checkoutForm.reset();

        refreshCheckout();

      } catch (err) {

        console.error('Checkout submission error:', err);

        if (checkoutMessage) {
          checkoutMessage.style.color = '#e11d48';
          checkoutMessage.textContent =
            'Unable to place your order. Please try again.';
        }

      } finally {

        if (placeOrderBtn) {
          placeOrderBtn.disabled = false;
          placeOrderBtn.textContent = 'Place Order';
        }

      }
    });
  }

  /* =========================================
     INITIALIZE
  ========================================== */

  renderCart();
  renderFavourites();
  syncHeartButtons();

});
