/* =====================================================================
   M ASHRAF SHOES — LIVE STOCK
   Loaded on product pages AFTER products.js and the page's inline script.
   Pulls the live catalog from Supabase and updates the already-rendered
   product in place, so sizes confirmed out of stock in the admin page
   disappear from the storefront without replacing products.js.
   ===================================================================== */

(function () {
  if (!window.SupabaseStore || !window.products) return;

  var page = window.location.pathname.split('/').pop().replace(/\.html$/i, '');

  function staticProduct() {
    return (window.products || []).find(function (p) {
      return p.pageUrl === page;
    });
  }

  function currentVariantIndex(product) {
    if (!product || !product.variants) return 0;
    var nameEl = document.getElementById('colorName');
    var name = nameEl ? nameEl.textContent.trim() : '';
    var idx = product.variants.findIndex(function (v) { return v.color === name; });
    return idx < 0 ? 0 : idx;
  }

  function refresh(product) {
    if (!product) return;

    if (typeof window.selectVariant === 'function') {
      window.selectVariant(currentVariantIndex(product));
    }

    var variants = product.variants || [];
    var anySizes = variants.some(function (v) { return v.sizes && v.sizes.length; });
    var current = variants[currentVariantIndex(product)];
    var currentEmpty = !current || !current.sizes || !current.sizes.length;

    var badge = document.querySelector('.stock-badge');
    if (badge) badge.textContent = anySizes ? 'In Stock' : 'Out of Stock';

    var note = document.querySelector('.delivery-note');
    if (note && !anySizes) note.textContent = 'Currently Out of Stock';

    if (anySizes && !currentEmpty) return;

    ['addToCartBtn', 'buyNowBtn'].forEach(function (id) {
      var btn = document.getElementById(id);
      if (btn) { btn.disabled = true; btn.style.opacity = '.5'; btn.style.cursor = 'not-allowed'; }
    });
  }

  window.SupabaseStore.loadProducts().then(function (dbProducts) {
    if (!dbProducts || !dbProducts.length) return;
    var product = staticProduct();
    if (!product) return;
    var db = dbProducts.find(function (p) { return p.id === product.id; });
    if (!db) return;

    // Mutate the SAME object the page holds, so its re-render uses new data.
    if (Array.isArray(db.variants)) product.variants = db.variants;
    if (typeof db.inStock === 'boolean') product.inStock = db.inStock;

    refresh(product);
  }).catch(function () { /* offline / not configured — keep static stock */ });
})();
