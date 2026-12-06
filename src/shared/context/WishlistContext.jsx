import { createContext, useState, useEffect, useContext, useMemo } from 'react';
import { getStorageItem, setStorageItem, STORAGE_KEYS } from '../utils/storage';
import { wishlistService } from '../services/wishlistService';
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

export const WishlistProvider = ({ children }) => {
  const [wishlistItems, setWishlistItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const { isAuthenticated, user } = useAuth();
  const { showToast } = useToast();

  // Load wishlist on mount (from API if logged in, localStorage if guest)
  useEffect(() => {
    loadWishlist();
  }, [isAuthenticated]);

  // Listen for auth:logout event to clear wishlist
  useEffect(() => {
    const handleLogout = () => {
      setWishlistItems([]);
      setStorageItem(STORAGE_KEYS.WISHLIST, []);
    };
    
    window.addEventListener('auth:logout', handleLogout);
    return () => window.removeEventListener('auth:logout', handleLogout);
  }, []);

  // Save to localStorage for guest users
  useEffect(() => {
    if (!loading && !isAuthenticated && !syncing) {
      setStorageItem(STORAGE_KEYS.WISHLIST, wishlistItems);
    }
  }, [wishlistItems, loading, isAuthenticated, syncing]);

  /**
   * Load wishlist from API (authenticated) or localStorage (guest)
   * ALWAYS checks for localStorage data to migrate when user is logged in
   */
  const loadWishlist = async () => {
    setLoading(true);
    try {
      if (isAuthenticated) {
        // STEP 1: Check for localStorage wishlist FIRST (before fetching from API)
        const localWishlist = getStorageItem(STORAGE_KEYS.WISHLIST, []);
        const hasLocalWishlist = localWishlist.length > 0;
        
        if (hasLocalWishlist) {
          console.log(`💝 Found ${localWishlist.length} items in localStorage wishlist - will sync to database`);
        }

        // STEP 2: Fetch current wishlist from API (database)
        const response = await wishlistService.getWishlist();
        console.log('💝 API Response:', response);
        console.log('💝 Response type:', typeof response);
        console.log('💝 Response.items:', response?.items);
        console.log('💝 Items is array?', Array.isArray(response?.items));
        
        if (response && response.items && Array.isArray(response.items)) {
          const apiItems = response.items.map(item => ({
            id: item.product_id,
            productId: item.product_id,
            wishlistItemId: item.id, // Backend wishlist_items.id - REQUIRED for deletes
            name: item.name,
            price: item.sale_price || item.mrp,
            mrp: item.mrp,
            sale_price: item.sale_price,
            image_url: item.image_url,
            slug: item.slug,
            stock_quantity: item.stock_quantity,
            is_active: item.is_active,
            addedAt: item.created_at
          }));
          
          console.log('✅ Mapped API items:', apiItems);

          // STEP 3: If localStorage has items, sync them to database
          if (hasLocalWishlist) {
            console.log('🔄 Syncing localStorage → Database...');
            console.log('  Local items:', localWishlist.length);
            console.log('  Database items:', apiItems.length);
            await syncLocalWishlistToAPI(localWishlist, apiItems);
          } else {
            // No local wishlist, just use database wishlist
            console.log(`✅ Database wishlist loaded: ${apiItems.length} items`);
            setWishlistItems(apiItems);
            
            // Clear localStorage to prevent stale data issues
            setStorageItem(STORAGE_KEYS.WISHLIST, []);
          }
        } else {
          console.error('❌ Failed to load wishlist - invalid response structure');
          console.error('   Expected: { items: [...] }');
          console.error('   Got:', response);
          
          // If API fails but we have localStorage, use it
          if (hasLocalWishlist) {
            console.warn('⚠️ Using localStorage wishlist as fallback');
            setWishlistItems(localWishlist);
          } else {
            setWishlistItems([]);
          }
        }
      } else {
        // Guest: load from localStorage only
        const storedWishlist = getStorageItem(STORAGE_KEYS.WISHLIST, []);
        setWishlistItems(storedWishlist);
        console.log(`👤 Guest wishlist loaded: ${storedWishlist.length} items`);
      }
    } catch (error) {
      console.error('Error loading wishlist:', error);
      
      // Always try localStorage as fallback
      const storedWishlist = getStorageItem(STORAGE_KEYS.WISHLIST, []);
      if (storedWishlist.length > 0) {
        console.warn('Using localStorage wishlist as fallback after error');
        setWishlistItems(storedWishlist);
      } else {
        setWishlistItems([]);
      }
    } finally {
      setLoading(false);
    }
  };

  /**
   * Sync localStorage wishlist to database when user logs in
   * This runs EVERY TIME a logged-in user loads the page if localStorage has items
   */
  const syncLocalWishlistToAPI = async (localWishlist, apiWishlist) => {
    setSyncing(true);
    
    console.log('💝 Starting wishlist sync...');
    let syncedCount = 0;
    let skippedCount = 0;
    let failedCount = 0;
    
    try {
      // Start with database wishlist items
      const mergedItems = [...apiWishlist];
      const apiProductIds = new Set(apiWishlist.map(item => item.id));

      // Process each localStorage item
      for (const localItem of localWishlist) {
        if (apiProductIds.has(localItem.id)) {
          // Item already in database - SKIP (no duplicates)
          console.log(`  ⏭️ Skipping "${localItem.name}" - already in database`);
          skippedCount++;
        } else {
          // New item - ADD to database
          console.log(`  ➕ Adding "${localItem.name}" to database wishlist`);
          
          try {
            const response = await wishlistService.addToWishlist(localItem.id);
            if (response && response.item) {
              mergedItems.push({
                ...localItem,
                wishlistItemId: response.item?.id,
                addedAt: new Date().toISOString()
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

      // Reload wishlist from database to ensure consistency
      console.log('🔄 Reloading wishlist from database...');
      const finalResponse = await wishlistService.getWishlist();
      if (finalResponse && finalResponse.items) {
        const finalItems = finalResponse.items.map(item => ({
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
          addedAt: item.created_at
        }));
        setWishlistItems(finalItems);
      } else {
        // Fallback to merged items if reload fails
        setWishlistItems(mergedItems);
      }

      // ALWAYS clear localStorage after sync attempt
      console.log('🧹 Clearing localStorage wishlist...');
      setStorageItem(STORAGE_KEYS.WISHLIST, []);

      // Show appropriate message
      const totalItems = localWishlist.length;
      
      if (failedCount === 0) {
        if (syncedCount > 0) {
          console.log(`✅ Sync complete: ${syncedCount} added, ${skippedCount} already existed`);
          showToast(`Wishlist synced! ${syncedCount} item(s) moved to database`, 'success');
        } else if (skippedCount > 0) {
          console.log(`✅ All items already in database (${skippedCount} skipped)`);
          showToast('Wishlist already synced', 'info');
        }
      } else if (syncedCount > 0) {
        console.log(`⚠️ Partial sync: ${syncedCount}/${totalItems} items synced, ${failedCount} failed`);
        showToast(`${syncedCount}/${totalItems} items synced (${failedCount} failed)`, 'warning');
      } else {
        console.error(`❌ Sync failed: 0/${totalItems} items synced`);
        showToast('Wishlist sync failed - please try again', 'error');
      }
      
    } catch (error) {
      console.error('❌ Critical error during wishlist sync:', error);
      
      // On critical error, still clear localStorage and use API wishlist
      setStorageItem(STORAGE_KEYS.WISHLIST, []);
      setWishlistItems(apiWishlist);
      
      showToast('Wishlist sync error - using database wishlist', 'error');
    } finally {
      setSyncing(false);
    }
  };

  /**
   * Add product to wishlist
   */
  const addToWishlist = async (product) => {
    console.log('❤️ Adding to wishlist:', product);
    
    const productId = product.productId || product.id;

    // Check if already in wishlist
    if (isInWishlist(productId)) {
      showToast('Already in wishlist', 'info');
      return false;
    }

    if (isAuthenticated) {
      // Logged in: add to API
      try {
        const response = await wishlistService.addToWishlist(productId);
        if (response && response.item) {
          // Reload wishlist from API
          await loadWishlist();
          showToast(`Added ${product.name} to wishlist`, 'success');
          return true;
        } else {
          showToast(response?.message || 'Failed to add to wishlist', 'error');
          return false;
        }
      } catch (error) {
        console.error('Error adding to wishlist:', error);
        showToast(error.message || 'Failed to add to wishlist', 'error');
        return false;
      }
    } else {
      // Guest: add to localStorage
      const imageUrl = product.image_url || 
                      (product.images && product.images[0]?.image_url) || 
                      null;
      
      const wishlistItem = {
        id: productId,
        productId: productId,
        name: product.name,
        price: product.sale_price || product.mrp,
        mrp: product.mrp,
        sale_price: product.sale_price,
        image_url: imageUrl,
        slug: product.slug,
        stock_quantity: product.stock_quantity,
        addedAt: new Date().toISOString()
      };
      
      setWishlistItems(prevItems => [...prevItems, wishlistItem]);
      showToast(`Added ${product.name} to wishlist`, 'success');
      return true;
    }
  };

  /**
   * Remove product from wishlist
   */
  const removeFromWishlist = async (productId) => {
    console.log('💔 Removing from wishlist - productId:', productId);
    console.log('💔 Current wishlist items:', wishlistItems.map(i => ({ id: i.id, productId: i.productId, name: i.name })));

    if (isAuthenticated) {
      // Logged in: remove via API
      try {
        console.log('💔 Calling API DELETE /customer/wishlist/' + productId);
        const response = await wishlistService.removeFromWishlist(productId);
        console.log('💔 API response:', response);
        
        if (response && response.message) {
          // Success - remove from local state
          setWishlistItems(prevItems => prevItems.filter(item => item.id !== productId));
          showToast('Removed from wishlist', 'success');
          return true;
        } else {
          // API error - but try optimistic delete anyway
          const errorMsg = response?.error || response?.message || 'Failed to remove from wishlist';
          console.error('💔 API failed, optimistic delete:', errorMsg);
          
          // Remove from UI anyway (product might not exist in DB)
          setWishlistItems(prevItems => prevItems.filter(item => item.id !== productId));
          showToast('Removed (may need refresh)', 'warning');
          return false;
        }
      } catch (error) {
        console.error('💔 Error removing from wishlist:', error);
        
        // On error, still remove from UI (optimistic)
        setWishlistItems(prevItems => prevItems.filter(item => item.id !== productId));
        showToast('Removed (may need refresh)', 'warning');
        return false;
      }
    } else {
      // Guest: remove from localStorage
      setWishlistItems(prevItems => prevItems.filter(item => item.id !== productId));
      showToast('Removed from wishlist', 'success');
      return true;
    }
  };

  /**
   * Clear entire wishlist
   */
  const clearWishlist = async () => {
    if (isAuthenticated) {
      // Logged in: clear via API
      try {
        const response = await wishlistService.clearWishlist();
        if (response.success) {
          setWishlistItems([]);
        }
      } catch (error) {
        console.error('Error clearing wishlist:', error);
      }
    } else {
      // Guest: clear localStorage
      setWishlistItems([]);
    }
  };

  /**
   * Check if product is in wishlist
   */
  const isInWishlist = (productId) => {
    return wishlistItems.some((item) => item.id === productId);
  };

  /**
   * Toggle wishlist (add if not present, remove if present)
   */
  const toggleWishlist = async (product) => {
    const productId = product.productId || product.id;
    if (isInWishlist(productId)) {
      return await removeFromWishlist(productId);
    } else {
      return await addToWishlist(product);
    }
  };

  // Wishlist count
  const wishlistCount = wishlistItems.length;

  const value = useMemo(() => ({
    wishlistItems,
    wishlistCount,
    loading,
    syncing,
    addToWishlist,
    removeFromWishlist,
    clearWishlist,
    isInWishlist,
    toggleWishlist,
  }), [wishlistItems, wishlistCount, loading, syncing]);

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
};
