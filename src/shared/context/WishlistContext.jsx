import { createContext, useState, useEffect, useContext, useMemo, useRef, useCallback } from 'react';
import { getStorageItem, setStorageItem, STORAGE_KEYS } from '../utils/storage';
import { wishlistService } from '../services/wishlistService';
import { pluralize } from '../utils/product';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

export const WishlistContext = createContext(null);

// Custom hook to use wishlist context
export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
};

const GUEST = 'guest';

const mapApiItem = (item) => ({
  id: item.product_id,
  productId: item.product_id,
  wishlistItemId: item.id,
  name: item.name,
  price: item.sale_price || item.mrp,
  mrp: item.mrp,
  sale_price: item.sale_price,
  image_url: item.image_url,
  slug: item.slug,
  stock_quantity: item.stock_quantity,
  is_active: item.is_active,
  addedAt: item.created_at,
});

const fetchApiWishlist = async () => {
  const response = await wishlistService.getWishlist();
  if (!Array.isArray(response?.items)) {
    throw new Error('Could not load your wishlist');
  }
  return response.items.map(mapApiItem);
};

export const WishlistProvider = ({ children }) => {
  const [wishlistItems, setWishlistItems] = useState([]);
  const [loadedFor, setLoadedFor] = useState(null); // whose wishlist is on screen
  const { isCustomer, isAuthenticated, user, loading: authLoading } = useAuth();
  const { showToast } = useToast();
  const lastLoad = useRef(Promise.resolve());

  // Whose wishlist should be on screen. Null while the saved login is still being read.
  // Only customers have one in their account. A vendor uses the browser one, like a guest.
  const owner = authLoading ? null : isAuthenticated && isCustomer ? user.id || user.email : GUEST;
  const loading = owner === null || loadedFor !== owner;

  const loadWishlist = useCallback(async () => {
    if (owner === null) return;

    if (owner === GUEST) {
      setWishlistItems(getStorageItem(STORAGE_KEYS.WISHLIST, []));
      setLoadedFor(GUEST);
      return;
    }

    const load = async () => {
      try {
        let items = await fetchApiWishlist();
        const guestItems = getStorageItem(STORAGE_KEYS.WISHLIST, []);

        // Move the guest wishlist into the account (no duplicates)
        if (guestItems.length > 0) {
          setStorageItem(STORAGE_KEYS.WISHLIST, []);
          const newItems = guestItems.filter((guest) => !items.some((item) => item.id === guest.id));
          let moved = 0;

          for (const item of newItems) {
            try {
              await wishlistService.addToWishlist(item.id);
              moved += 1;
            } catch (error) {
              console.error(`Could not move "${item.name}" to the account wishlist:`, error.message);
            }
          }

          if (newItems.length > 0) items = await fetchApiWishlist();
          if (moved > 0) {
            showToast(`${pluralize(moved, 'saved item')} added to your wishlist`, 'success');
          }
        }

        setWishlistItems(items);
      } catch (error) {
        console.error('Error loading wishlist:', error.message);
        setWishlistItems([]);
      } finally {
        setLoadedFor(owner);
      }
    };

    // One load at a time, so the guest wishlist is never merged twice
    lastLoad.current = lastLoad.current.then(load);
    await lastLoad.current;
  }, [owner, showToast]);

  // Load wishlist on start, login and logout
  useEffect(() => {
    loadWishlist();
  }, [loadWishlist]);

  // Save the guest wishlist in the browser
  useEffect(() => {
    if (owner === GUEST && loadedFor === GUEST) {
      setStorageItem(STORAGE_KEYS.WISHLIST, wishlistItems);
    }
  }, [wishlistItems, owner, loadedFor]);

  const value = useMemo(() => {
    const isGuest = owner === GUEST;
    const isInWishlist = (productId) => wishlistItems.some((item) => item.id === productId);

    /** Add product to wishlist */
    const addToWishlist = async (product) => {
      const productId = product.productId || product.id;

      if (isInWishlist(productId)) {
        showToast('Already in wishlist', 'info');
        return false;
      }

      if (isGuest) {
        setWishlistItems((items) => [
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
            addedAt: new Date().toISOString(),
          },
        ]);
      } else {
        try {
          await wishlistService.addToWishlist(productId);
          await loadWishlist();
        } catch (error) {
          showToast(error.message || 'Failed to add to wishlist', 'error');
          return false;
        }
      }

      showToast(`Added ${product.name} to wishlist`, 'success');
      return true;
    };

    /** Remove product from wishlist */
    const removeFromWishlist = async (productId) => {
      if (!isGuest) {
        try {
          await wishlistService.removeFromWishlist(productId);
        } catch (error) {
          // 404: it is already gone on the server
          if (error.status !== 404) {
            showToast(error.message || 'Failed to remove from wishlist', 'error');
            return false;
          }
        }
      }

      setWishlistItems((items) => items.filter((item) => item.id !== productId));
      showToast('Removed from wishlist', 'success');
      return true;
    };

    /** Clear entire wishlist */
    const clearWishlist = async () => {
      if (!isGuest) {
        try {
          await wishlistService.clearWishlist();
        } catch (error) {
          showToast(error.message || 'Failed to clear wishlist', 'error');
          return;
        }
      }
      setWishlistItems([]);
    };

    /** Add if not present, remove if present */
    const toggleWishlist = (product) => {
      const productId = product.productId || product.id;
      return isInWishlist(productId) ? removeFromWishlist(productId) : addToWishlist(product);
    };

    return {
      wishlistItems,
      wishlistCount: wishlistItems.length,
      loading,
      addToWishlist,
      removeFromWishlist,
      clearWishlist,
      isInWishlist,
      toggleWishlist,
    };
  }, [wishlistItems, owner, loading, loadWishlist, showToast]);

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
};
