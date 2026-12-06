import { createContext, useState, useEffect, useContext, useMemo } from 'react';
import { getStorageItem, setStorageItem, STORAGE_KEYS } from '../utils/storage';
import { cartService } from '../services/cartService';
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

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const { isAuthenticated, user } = useAuth();
  const { showToast } = useToast();

  // Load cart on mount (from API if logged in, localStorage if guest)
  useEffect(() => {
    loadCart();
  }, [isAuthenticated]);

  // Listen for auth:logout event to clear cart
  useEffect(() => {
    const handleLogout = () => {
      setCartItems([]);
      setStorageItem(STORAGE_KEYS.CART, []);
    };
    
    window.addEventListener('auth:logout', handleLogout);
    return () => window.removeEventListener('auth:logout', handleLogout);
  }, []);

  // Save to localStorage for guest users (not for authenticated users)
  useEffect(() => {
    if (!loading && !isAuthenticated && !syncing) {
      setStorageItem(STORAGE_KEYS.CART, cartItems);
    }
  }, [cartItems, loading, isAuthenticated, syncing]);

  /**
   * Load cart from API (authenticated) or localStorage (guest)
   * ALWAYS checks for localStorage data to migrate when user is logged in
   */
  const loadCart = async () => {
    setLoading(true);
    try {
      if (isAuthenticated) {
        // STEP 1: Check for localStorage cart FIRST (before fetching from API)
        const localCart = getStorageItem(STORAGE_KEYS.CART, []);
        const hasLocalCart = localCart.length > 0;
        
        if (hasLocalCart) {
          console.log(`📦 Found ${localCart.length} items in localStorage cart - will sync to database`);
        }

        // STEP 2: Fetch current cart from API (database)
        const response = await cartService.getCart();
        console.log('📡 API Response:', response);
        console.log('📡 Response type:', typeof response);
        console.log('📡 Response.items:', response?.items);
        console.log('📡 Items is array?', Array.isArray(response?.items));
        
        if (response && response.items && Array.isArray(response.items)) {
          const apiItems = response.items.map(item => ({
            id: item.product_id,
            productId: item.product_id,
            cartItemId: item.id, // Backend cart_items.id - REQUIRED for updates/deletes
            name: item.name,
            price: item.sale_price || item.mrp,
            mrp: item.mrp,
            sale_price: item.sale_price,
            image_url: item.image_url,
            slug: item.slug,
            stock_quantity: item.stock_quantity,
            weight_kg: item.weight_kg || 0,
            quantity: item.quantity,
            is_active: item.is_active
          }));
          
          console.log('✅ Mapped API items:', apiItems);

          // STEP 3: If localStorage has items, sync them to database
          if (hasLocalCart) {
            console.log('🔄 Syncing localStorage → Database...');
            console.log('  Local items:', localCart.length);
            console.log('  Database items:', apiItems.length);
            await syncLocalCartToAPI(localCart, apiItems);
          } else {
            // No local cart, just use database cart
            console.log(`✅ Database cart loaded: ${apiItems.length} items`);
            setCartItems(apiItems);
            
            // Clear localStorage to prevent stale data issues
            setStorageItem(STORAGE_KEYS.CART, []);
          }
        } else {
          console.error('❌ Failed to load cart - invalid response structure');
          console.error('   Expected: { items: [...] }');
          console.error('   Got:', response);
          
          // If API fails but we have localStorage, use it
          if (hasLocalCart) {
            console.warn('⚠️ Using localStorage cart as fallback');
            setCartItems(localCart);
          } else {
            setCartItems([]);
          }
        }
      } else {
        // Guest: load from localStorage only
        const storedCart = getStorageItem(STORAGE_KEYS.CART, []);
        setCartItems(storedCart);
        console.log(`👤 Guest cart loaded: ${storedCart.length} items`);
      }
    } catch (error) {
      console.error('Error loading cart:', error);
      
      // Always try localStorage as fallback
      const storedCart = getStorageItem(STORAGE_KEYS.CART, []);
      if (storedCart.length > 0) {
        console.warn('Using localStorage cart as fallback after error');
        setCartItems(storedCart);
      } else {
        setCartItems([]);
      }
    } finally {
      setLoading(false);
    }
  };

  /**
   * Sync localStorage cart to database when user logs in
   * This runs EVERY TIME a logged-in user loads the page if localStorage has items
   */
  const syncLocalCartToAPI = async (localCart, apiCart) => {
    setSyncing(true);
    
    console.log('🔄 Starting cart sync...');
    let syncedCount = 0;
    let mergedCount = 0;
    let failedCount = 0;
    
    try {
      // Start with database cart items
      const mergedItems = [...apiCart];

      // Process each localStorage item
      for (const localItem of localCart) {
        const existingItem = apiCart.find(item => item.id === localItem.id);
        
        if (existingItem) {
          // Item exists in both - MERGE quantities
          const newQuantity = existingItem.quantity + localItem.quantity;
          console.log(`  🔀 Merging "${localItem.name}": ${existingItem.quantity} + ${localItem.quantity} = ${newQuantity}`);
          
          try {
            const response = await cartService.updateCartItem(existingItem.cartItemId, newQuantity);
            if (response.success) {
              existingItem.quantity = newQuantity;
              mergedCount++;
            } else {
              console.error(`  ❌ Failed to merge: ${response.message}`);
              failedCount++;
            }
          } catch (error) {
            console.error(`  ❌ Failed to merge "${localItem.name}":`, error.message);
            failedCount++;
          }
        } else {
          // New item - ADD to database
          console.log(`  ➕ Adding new item "${localItem.name}" (qty: ${localItem.quantity})`);
          
          try {
            const response = await cartService.addToCart({
              productId: localItem.id,
              quantity: localItem.quantity
            });
            
            if (response && response.item) {
              // Add to merged items (need to reload to get cartItemId, but add for immediate display)
              mergedItems.push({
                ...localItem,
                cartItemId: response.item?.id // Backend might return the created item
              });
              syncedCount++;
            } else {
              console.error(`  ❌ Failed to add: ${response?.message}`);
              failedCount++;
            }
          } catch (error) {
            console.error(`  ❌ Failed to add "${localItem.name}":`, error.message);
            failedCount++;
          }
        }
      }

      // Reload cart from database to ensure consistency
      console.log('🔄 Reloading cart from database...');
      const finalResponse = await cartService.getCart();
      if (finalResponse && finalResponse.items) {
        const finalItems = finalResponse.items.map(item => ({
          id: item.product_id,
          productId: item.product_id,
          cartItemId: item.id,
          name: item.name,
          price: item.sale_price || item.mrp,
          mrp: item.mrp,
          sale_price: item.sale_price,
          image_url: item.image_url,
          slug: item.slug,
          stock_quantity: item.stock_quantity,
          weight_kg: item.weight_kg || 0,
          quantity: item.quantity,
          is_active: item.is_active
        }));
        setCartItems(finalItems);
      } else {
        // Fallback to merged items if reload fails
        setCartItems(mergedItems);
      }

      // ALWAYS clear localStorage after sync attempt (success or partial failure)
      console.log('🧹 Clearing localStorage cart...');
      setStorageItem(STORAGE_KEYS.CART, []);

      // Show appropriate message
      const totalItems = localCart.length;
      const successCount = syncedCount + mergedCount;
      
      if (failedCount === 0) {
        console.log(`✅ Sync complete: ${syncedCount} added, ${mergedCount} merged`);
        showToast(`Cart synced! ${successCount} item(s) moved to database`, 'success');
      } else if (successCount > 0) {
        console.log(`⚠️ Partial sync: ${successCount}/${totalItems} items synced, ${failedCount} failed`);
        showToast(`${successCount}/${totalItems} items synced (${failedCount} failed)`, 'warning');
      } else {
        console.error(`❌ Sync failed: 0/${totalItems} items synced`);
        showToast('Cart sync failed - please try again', 'error');
      }
      
    } catch (error) {
      console.error('❌ Critical error during sync:', error);
      
      // On critical error, still clear localStorage and use API cart
      setStorageItem(STORAGE_KEYS.CART, []);
      setCartItems(apiCart);
      
      showToast('Cart sync error - using database cart', 'error');
    } finally {
      setSyncing(false);
    }
  };

  /**
   * Add item to cart (API for logged in, localStorage for guest)
   */
  const addToCart = async (product, quantity = 1) => {
    console.log('🛒 Adding to cart:', product, 'quantity:', quantity);
    
    if (isAuthenticated) {
      // Logged in: add to API
      try {
        const response = await cartService.addToCart({
          productId: product.id || product.productId,
          quantity
        });

        if (response && response.item) {
          // Reload cart from API
          await loadCart();
          showToast(`Added ${product.name} to cart`, 'success');
        } else {
          showToast(response?.message || 'Failed to add to cart', 'error');
        }
      } catch (error) {
        console.error('Error adding to cart:', error);
        showToast(error.message || 'Failed to add to cart', 'error');
      }
    } else {
      // Guest: add to localStorage
      setCartItems((prevItems) => {
        const productId = product.productId || product.id;
        const existingItem = prevItems.find((item) => item.id === productId);

        if (existingItem) {
          const updated = prevItems.map((item) =>
            item.id === productId
              ? { ...item, quantity: item.quantity + quantity }
              : item
          );
          showToast(`Updated ${product.name} quantity`, 'success');
          return updated;
        }

        const imageUrl = product.image_url || 
                        (product.images && product.images[0]?.image_url) || 
                        null;
        
        const cartItem = {
          id: productId,
          productId: productId,
          name: product.name,
          price: product.sale_price || product.mrp,
          mrp: product.mrp,
          sale_price: product.sale_price,
          image_url: imageUrl,
          slug: product.slug,
          stock_quantity: product.stock_quantity,
          weight_kg: product.weight_kg || 0,
          quantity
        };

        showToast(`Added ${product.name} to cart`, 'success');
        return [...prevItems, cartItem];
      });
    }
  };

  /**
   * Update cart item quantity
   */
  const updateQuantity = async (productId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }

    if (isAuthenticated) {
      // Logged in: update via API
      const item = cartItems.find(item => item.id === productId);
      
      if (!item) {
        console.error('❌ Item not found in cart:', productId);
        showToast('Item not found in cart', 'error');
        return;
      }
      
      if (!item.cartItemId) {
        console.error('❌ Cart item ID missing - cannot update');
        console.error('   Item:', item);
        console.error('   This item may be from localStorage - reloading cart...');
        
        // Try to reload cart to get cartItemId from database
        await loadCart();
        showToast('Cart reloaded - please try again', 'warning');
        return;
      }

      try {
        console.log(`🔄 Updating cart item ${item.cartItemId} to quantity ${quantity}`);
        const response = await cartService.updateCartItem(item.cartItemId, quantity);
        
        if (response && response.item) {
          setCartItems(prevItems =>
            prevItems.map(item =>
              item.id === productId ? { ...item, quantity } : item
            )
          );
          showToast('Quantity updated', 'success');
        } else {
          showToast(response?.message || 'Failed to update quantity', 'error');
        }
      } catch (error) {
        console.error('Error updating quantity:', error);
        showToast(error.message || 'Failed to update quantity', 'error');
      }
    } else {
      // Guest: update localStorage
      setCartItems((prevItems) =>
        prevItems.map((item) =>
          item.id === productId ? { ...item, quantity } : item
        )
      );
    }
  };

  /**
   * Remove item from cart
   */
  const removeFromCart = async (productId) => {
    if (isAuthenticated) {
      // Logged in: remove via API
      const item = cartItems.find(item => item.id === productId);
      
      if (!item) {
        console.error('❌ Item not found in cart:', productId);
        showToast('Item not found in cart', 'error');
        return;
      }
      
      if (!item.cartItemId) {
        console.error('❌ Cart item ID missing - removing from local state only');
        console.error('   Item:', item);
        
        // Optimistic delete: remove from UI even if API call would fail
        setCartItems(prevItems => prevItems.filter(item => item.id !== productId));
        showToast('Item removed from cart', 'success');
        return;
      }

      try {
        console.log(`🗑️ Removing cart item ${item.cartItemId}`);
        const response = await cartService.removeFromCart(item.cartItemId);
        
        if (response && response.message) {
          setCartItems(prevItems => prevItems.filter(item => item.id !== productId));
          showToast('Item removed from cart', 'success');
        } else {
          // Try optimistic delete even if API fails
          setCartItems(prevItems => prevItems.filter(item => item.id !== productId));
          showToast(response?.message || 'Item removed (may need refresh)', 'warning');
        }
      } catch (error) {
        console.error('Error removing item:', error);
        
        // Optimistic delete on error too
        setCartItems(prevItems => prevItems.filter(item => item.id !== productId));
        showToast('Item removed (may need refresh)', 'warning');
      }
    } else {
      // Guest: remove from localStorage
      setCartItems((prevItems) => prevItems.filter((item) => item.id !== productId));
      showToast('Item removed from cart', 'success');
    }
  };

  /**
   * Clear entire cart
   */
  const clearCart = async () => {
    console.log('🧹 Clearing cart...');
    
    if (isAuthenticated) {
      // Logged in: clear via API
      try {
        const response = await cartService.clearCart();
        console.log('  API clear response:', response);
        
        if (response.success) {
          console.log('  ✅ Cart cleared on server');
          setCartItems([]);
          
          // Also clear localStorage to prevent any stale data
          setStorageItem(STORAGE_KEYS.CART, []);
          console.log('  ✅ localStorage cleared');
        } else {
          console.error('  ❌ Failed to clear cart:', response);
          // Optimistic clear: remove from UI anyway
          setCartItems([]);
          setStorageItem(STORAGE_KEYS.CART, []);
        }
      } catch (error) {
        console.error('  ❌ Error clearing cart:', error);
        // Optimistic clear: remove from UI anyway
        setCartItems([]);
        setStorageItem(STORAGE_KEYS.CART, []);
      }
    } else {
      // Guest: clear localStorage
      console.log('  👤 Guest cart - clearing localStorage');
      setCartItems([]);
      setStorageItem(STORAGE_KEYS.CART, []);
    }
    
    console.log('✅ Cart clear complete');
  };

  const getCartItem = (productId) => {
    return cartItems.find((item) => item.id === productId);
  };

  const isInCart = (productId) => {
    return cartItems.some((item) => item.id === productId);
  };

  // Calculate totals (fix: handle null sale_price)
  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);
  
  const subtotal = cartItems.reduce(
    (total, item) => total + (item.sale_price || item.price || 0) * item.quantity,
    0
  );

  const totalWeight = cartItems.reduce(
    (total, item) => total + (item.weight_kg || 0) * item.quantity,
    0
  );

  const value = useMemo(() => ({
    cartItems,
    cartCount,
    subtotal,
    totalWeight,
    loading,
    syncing,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    getCartItem,
    isInCart,
  }), [cartItems, cartCount, subtotal, totalWeight, loading, syncing]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};
