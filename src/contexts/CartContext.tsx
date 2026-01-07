import { createContext, useContext, useEffect, useReducer, ReactNode } from "react";
import { toast } from "@/hooks/use-toast";

export interface CartOptions {
  sleeve?: string;
  toploader?: string;
}

export interface CartItem {
  cartId: string; // Unique identifier (id + options)
  id: string | number;
  name: string;
  price: number;
  originalPrice?: number;
  quantity: number;
  image: string;
  badge: string;
  category: "book" | "card";
  options?: CartOptions;
}

interface CartState {
  items: CartItem[];
}

type CartAction =
  | { type: "ADD_ITEM"; payload: { item: Omit<CartItem, "cartId" | "quantity">; quantity: number; options?: CartOptions } }
  | { type: "REMOVE_ITEM"; payload: { cartId: string } }
  | { type: "INCREASE_QUANTITY"; payload: { cartId: string } }
  | { type: "DECREASE_QUANTITY"; payload: { cartId: string } }
  | { type: "CLEAR_CART" }
  | { type: "LOAD_CART"; payload: CartItem[] };

interface CartContextType {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "cartId" | "quantity" | "options">, quantity: number, options?: CartOptions) => void;
  removeItem: (cartId: string) => void;
  increaseQuantity: (cartId: string) => void;
  decreaseQuantity: (cartId: string) => void;
  clearCart: () => void;
  cartCount: number;
  total: number;
  updateQuantity: (cartId: string, delta: number) => void; // Kept for compatibility if needed
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const generateCartId = (id: string | number, options?: CartOptions) => {
  return `${id}-${JSON.stringify(options || {})}`;
};

const cartReducer = (state: CartState, action: CartAction): CartState => {
  // console.log("Reducer Action:", action.type, action);
  switch (action.type) {
    case "ADD_ITEM": {
      const { item, quantity, options } = action.payload;
      const cartId = generateCartId(item.id, options);
      console.log(`[CartReducer] Adding item: ${item.name} (ID: ${item.id}, CartID: ${cartId})`);
      
      const existingItemIndex = state.items.findIndex((i) => i.cartId === cartId);

      let newItems;
      if (existingItemIndex > -1) {
        console.log(`[CartReducer] Item exists at index ${existingItemIndex}. Updating quantity.`);
        newItems = [...state.items];
        newItems[existingItemIndex] = {
          ...newItems[existingItemIndex],
          quantity: newItems[existingItemIndex].quantity + quantity,
        };
      } else {
        console.log(`[CartReducer] New item. Adding to list.`);
        newItems = [
          ...state.items,
          {
            ...item,
            cartId,
            quantity,
            options,
          },
        ];
      }
      console.log(`[CartReducer] New State Items Count: ${newItems.length}`);
      return { ...state, items: newItems };
    }

    case "REMOVE_ITEM":
      return {
        ...state,
        items: state.items.filter((item) => item.cartId !== action.payload.cartId),
      };

    case "INCREASE_QUANTITY":
      return {
        ...state,
        items: state.items.map((item) =>
          item.cartId === action.payload.cartId
            ? { ...item, quantity: item.quantity + 1 }
            : item
        ),
      };

    case "DECREASE_QUANTITY":
      return {
        ...state,
        items: state.items.map((item) =>
          item.cartId === action.payload.cartId
            ? { ...item, quantity: Math.max(1, item.quantity - 1) }
            : item
        ),
      };

    case "CLEAR_CART":
      return { ...state, items: [] };

    case "LOAD_CART":
      return { ...state, items: action.payload };

    default:
      return state;
  }
};

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(cartReducer, { items: [] });

  // Load from local storage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem("cart");
    if (savedCart) {
      try {
        const parsed = JSON.parse(savedCart);
        if (Array.isArray(parsed)) {
            dispatch({ type: "LOAD_CART", payload: parsed });
        }
      } catch (e) {
        console.error("Failed to parse cart", e);
      }
    }
  }, []);

  // Save to local storage on change
  useEffect(() => {
    if (state.items.length > 0 || localStorage.getItem("cart")) { // Avoid clearing on initial empty state if logic slightly off, but here logic is fine
         localStorage.setItem("cart", JSON.stringify(state.items));
    }
  }, [state.items]);

  const addItem = (item: Omit<CartItem, "cartId" | "quantity" | "options">, quantity = 1, options?: CartOptions) => {
    dispatch({ type: "ADD_ITEM", payload: { item, quantity, options } });
    toast({
      title: "Adicionado ao carrinho",
      description: `${quantity}x ${item.name} adicionado.`,
    });
  };

  const removeItem = (cartId: string) => {
    dispatch({ type: "REMOVE_ITEM", payload: { cartId } });
  };

  const increaseQuantity = (cartId: string) => {
    dispatch({ type: "INCREASE_QUANTITY", payload: { cartId } });
  };

  const decreaseQuantity = (cartId: string) => {
    dispatch({ type: "DECREASE_QUANTITY", payload: { cartId } });
  };

  const updateQuantity = (cartId: string, delta: number) => {
    if (delta > 0) {
      increaseQuantity(cartId);
    } else {
      decreaseQuantity(cartId);
    }
  };

  const clearCart = () => {
    dispatch({ type: "CLEAR_CART" });
  };

  const cartCount = state.items.reduce((acc, item) => acc + item.quantity, 0);
  const total = state.items.reduce((acc, item) => acc + item.price * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items: state.items,
        addItem,
        removeItem,
        increaseQuantity,
        decreaseQuantity,
        updateQuantity,
        clearCart,
        cartCount,
        total,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
};
