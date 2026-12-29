// Initialize the global Data Layer
window.dataLayer = window.dataLayer || [];

// Product catalogue
window.productCatalog = {
  CHAIR001: {
    id: "CHAIR001",
    name: "Nordic Lounge Chair",
    category: "Chairs",
    price: 249.00
  },

  SOFA001: {
    id: "SOFA001",
    name: "Cloud Sofa",
    category: "Sofas",
    price: 899.00
  },

  TABLE001: {
    id: "TABLE001",
    name: "Oak Side Table",
    category: "Tables",
    price: 129.00
  }
};


// Convert product metadata into GA4 item format
function getProductItem(productId) {

  const product = window.productCatalog[productId];

  return {
    item_id: product.id,
    item_name: product.name,
    item_category: product.category,
    price: product.price
  };

}


// Track product detail view
function trackViewItem(productId) {

  const item = getProductItem(productId);

  window.dataLayer.push({ ecommerce: null });

  window.dataLayer.push({
    event: "view_item",
    ecommerce: {
      currency: "EUR",
      value: item.price,
      items: [item]
    }
  });

}



// Track product list view
function trackViewItemList(listElement, listId, listName) {

  const cards = listElement.querySelectorAll("[data-product-id]");

  const items = Array.from(cards).map(function(card, index) {

    const item = getProductItem(card.dataset.productId);

    item.index = index;

    return item;

  });

  if (items.length === 0) {
    return;
  }

  window.dataLayer.push({ ecommerce: null });

  window.dataLayer.push({
    event: "view_item_list",
    ecommerce: {
      item_list_id: listId,
      item_list_name: listName,
      items: items
    }
  });

}


// Track a product list based on section visibility
function trackVisibleItemList(listElement, listId, listName) {

  function checkVisibility() {

    const rect = listElement.getBoundingClientRect();

    const viewportHeight = document.documentElement.clientHeight;

    const visibleHeight = Math.max(
      0,
      Math.min(rect.bottom, viewportHeight) - Math.max(rect.top, 0)
    );

    const maxVisibleHeight = Math.min(
      rect.height,
      viewportHeight
    );

    if (maxVisibleHeight > 0 &&
        visibleHeight / maxVisibleHeight >= 0.75) {

      trackViewItemList(listElement, listId, listName);

      window.removeEventListener("scroll", checkVisibility);
      window.removeEventListener("resize", checkVisibility);

    }

  }

  window.addEventListener("scroll", checkVisibility);
  window.addEventListener("resize", checkVisibility);

  checkVisibility();

}

// Track product selection from a list
function setupSelectItemTracking(listElement, listId, listName) {

  const cards = listElement.querySelectorAll("[data-product-id]");

  cards.forEach(function(card, index) {

    const link = card.querySelector("a.button");

    if (!link) {
      return;
    }

    link.addEventListener("click", function() {

      const item = getProductItem(card.dataset.productId);

      item.index = index;

      window.dataLayer.push({ ecommerce: null });

      window.dataLayer.push({
        event: "select_item",
        ecommerce: {
          item_list_id: listId,
          item_list_name: listName,
          items: [item]
        }
      });

    });

  });

}


// Track product added to cart
function trackAddToCart(product) {

  const item = getProductItem(product.id);

  item.price = product.price;
  item.item_variant = product.variant;
  item.quantity = 1;

  window.dataLayer.push({ ecommerce: null });

  window.dataLayer.push({
    event: "add_to_cart",
    ecommerce: {
      currency: "EUR",
      value: item.price * item.quantity,
      items: [item]
    }
  });

}


// Aggregate cart items by product ID and variant
function getCartItems(products) {

  const items = [];

  products.forEach(function(product) {

    const existingItem = items.find(function(item) {

      return item.item_id === product.id &&
             item.item_variant === product.variant;

    });

    if (existingItem) {

      existingItem.quantity += 1;

    } else {

      const item = getProductItem(product.id);

      item.price = product.price;
      item.item_variant = product.variant;
      item.quantity = 1;

      items.push(item);

    }

  });

  return items;

}


// Track cart view
function trackViewCart(products) {

  const items = getCartItems(products);

  if (items.length === 0) {
    return;
  }

  const value = items.reduce(function(total, item) {

    return total + item.price * item.quantity;

  }, 0);

  window.dataLayer.push({ ecommerce: null });

  window.dataLayer.push({
    event: "view_cart",
    ecommerce: {
      currency: "EUR",
      value: value,
      items: items
    }
  });

}


// Track product removed from cart
function trackRemoveFromCart(product) {

  const item = getProductItem(product.id);

  item.price = product.price;
  item.item_variant = product.variant;
  item.quantity = 1;

  window.dataLayer.push({ ecommerce: null });

  window.dataLayer.push({
    event: "remove_from_cart",
    ecommerce: {
      currency: "EUR",
      value: item.price * item.quantity,
      items: [item]
    }
  });

}

// Track sample request events
function trackSampleEvent(eventName, productId, variant) {

  const product = window.productCatalog[productId];

  window.dataLayer.push({ ecommerce: null });

  window.dataLayer.push({
    event: eventName,
    product_id: product.id,
    product_name: product.name,
    product_category: product.category,
    product_variant: variant
  });

}

// Track checkout events
function trackCheckoutEvent(eventName, products, extraParams = {}) {

  const items = getCartItems(products);

  if (items.length === 0) {
    return;
  }

  const value = items.reduce(function(total, item) {

    return total + item.price * item.quantity;

  }, 0);

  window.dataLayer.push({ ecommerce: null });

  window.dataLayer.push({
    event: eventName,
    ecommerce: {
      currency: "EUR",
      value: value,
      items: items,
      ...extraParams
    }
  });

}
