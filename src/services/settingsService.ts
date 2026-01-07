import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { StoreSettings } from "@/types/firestore";

const SETTINGS_DOC_ID = "general";

export const getStoreSettings = async (): Promise<StoreSettings> => {
  try {
    const docRef = doc(db, "settings", SETTINGS_DOC_ID);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      return docSnap.data() as StoreSettings;
    } else {
      // Default settings
      const defaultSettings: StoreSettings = {
        storeName: "Lojinha",
        description: "Sua loja de K-Pop favorita",
        currency: "BRL",
        shippingBasePrice: 20,
        freeShippingThreshold: 300
      };
      await setDoc(docRef, { ...defaultSettings, updatedAt: serverTimestamp() });
      return defaultSettings;
    }
  } catch (error) {
    console.error("Error fetching settings:", error);
    throw error;
  }
};

export const updateStoreSettings = async (settings: Partial<StoreSettings>) => {
  try {
    const docRef = doc(db, "settings", SETTINGS_DOC_ID);
    await setDoc(docRef, { ...settings, updatedAt: serverTimestamp() }, { merge: true });
    return true;
  } catch (error) {
    console.error("Error updating settings:", error);
    throw error;
  }
};
