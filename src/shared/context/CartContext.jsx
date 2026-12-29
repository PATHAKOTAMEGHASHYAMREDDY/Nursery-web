import { createContext, useState, useEffect, useContext, useMemo, useRef, useCallback } from 'react';
import { getStorageItem, setStorageItem, STORAGE_KEYS } from '../utils/storage';
import { cartService } from '../services/cartService';
import { getPrice, pluralize } from '../utils/product';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

export const CartContext = createContext(null);

// Custom hook to use cart context
export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

const GUEST = 'guest';

const mapApiItem = (item) => ({
  id: item.product_id,
  productId: item.product_id,
  cartItemId: item.id, // Backend cart_items.id - needed for updates and deletes
  name: item.name,
  price: item.sale_price || item.mrp,
  mrp: item.mrp,
  sale_price: item.sale_price,
  image_url: item.image_url,
  slug: item.slug,
  stock_quantity: item.stock_quantity,
  weight_kg: item.weight_kg || 0,
  quantity: item.quantity,
  is_active: item.is_active,
});

const fetchApiCart = async () => {
  const response = await cartService.getCart();
  if (!Array.isArray(response?.items)) {
    throw new Error('Could not load your cart');
  }
  return response.items.map(mapApiItem);
};

/** Stock may be unknown on very old saved carts; then there is no limit here */
const stockLimit = (item) =>
  item?.stock_quantity === undefined || item?.stock_quantity === null
    ? Infinity
    : Number(item.stock_quantity);

/**
 * Move the guest cart into the account cart.
 * Quantities are added together, but never above the stock.
 */
