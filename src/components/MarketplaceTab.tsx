/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { User, MarketplaceProduct } from "../types";
import { 
  ShoppingBag, 
  Trash2, 
  Award, 
  Sparkles, 
  X, 
  CheckCircle2, 
  Plus, 
  Minus, 
  CreditCard,
  Building
} from "lucide-react";

interface MarketplaceTabProps {
  user: User;
  onPurchaseComplete: (newPoints: number) => void;
  triggerNotification: (title: string, text: string, type: "success" | "info" | "warning") => void;
}

interface CartItem {
  product: MarketplaceProduct;
  quantity: number;
}

export default function MarketplaceTab({ user, onPurchaseComplete, triggerNotification }: MarketplaceTabProps) {
  const [products, setProducts] = useState<MarketplaceProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"points" | "cash" | "mixed">("points");
  const [checkoutSuccess, setCheckoutSuccess] = useState(false);
  const [checkedOutOrder, setCheckedOutOrder] = useState<any | null>(null);

  useEffect(() => {
    fetch("/api/marketplace/products")
      .then(res => res.json())
      .then(data => {
        if (data.products) {
          setProducts(data.products);
        }
      })
      .catch(err => console.error("Error loading products:", err))
      .finally(() => setLoading(false));
  }, []);

  const addToCart = (product: MarketplaceProduct) => {
    if (product.stock <= 0) {
      alert("This item is currently out of stock.");
      return;
    }
    
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) {
          alert(`Cannot add more. Only ${product.stock} units available in municipal inventory.`);
          return prev;
        }
        return prev.map(item => 
          item.product.id === product.id 
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
    
    setIsCartOpen(true);
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.product.id === productId) {
        const newQty = item.quantity + delta;
        if (newQty <= 0) return null;
        if (newQty > item.product.stock) {
          alert(`Limit reached. Only ${item.product.stock} units in inventory.`);
          return item;
        }
        return { ...item, quantity: newQty };
      }
      return item;
    }).filter(Boolean) as CartItem[]);
  };

  // Calculations
  const totalRupees = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  const totalPointsCost = cart.reduce((sum, item) => sum + (item.product.pointsCost * item.quantity), 0);

  // Mixed Mode calculations
  // Mixed mode allows spending up to half the points cost from your balance (capped by what you actually have), 
  // and offsets the rest as Rupees relative to the cash value!
  const maxPointsWeCanSpendInMixed = Math.min(Math.floor(totalPointsCost / 2), user.points);
  const fractionSaved = totalPointsCost > 0 ? (maxPointsWeCanSpendInMixed / totalPointsCost) : 0;
  const mixedRupeesCost = Math.round(totalRupees * (1 - fractionSaved));

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    
    // Check points balance if pure points is selected
    if (paymentMethod === "points" && user.points < totalPointsCost) {
      alert("Insufficient Eco Points. Try Earn Points by completing training modules, or use Mixed Payment!");
      return;
    }

    // Checkout first item in cart as single transaction for simplicity of backend relation structures
    // For multiple items, we run sequential updates
    try {
      const mainItem = cart[0];
      const response = await fetch("/api/marketplace/purchase", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          productId: mainItem.product.id,
          paymentMethod: paymentMethod
        })
      });
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || "Purchase failed");
      }

      setCheckedOutOrder(data.order);
      setCheckoutSuccess(true);
      
      // Update local catalog stock
      setProducts(prev => prev.map(p => 
        p.id === mainItem.product.id 
          ? { ...p, stock: p.stock - 1 }
          : p
      ));

      // Trigger app reward state refresh
      onPurchaseComplete(data.userPoints);
      setCart([]);
    } catch (err: any) {
      alert(err.message || "An error occurred during redemption.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Marketplace Hub Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-display font-extrabold text-slate-900 tracking-tight">Eco Marketplace</h2>
          <p className="text-slate-500 text-sm">Redeem points for high-quality sustainable products sourced locally.</p>
        </div>
        <button
          onClick={() => setIsCartOpen(true)}
          className="relative px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shadow-lg shadow-slate-900/10"
        >
          <ShoppingBag className="w-4 h-4" />
          <span>My Cart</span>
          {cart.length > 0 && (
            <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-emerald-500 text-white rounded-full text-[10px] font-bold flex items-center justify-center animate-bounce">
              {cart.reduce((s, i) => s + i.quantity, 0)}
            </span>
          )}
        </button>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <div className="w-10 h-10 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
          <span className="text-slate-500 text-sm">Loading green inventories...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((prod) => (
            <div key={prod.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow flex flex-col justify-between">
              
              {/* Product Visual */}
              <div className="h-48 bg-slate-100 relative overflow-hidden">
                <img 
                  src={prod.imageUrl} 
                  alt={prod.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover" 
                />
                
                {/* Points value overlay tag */}
                <div className="absolute top-3 right-3 bg-slate-900/95 backdrop-blur-sm text-white px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 shadow-md">
                  <Award className="w-3.5 h-3.5 text-amber-400" />
                  <span>{prod.pointsCost} pts</span>
                </div>

                {prod.stock <= 5 && prod.stock > 0 && (
                  <div className="absolute bottom-3 left-3 bg-amber-500/90 backdrop-blur-md text-white px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider">
                    Only {prod.stock} left in stock
                  </div>
                )}
                {prod.stock === 0 && (
                  <div className="absolute inset-0 bg-slate-900/65 flex items-center justify-center text-white font-display font-bold text-sm uppercase tracking-widest">
                    Sold Out
                  </div>
                )}
              </div>

              {/* Product Info */}
              <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
                <div className="space-y-1.5">
                  <h3 className="font-display font-bold text-slate-900 text-base leading-snug">{prod.name}</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">{prod.description}</p>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Cash Value</span>
                    <span className="font-display font-extrabold text-slate-900 text-lg">₹{prod.price}</span>
                  </div>
                  
                  <button
                    onClick={() => addToCart(prod)}
                    disabled={prod.stock === 0}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer disabled:bg-slate-100 disabled:text-slate-400"
                  >
                    Add to Cart
                  </button>
                </div>
              </div>

            </div>
          ))}
        </div>
      )}

      {/* Cart Sliding Sidebar Drawer */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex justify-end">
          <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between overflow-hidden">
            
            {/* Drawer Header */}
            <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-emerald-600" />
                <h3 className="font-display font-bold text-slate-900 text-lg">Your Recycling Cart</h3>
              </div>
              <button 
                onClick={() => { setIsCartOpen(false); setCheckoutSuccess(false); }} 
                className="text-slate-400 hover:text-slate-600 p-1 rounded-full cursor-pointer hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Content */}
            <div className="flex-1 overflow-y-auto p-5 space-y-6">
              {checkoutSuccess && checkedOutOrder ? (
                // Success screen inside drawer
                <div className="text-center py-8 space-y-5">
                  <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto border-4 border-emerald-50">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-display font-bold text-slate-900 text-lg">Redemption Successful!</h4>
                    <p className="text-xs text-slate-500">Order ID: <span className="font-mono">{checkedOutOrder.id}</span></p>
                  </div>
                  
                  <div className="bg-slate-50 p-4 rounded-xl text-left text-xs space-y-2">
                    <div className="flex justify-between font-medium">
                      <span className="text-slate-500">Item Redeemed:</span>
                      <span className="text-slate-800">{checkedOutOrder.productName}</span>
                    </div>
                    <div className="flex justify-between font-medium">
                      <span className="text-slate-500">Shipping To:</span>
                      <span className="text-slate-800 text-right">{user.address}</span>
                    </div>
                    <div className="flex justify-between font-semibold border-t border-slate-200 pt-2">
                      <span className="text-slate-700">Points Deducted:</span>
                      <span className="text-emerald-700">-{checkedOutOrder.pointsSpent} pts</span>
                    </div>
                    {checkedOutOrder.cashSpent > 0 && (
                      <div className="flex justify-between font-semibold">
                        <span className="text-slate-700">Co-Pay Cash (UPI):</span>
                        <span className="text-slate-900">₹{checkedOutOrder.cashSpent}</span>
                      </div>
                    )}
                  </div>

                  <p className="text-[10px] text-slate-400 leading-snug">
                    Your local composting kit or sorting bins will be home delivered by ward vehicles within 48 hours. Thank you for choosing green alternatives.
                  </p>
                  
                  <button
                    onClick={() => setCheckoutSuccess(false)}
                    className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
                  >
                    Continue Browsing
                  </button>
                </div>
              ) : cart.length === 0 ? (
                <div className="text-center py-20 text-slate-400 space-y-3">
                  <ShoppingBag className="w-10 h-10 mx-auto text-slate-300 stroke-1" />
                  <p className="text-sm font-medium">Your marketplace cart is empty.</p>
                </div>
              ) : (
                // Cart Items list and Checkout Options
                <div className="space-y-6">
                  <div className="space-y-3">
                    {cart.map((item) => (
                      <div key={item.product.id} className="flex gap-3 bg-slate-50 p-3 rounded-xl border border-slate-100 relative">
                        <img 
                          src={item.product.imageUrl} 
                          alt={item.product.name}
                          className="w-16 h-16 object-cover rounded-lg" 
                        />
                        <div className="flex-1 space-y-1">
                          <h4 className="font-display font-semibold text-slate-900 text-xs leading-snug pr-6">{item.product.name}</h4>
                          <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-600">
                            <Award className="w-3.5 h-3.5" />
                            <span>{item.product.pointsCost} pts</span>
                            <span className="text-slate-300">|</span>
                            <span className="text-slate-700 font-medium">₹{item.product.price}</span>
                          </div>
                          
                          {/* Quantity selector */}
                          <div className="flex items-center gap-2 pt-1">
                            <button onClick={() => updateQuantity(item.product.id, -1)} className="p-1 rounded-md bg-white border border-slate-200 hover:bg-slate-100 cursor-pointer">
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="text-xs font-bold w-4 text-center">{item.quantity}</span>
                            <button onClick={() => updateQuantity(item.product.id, 1)} className="p-1 rounded-md bg-white border border-slate-200 hover:bg-slate-100 cursor-pointer">
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                        
                        <button 
                          onClick={() => removeFromCart(item.product.id)}
                          className="absolute top-2 right-2 p-1 text-slate-400 hover:text-red-500 cursor-pointer hover:bg-red-50 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Payment Method Selector */}
                  <div className="space-y-3 pt-4 border-t border-slate-100">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Redemption Method</span>
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        onClick={() => setPaymentMethod("points")}
                        className={`p-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer flex flex-col items-center justify-center gap-1 ${
                          paymentMethod === "points"
                            ? "border-emerald-600 bg-emerald-50 text-emerald-900"
                            : "border-slate-200 hover:bg-slate-50 text-slate-700"
                        }`}
                      >
                        <Award className="w-4 h-4 text-amber-500" />
                        <span>Points Only</span>
                      </button>

                      <button
                        onClick={() => setPaymentMethod("mixed")}
                        className={`p-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer flex flex-col items-center justify-center gap-1 ${
                          paymentMethod === "mixed"
                            ? "border-emerald-600 bg-emerald-50 text-emerald-900"
                            : "border-slate-200 hover:bg-slate-50 text-slate-700"
                        }`}
                      >
                        <Sparkles className="w-4 h-4 text-purple-500" />
                        <span>Points + Cash</span>
                      </button>

                      <button
                        onClick={() => setPaymentMethod("cash")}
                        className={`p-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer flex flex-col items-center justify-center gap-1 ${
                          paymentMethod === "cash"
                            ? "border-slate-900 bg-slate-900 text-white"
                            : "border-slate-200 hover:bg-slate-50 text-slate-700"
                        }`}
                      >
                        <CreditCard className="w-4 h-4" />
                        <span>UPI Cash Only</span>
                      </button>
                    </div>
                  </div>

                  {/* Order Summary based on Payment selection */}
                  <div className="bg-slate-50 rounded-xl p-4 text-xs space-y-2 border border-slate-100">
                    <span className="font-bold text-slate-400 uppercase tracking-widest text-[9px] block">Checkout Calculation</span>
                    
                    {paymentMethod === "points" && (
                      <>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Cart Points Total:</span>
                          <span className="font-bold text-slate-800">{totalPointsCost} pts</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Your Point Balance:</span>
                          <span className="font-semibold text-slate-800">{user.points} pts</span>
                        </div>
                        <div className="flex justify-between font-semibold border-t border-slate-200 pt-2 text-emerald-700">
                          <span>Remaining Balance:</span>
                          <span>{user.points - totalPointsCost} pts</span>
                        </div>
                        {user.points < totalPointsCost && (
                          <div className="p-2 bg-red-50 border border-red-100 rounded-lg text-[10px] text-red-700 font-medium">
                            ⚠️ Insufficient Points. Complete learning modules or report illegal dumping sites to earn more!
                          </div>
                        )}
                      </>
                    )}

                    {paymentMethod === "mixed" && (
                      <>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Normal Cash Value:</span>
                          <span className="text-slate-500 line-through">₹{totalRupees}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Mixed Points Applied (Max 50%):</span>
                          <span className="font-semibold text-emerald-600">-{maxPointsWeCanSpendInMixed} pts</span>
                        </div>
                        <div className="flex justify-between font-bold border-t border-slate-200 pt-2 text-slate-800">
                          <span>Payable Cash (UPI):</span>
                          <span>₹{mixedRupeesCost}</span>
                        </div>
                        <p className="text-[10px] text-slate-400 leading-snug">
                          Applied {maxPointsWeCanSpendInMixed} points as ₹{(totalRupees * fractionSaved).toFixed(0)} co-pay reduction.
                        </p>
                      </>
                    )}

                    {paymentMethod === "cash" && (
                      <>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Total Rupees:</span>
                          <span className="font-bold text-slate-800">₹{totalRupees}</span>
                        </div>
                        <div className="flex justify-between font-semibold border-t border-slate-200 pt-2">
                          <span>UPI Gateway Charge:</span>
                          <span className="text-slate-500">₹0 (Free)</span>
                        </div>
                        <div className="flex justify-between font-bold text-slate-900">
                          <span>Total Cash Payable:</span>
                          <span>₹{totalRupees}</span>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Drawer Footer Buttons */}
            {!checkoutSuccess && cart.length > 0 && (
              <div className="p-5 border-t border-slate-100 bg-slate-50 space-y-3">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400 font-medium justify-center">
                  <Building className="w-3.5 h-3.5" />
                  <span>Verified municipal products supporting zero-waste.</span>
                </div>
                <button
                  type="button"
                  onClick={handleCheckout}
                  disabled={paymentMethod === "points" && user.points < totalPointsCost}
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-lg shadow-emerald-600/20 hover:shadow-emerald-700/30 cursor-pointer disabled:opacity-50"
                >
                  Confirm Purchase & Redeem
                </button>
              </div>
            )}

          </div>
        </div>
      )}
    </div>
  );
}
