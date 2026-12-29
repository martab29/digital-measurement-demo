// Get the current cart from the browser.
// If no cart exists yet, create an empty array.
let cart = JSON.parse(localStorage.getItem("cart")) || [];
function updateCartCount() {
  const cartCount = document.getElementById("cart-count");

  if (cartCount) {
    cartCount.textContent = cart.length;
  }
}

// ADD PRODUCT TO CART
function addToCart(product) {
  cart.push(product);
  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartCount();

  trackAddToCart(product);

  alert("Product added to cart.");
}


// REMOVE PRODUCT FROM CART
function removeFromCart(index) {

  const removedProduct = cart[index];

  if (!removedProduct) {
    return;
  }

  cart.splice(index, 1);

  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartCount();

  displayCart();

  trackRemoveFromCart(removedProduct);
}


// DISPLAY CART
function displayCart() {

  const cartContainer = document.getElementById("cart-items");
  const totalElement = document.getElementById("cart-total");

  if (!cartContainer || !totalElement) {
    return;
  }

  if (cart.length === 0) {
    cartContainer.innerHTML = "<p>Your cart is empty.</p>";
    totalElement.textContent = "0.00";
    return;
  }

  cartContainer.innerHTML = "";

  let total = 0;

  cart.forEach(function(product, index) {

    const productElement = document.createElement("div");

    productElement.innerHTML = `
      <h3>${product.name}</h3>
      <p>Variant: ${product.variant}</p>
      <p>€${product.price.toFixed(2)}</p>

      <button type="button" onclick="removeFromCart(${index})">
        Remove
      </button>
    `;

    cartContainer.appendChild(productElement);

    total += product.price;
  });

  totalElement.textContent = total.toFixed(2);
}


// DISPLAY CHECKOUT
function displayCheckout() {

  const checkoutContainer = document.getElementById("checkout-items");
  const checkoutTotal = document.getElementById("checkout-total");

  if (!checkoutContainer || !checkoutTotal) {
    return;
  }

  if (cart.length === 0) {

    checkoutContainer.innerHTML = "<p>Your cart is empty.</p>";
    checkoutTotal.textContent = "0.00";

    const form = document.getElementById("checkout-form");

    if (form) {
      form.style.display = "none";
    }

    return;
  }

  checkoutContainer.innerHTML = "";

  let total = 0;

  cart.forEach(function(product) {

    const productElement = document.createElement("div");

    productElement.innerHTML = `
      <p>
        ${product.name} (${product.variant}) — €${product.price.toFixed(2)}
      </p>
    `;

    checkoutContainer.appendChild(productElement);

    total += product.price;
  });

  checkoutTotal.textContent = total.toFixed(2);
}



// CHECKOUT FORM
const checkoutForm = document.getElementById("checkout-form");

