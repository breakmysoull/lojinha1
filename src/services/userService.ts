import { collection, getDocs, query, orderBy, doc, updateDoc } from "firebase/firestore";
import { db } from "../lib/firebase";
import { User } from "../types/firestore";

export const getAllUsers = async (): Promise<User[]> => {
  try {
    const q = query(collection(db, "users"), orderBy("createdAt", "desc"));
    const querySnapshot = await getDocs(q);
    const users: User[] = [];

    querySnapshot.forEach((doc) => {
      users.push({
        id: doc.id,
        ...doc.data()
      } as User);
    });

    return users;
  } catch (error) {
    console.error("Error fetching all users:", error);
    throw error;
  }
};

export const updateUserRole = async (userId: string, role: "admin" | "seller" | "customer") => {
  try {
    const userRef = doc(db, "users", userId);
    await updateDoc(userRef, { role });
    return true;
  } catch (error) {
    console.error("Error updating user role:", error);
    throw error;
  }
};