const mergeGuestCart = async (guestItems, accountItems) => {
  let moved = 0;
  const failed = [];

  for (const guestItem of guestItems) {
    const existing = accountItems.find((item) => item.id === guestItem.id);
    try {
      if (existing) {
        const quantity = Math.min(existing.quantity + guestItem.quantity, stockLimit(existing));
        if (quantity > existing.quantity) {
          await cartService.updateCartItem(existing.cartItemId, quantity);
        }
      } else {
        await cartService.addToCart({
          productId: guestItem.id,
          quantity: Math.min(guestItem.quantity, stockLimit(guestItem)),
        });
      }
      moved += 1;
    } catch (error) {
      console.error(`Could not move "${guestItem.name}" to the account cart:`, error.message);
      failed.push({ item: guestItem, status: error.status });
    }
  }

  return { moved, failed };
};

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [loadedFor, setLoadedFor] = useState(null); // whose cart is on screen
  const { isCustomer, isAuthenticated, user, loading: authLoading } = useAuth();
  const { showToast } = useToast();
  const lastLoad = useRef(Promise.resolve());

  // Whose cart should be on screen. Null while the saved login is still being read.
  // Only customers have one in their account. A vendor uses the browser one, like a guest.
  const owner = authLoading ? null : isAuthenticated && isCustomer ? user.id || user.email : GUEST;
  const loading = owner === null || loadedFor !== owner;

  const loadCart = useCallback(async () => {
    if (owner === null) return;

    if (owner === GUEST) {
      setCartItems(getStorageItem(STORAGE_KEYS.CART, []));
      setLoadedFor(GUEST);
      return;
    }

    const load = async () => {
      try {
        let items = await fetchApiCart();
        const guestItems = getStorageItem(STORAGE_KEYS.CART, []);

        if (guestItems.length > 0) {
          setStorageItem(STORAGE_KEYS.CART, []);
          const { moved, failed } = await mergeGuestCart(guestItems, items);
          items = await fetchApiCart();

          // Keep items that failed only because of the network, to try again next time
          const retryLater = failed.filter(({ status }) => !status || status >= 500);
          setStorageItem(STORAGE_KEYS.CART, retryLater.map(({ item }) => item));

          if (failed.length === 0) {
            showToast(`${pluralize(moved, 'saved item')} added to your cart`, 'success');
          } else {
            showToast(
              `${pluralize(failed.length, 'saved item')} could not be added to your cart`,
              'warning'
            );
          }
        }

        setCartItems(items);
      } catch (error) {
        console.error('Error loading cart:', error.message);
        setCartItems([]);
        if (error.status !== 401) {
          showToast(error.message || 'Could not load your cart', 'error');
        }
      } finally {
        setLoadedFor(owner);
      }
    };

    // One load at a time, so the guest cart is never merged twice
    lastLoad.current = lastLoad.current.then(load);
    await lastLoad.current;
  }, [owner, showToast]);

  // Load cart on start, login and logout
  useEffect(() => {
    loadCart();
  }, [loadCart]);

  // Save the guest cart in the browser
  useEffect(() => {
    if (owner === GUEST && loadedFor === GUEST) {
      setStorageItem(STORAGE_KEYS.CART, cartItems);
    }
  }, [cartItems, owner, loadedFor]);

  const value = useMemo(() => {
    const isGuest = owner === GUEST;

    /** Add item to cart. Returns true when it was added. */
    const addToCart = async (product, quantity = 1) => {
      const productId = product.productId || product.id;

      if (isGuest) {
        const existing = cartItems.find((item) => item.id === productId);
        const newQuantity = (existing?.quantity || 0) + quantity;
        const stock = stockLimit(product);

        if (newQuantity > stock) {
          showToast(
            stock === 0
              ? `${product.name} is out of stock`
              : existing
              ? `Only ${stock} in stock, and ${existing.quantity} already in your cart`
              : `Only ${stock} in stock`,
            'error'
          );
          return false;
        }

        if (existing) {
          setCartItems((items) =>
            items.map((item) =>
              item.id === productId
                ? { ...item, quantity: newQuantity, stock_quantity: product.stock_quantity ?? item.stock_quantity }
                : item
            )
          );
          showToast(`Updated ${product.name} quantity`, 'success');
        } else {
          setCartItems((items) => [
            ...items,
            {
              id: productId,
              productId,
              name: product.name,
              price: product.sale_price || product.mrp,
              mrp: product.mrp,
              sale_price: product.sale_price,
              image_url: product.image_url || product.images?.[0]?.image_url || null,
              slug: product.slug,
              stock_quantity: product.stock_quantity,
              weight_kg: product.weight_kg || 0,
              quantity,
            },
          ]);
          showToast(`Added ${product.name} to cart`, 'success');
        }
        return true;
      }

      try {
        await cartService.addToCart({ productId, quantity });
        await loadCart();
        showToast(`Added ${product.name} to cart`, 'success');
        return true;
      } catch (error) {
        showToast(error.message || 'Failed to add to cart', 'error');
        return false;
      }
    };

    /** Remove item from cart. Returns true when it was removed. */
    const removeFromCart = async (productId) => {
      const item = cartItems.find((cartItem) => cartItem.id === productId);
      if (!item) return false;

      if (!isGuest) {
        try {
          await cartService.removeFromCart(item.cartItemId);
        } catch (error) {
          // 404: it is already gone on the server
          if (error.status !== 404) {
            showToast(error.message || 'Failed to remove item', 'error');
            return false;
          }
        }
      }

      setCartItems((items) => items.filter((cartItem) => cartItem.id !== productId));
      showToast('Item removed from cart', 'success');
      return true;
    };

    /** Update cart item quantity. Returns true when it was changed. */
    const updateQuantity = async (productId, quantity) => {
      if (quantity <= 0) return removeFromCart(productId);

      const item = cartItems.find((cartItem) => cartItem.id === productId);
      if (!item) return false;

      if (isGuest) {
        if (quantity > stockLimit(item)) {
          showToast(`Only ${item.stock_quantity} in stock`, 'error');
          return false;
        }
      } else {
        try {
          await cartService.updateCartItem(item.cartItemId, quantity);
        } catch (error) {
          showToast(error.message || 'Failed to update quantity', 'error');
          return false;
        }
      }

      setCartItems((items) =>
        items.map((cartItem) => (cartItem.id === productId ? { ...cartItem, quantity } : cartItem))
      );
      if (!isGuest) showToast('Quantity updated', 'success');
      return true;
    };

    /** Clear entire cart */
    const clearCart = async () => {
      setCartItems([]);
      setStorageItem(STORAGE_KEYS.CART, []);
      if (!isGuest) {
        try {
          await cartService.clearCart();
        } catch (error) {
          console.error('Error clearing cart:', error.message);
        }
      }
    };

    return {
      cartItems,
      cartCount: cartItems.reduce((total, item) => total + item.quantity, 0),
      subtotal: cartItems.reduce((total, item) => total + getPrice(item) * item.quantity, 0),
      totalWeight: cartItems.reduce(
        (total, item) => total + Number(item.weight_kg || 0) * item.quantity,
        0
      ),
      loading,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      getCartItem: (productId) => cartItems.find((item) => item.id === productId),
      isInCart: (productId) => cartItems.some((item) => item.id === productId),
      refreshCart: loadCart,
    };
  }, [cartItems, owner, loading, loadCart, showToast]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};
