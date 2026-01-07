import { collection, addDoc, serverTimestamp, getDocs, query, where, doc, updateDoc, orderBy, onSnapshot } from "firebase/firestore";
import { db } from "../lib/firebase";
import { Order, OrderItem, ShippingInfo, OrderStatus } from "../types/firestore";
import { CartItem } from "../types/cart";

interface CreateOrderData {
  userId?: string | null;
  cartItems: CartItem[];
  customer: {
    name: string;
    email: string;
    address: string;
    city: string;
    zip: string;
  };
  paymentMethod: string;
  shippingMethod: string; // "pac" | "sedex"
  shippingCost: number;
  total: number;
}

export const createOrder = async (data: CreateOrderData) => {
  try {
    // 1. Map CartItems to OrderItems
    const orderItems: OrderItem[] = data.cartItems.map((item) => ({
      productId: String(item.id),
      title: item.name,
      price: item.price,
      quantity: item.quantity,
      image: item.image,
      options: item.options ? {
        sleeve: item.options.sleeve,
        toploader: item.options.toploader
      } : undefined
    }));

    // 2. Determine Order Status
    // Rule: Order always starts as "paid"
    const status: Order["status"] = "paid";

    // 3. Construct Shipping Info
    const shippingInfo: ShippingInfo = {
      method: data.shippingMethod as any,
      cost: data.shippingCost,
      address: {
        street: data.address,
        number: "N/A", // Form doesn't have number separate yet, keeping simple
        neighborhood: "N/A",
        city: data.city,
        state: "N/A",
        zipCode: data.zip
      }
    };

    // 4. Create Order Object
    // We use 'any' cast for serverTimestamp because it returns a FieldValue, 
    // but the type expects Timestamp. Firestore handles this correctly.
    const orderData: Omit<Order, "id"> = {
      userId: data.userId || null,
      customerName: data.customer.name,
      items: orderItems,
      total: data.total,
      shipping: shippingInfo,
      payment: {
        method: data.paymentMethod,
        status: "paid"
      },
      status: status,
      createdAt: serverTimestamp() as any,
    };

    // 5. Save to Firestore
    const docRef = await addDoc(collection(db, "orders"), orderData);
    
    console.log("Order created with ID: ", docRef.id);
    return docRef.id;

  } catch (error) {
    console.error("Error creating order: ", error);
    throw error;
  }
};

export const getAllOrders = async (): Promise<Order[]> => {
  try {
    const q = query(collection(db, "orders"), orderBy("createdAt", "desc"));
    const querySnapshot = await getDocs(q);
    const orders: Order[] = [];

    querySnapshot.forEach((doc) => {
      orders.push({
        id: doc.id,
        ...doc.data()
      } as Order);
    });

    return orders;
  } catch (error) {
    console.error("Error fetching all orders:", error);
    throw error;
  }
};

export const getUserOrders = async (userId: string): Promise<Order[]> => {
  try {
    const q = query(
      collection(db, "orders"),
      where("userId", "==", userId)
    );

    const querySnapshot = await getDocs(q);
    const orders: Order[] = [];

    querySnapshot.forEach((doc) => {
      orders.push({
        id: doc.id,
        ...doc.data()
      } as Order);
    });

    // Sort in memory as described in original file to avoid index issues immediately
    return orders.sort((a, b) => {
      const timeA = a.createdAt?.toMillis?.() || 0;
      const timeB = b.createdAt?.toMillis?.() || 0;
      return timeB - timeA;
    });
  } catch (error) {
    console.error("Error fetching user orders:", error);
    throw error;
  }
};

export const subscribeToAllOrders = (callback: (orders: Order[]) => void) => {
  const q = query(collection(db, "orders"), orderBy("createdAt", "desc"));
  
  return onSnapshot(q, (querySnapshot) => {
    const orders: Order[] = [];
    querySnapshot.forEach((doc) => {
      orders.push({
        id: doc.id,
        ...doc.data()
      } as Order);
    });
    callback(orders);
  }, (error) => {
    console.error("Error subscribing to all orders:", error);
  });
};

export const subscribeToUserOrders = (userId: string, callback: (orders: Order[]) => void) => {
  const q = query(
    collection(db, "orders"),
    where("userId", "==", userId)
  );

  return onSnapshot(q, (querySnapshot) => {
    const orders: Order[] = [];
    querySnapshot.forEach((doc) => {
      orders.push({
        id: doc.id,
        ...doc.data()
      } as Order);
    });
    
    // Sort in memory
    const sortedOrders = orders.sort((a, b) => {
      const timeA = a.createdAt?.toMillis?.() || 0;
      const timeB = b.createdAt?.toMillis?.() || 0;
      return timeB - timeA;
    });
    
    callback(sortedOrders);
  }, (error) => {
    console.error("Error subscribing to user orders:", error);
  });
};

export const updateOrderStatus = async (orderId: string, status: OrderStatus) => {
  try {
    const orderRef = doc(db, "orders", orderId);
    await updateDoc(orderRef, {
      status: status,
      updatedAt: serverTimestamp()
    });
    return true;
  } catch (error) {
    console.error("Error updating order status:", error);
    throw error;
  }
};

