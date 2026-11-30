"use strict";

const money = value => Math.round((Number(value) + Number.EPSILON) * 100) / 100;
const ceilMoney = value => Math.ceil((Number(value) - Number.EPSILON) * 100) / 100;

function minimumPrice(cost, marginPercent) {
  const c = Number(cost);
  const margin = Number(marginPercent);
  if (!Number.isFinite(c) || c < 0 || !Number.isFinite(margin) || margin < 0 || margin >= 100) {
    throw new Error("Invalid pricing policy");
  }
  return ceilMoney(c / (1 - margin / 100));
}

function evaluateOffer({ cost, listedPrice, marginPercent, offer }) {
  const floor = minimumPrice(cost, marginPercent);
  const listed = money(listedPrice);
  const proposed = money(offer);
  if (listed < floor) throw new Error("List price is below the configured margin floor");
  if (!Number.isFinite(proposed) || proposed < 0) throw new Error("Invalid offer");
  const accepted = proposed >= floor;
  const counterOffer = accepted ? proposed : Math.min(listed, Math.max(floor, money((floor + listed) / 2)));
  return {
    accepted,
    minimumPrice: floor,
    offer: proposed,
    profit: money(proposed - cost),
    margin: proposed > 0 ? money(((proposed - cost) / proposed) * 100) : 0,
    counterOffer: money(counterOffer)
  };
}

function calculateCart(items, discount = 0) {
  const lines = items.map(item => {
    const quantity = Number(item.quantity);
    const unitPrice = Number(item.unitPrice);
    if (quantity <= 0 || unitPrice < 0) throw new Error("Invalid cart item");
    return { ...item, lineTotal: money(quantity * unitPrice) };
  });
  const subtotal = money(lines.reduce((sum, item) => sum + item.lineTotal, 0));
  const safeDiscount = Math.max(0, Math.min(money(discount), subtotal));
  return { lines, subtotal, discount: safeDiscount, total: money(subtotal - safeDiscount) };
}

function buildUpiUri({ upiId, businessName, amount, orderId }) {
  if (!/^[\w.-]+@[\w.-]+$/.test(String(upiId || ""))) throw new Error("Invalid UPI ID");
  const query = new URLSearchParams({
    pa: upiId,
    pn: businessName,
    am: money(amount).toFixed(2),
    cu: "INR",
    tn: orderId
  });
  return `upi://pay?${query.toString()}`;
}

function checkout({ cart, inventory, discount = 0 }) {
  if (!cart.length) throw new Error("Cart is empty");
  const pricedCart = cart.map(item => {
    const product = inventory.find(candidate => candidate.id === item.productId);
    return {
      ...item,
      cost: item.cost ?? product?.cost,
      marginPercent: item.marginPercent ?? product?.marginPercent
    };
  });
  const bill = calculateCart(pricedCart, discount);
  let discountHeadroom = 0;
  for (const item of pricedCart) {
    if (item.cost !== undefined && item.marginPercent !== undefined) {
      const floor = minimumPrice(item.cost, item.marginPercent);
      if (money(item.unitPrice) < floor) throw new Error(`Price below margin floor: ${item.name}`);
      discountHeadroom += (money(item.unitPrice) - floor) * Number(item.quantity);
    }
  }
  if (money(bill.discount) > money(discountHeadroom)) {
    throw new Error(`Discount exceeds safe margin allowance of ₹${money(discountHeadroom).toFixed(2)}`);
  }
  const nextInventory = inventory.map(product => ({ ...product }));
  for (const item of pricedCart) {
    const product = nextInventory.find(p => p.id === item.productId);
    if (!product) throw new Error(`Product not found: ${item.name}`);
    if (product.stock < item.quantity) throw new Error(`Insufficient stock: ${item.name}`);
    product.stock = money(product.stock - item.quantity);
  }
  return { bill, inventory: nextInventory };
}

module.exports = { money, minimumPrice, evaluateOffer, calculateCart, buildUpiUri, checkout };
