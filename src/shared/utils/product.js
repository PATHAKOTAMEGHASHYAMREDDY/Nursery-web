/**
 * Price and image helpers. Prices arrive from the API as text ("299.00"),
 * so they must become numbers before they are compared or added.
 */

export const PLACEHOLDER_IMAGE = '/placeholder-plant.svg';

export const toNumber = (value) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
};

/** The price the customer pays for one unit */
export const getPrice = (item) =>
  toNumber(item?.sale_price) || toNumber(item?.mrp) || toNumber(item?.price);

/** The higher price to show crossed out, or null when there is no discount */
export const getOriginalPrice = (item) => {
  const mrp = toNumber(item?.mrp);
  return mrp > getPrice(item) ? mrp : null;
};

/** Discount in whole percent (0 when there is none) */
export const getDiscountPercent = (item) => {
  const mrp = getOriginalPrice(item);
  return mrp ? Math.round(((mrp - getPrice(item)) / mrp) * 100) : 0;
};

/** "1 item", "2 items" */
export const pluralize = (count, singular, plural = `${singular}s`) =>
  `${toNumber(count)} ${toNumber(count) === 1 ? singular : plural}`;

/** onError handler for <img>: show the local plant picture instead of a broken image */
export const showPlaceholder = (event) => {
  event.currentTarget.onerror = null;
  event.currentTarget.src = PLACEHOLDER_IMAGE;
};
