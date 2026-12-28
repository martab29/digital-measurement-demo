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
