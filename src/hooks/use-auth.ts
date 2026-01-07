import { useState, useEffect } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

interface AuthUser {
  uid: string;
  name: string;
  email: string;
  avatar: string;
  role?: "admin" | "seller" | "customer";
}

export const useAuth = () => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const name = firebaseUser.displayName || "Usuário";
        
        let role: AuthUser["role"] = "customer";
        try {
          const userDoc = await getDoc(doc(db, "users", firebaseUser.uid));
          if (userDoc.exists()) {
            const data = userDoc.data();
            role = data.role as AuthUser["role"];
          }
        } catch (error) {
          console.error("Error fetching user role:", error);
        }

        setUser({
          uid: firebaseUser.uid,
          name: name,
          email: firebaseUser.email || "",
          avatar: name.charAt(0).toUpperCase(),
          role
        });
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Erro ao fazer logout:", error);
    }
  };

  return {
    isAuthenticated: !!user,
    user,
    loading,
    logout
  };
};