if (checkoutForm) {

  const shippingStep = document.getElementById("step-shipping");
  const paymentStep = document.getElementById("step-payment");
  const reviewStep = document.getElementById("step-review");
  const progress = document.getElementById("checkout-progress");

  let currentStep = 1;

  // SHOW CHECKOUT STEP
  function showStep(step) {

    currentStep = step;

    shippingStep.hidden = step !== 1;
    paymentStep.hidden = step !== 2;
    reviewStep.hidden = step !== 3;

    const stepNames = ["Shipping", "Payment", "Review"];

    progress.textContent =
      `Step ${step} of 3 — ${stepNames[step - 1]}`;
  }

  // VALIDATE SHIPPING DETAILS
  function validateShipping() {

    const fields = shippingStep.querySelectorAll("input, select");

    for (const field of fields) {
      if (!field.reportValidity()) {
        return false;
      }
    }

    return true;
  }

// SHIPPING → PAYMENT
document.getElementById("continue-to-payment")
  .addEventListener("click", function() {

    if (validateShipping()) {

      showStep(2);

      trackCheckoutEvent("add_shipping_info", cart, {
        shipping_tier: document.getElementById("shipping-method").value,
        shipping_country: document.getElementById("country").value
      });

    }

  });
  // PAYMENT → SHIPPING
  document.getElementById("back-to-shipping")
    .addEventListener("click", function() {

      showStep(1);

    });

  // PAYMENT → REVIEW
  document.getElementById("continue-to-review")
    .addEventListener("click", function() {

      const country = document.getElementById("country");
      const shipping = document.getElementById("shipping-method");
      const payment = document.getElementById("payment");

      if (!payment.reportValidity()) {
        return;
      }

      document.getElementById("review-country").textContent =
        country.options[country.selectedIndex].text;

      document.getElementById("review-shipping").textContent =
        shipping.options[shipping.selectedIndex].text;

      document.getElementById("review-payment").textContent =
        payment.options[payment.selectedIndex].text;

      showStep(3);
      
      trackCheckoutEvent("add_payment_info", cart, {
        payment_type: payment.value
      });

    });

  // REVIEW → PAYMENT
  document.getElementById("back-to-payment")
    .addEventListener("click", function() {

      showStep(2);

    });

  // PREVENT EARLY FORM SUBMISSION
  checkoutForm.addEventListener("keydown", function(event) {

    if (
      event.key === "Enter" &&
      event.target.tagName === "INPUT" &&
      currentStep !== 3
    ) {
      event.preventDefault();
    }

  });

  // COMPLETE PURCHASE
  checkoutForm.addEventListener("submit", function(event) {

    event.preventDefault();

    if (currentStep !== 3 || cart.length === 0) {
      return;
    }

    const total = cart.reduce(function(sum, product) {
      return sum + product.price;
    }, 0);

    const order = {
      transactionId: "ORDER-" + crypto.randomUUID(),
      items: cart,
      total: total,
      country: document.getElementById("country").value,
      shippingTier: document.getElementById("shipping-method").value,
      paymentType: document.getElementById("payment").value
    };

    // Save completed order.
    localStorage.setItem("lastOrder", JSON.stringify(order));

    // Empty cart.
    cart = [];
    localStorage.setItem("cart", JSON.stringify(cart));

   // Mark new purchase for tracking.
sessionStorage.setItem(
  "pendingPurchaseId",
  order.transactionId
);

// Open confirmation page.
window.location.href = "purchase.html";
  });

  if (cart.length === 0) {
    progress.hidden = true;
  }

}

// DISPLAY PURCHASE
function displayPurchase() {

  const orderIdElement = document.getElementById("order-id");
  const purchaseContainer = document.getElementById("purchase-items");
  const purchaseTotal = document.getElementById("purchase-total");

  if (!orderIdElement || !purchaseContainer || !purchaseTotal) {
    return;
  }

  const order = JSON.parse(localStorage.getItem("lastOrder"));

  if (!order) {
    purchaseContainer.innerHTML = "<p>No recent order found.</p>";
    purchaseTotal.textContent = "0.00";
    return;
  }

  orderIdElement.textContent = order.transactionId;

  purchaseContainer.innerHTML = "";

  order.items.forEach(function(product) {

    const productElement = document.createElement("div");

    productElement.innerHTML = `
      <p>
        ${product.name} (${product.variant}) — €${product.price.toFixed(2)}
      </p>
    `;

    purchaseContainer.appendChild(productElement);

  });

  purchaseTotal.textContent = order.total.toFixed(2);
  const pendingPurchaseId = sessionStorage.getItem("pendingPurchaseId");

if (pendingPurchaseId === order.transactionId) {

  sessionStorage.removeItem("pendingPurchaseId");

  trackCheckoutEvent("purchase", order.items, {
    transaction_id: order.transactionId,
    shipping_country: order.country
  });

}
}


// RUN FUNCTIONS
displayCart();
displayCheckout();
displayPurchase();
updateCartCount();

if (document.getElementById("cart-items") && cart.length > 0) {

  trackViewCart(cart);

}

if (document.getElementById("checkout-items") && cart.length > 0) {

  trackCheckoutEvent("begin_checkout", cart);

}
