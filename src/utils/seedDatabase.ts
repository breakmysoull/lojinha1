import { collection, addDoc, Timestamp, getDocs, writeBatch, doc } from "firebase/firestore";
import { db } from "../lib/firebase";
import { Product } from "../types/firestore";

const sampleProducts: Omit<Product, "id">[] = [
  {
    title: "O Senhor dos Anéis: A Sociedade do Anel",
    description: "Primeiro volume da trilogia clássica de J.R.R. Tolkien. Uma aventura épica pela Terra Média.",
    price: 49.90,
    category: "book",
    images: ["/livro1.jpg"],
    stock: 5,
    createdAt: Timestamp.now(),
    condition: "new",
    publisher: "HarperCollins",
    year: 2022
  },
  {
    title: "1984 - George Orwell",
    description: "Clássico distópico sobre vigilância e totalitarismo.",
    price: 29.90,
    category: "book",
    images: ["/livro2.jpg"],
    stock: 10,
    createdAt: Timestamp.now(),
    condition: "used",
    publisher: "Companhia das Letras",
    year: 2010
  },
  {
    title: "Photocard Felix - Stray Kids",
    description: "Photocard oficial do álbum 5-STAR.",
    price: 85.00,
    category: "card",
    images: ["/felix1.jpg"],
    stock: 1,
    createdAt: Timestamp.now(),
    isOfficial: true,
    group: "Stray Kids",
    availableOptions: {
      sleeve: true,
      toploader: true
    }
  },
  {
    title: "Photocard Wonyoung - IVE",
    description: "Photocard fanmade de alta qualidade.",
    price: 15.00,
    category: "card",
    images: ["/card1.jpg"],
    stock: 20,
    createdAt: Timestamp.now(),
    isOfficial: false,
    group: "IVE",
    availableOptions: {
      sleeve: true,
      toploader: false
    }
  },
  {
    title: "Harry Potter e a Pedra Filosofal",
    description: "Edição comemorativa de 20 anos.",
    price: 59.90,
    category: "book",
    images: ["/livro1.jpg"], // Using placeholder if image not available
    stock: 3,
    createdAt: Timestamp.now(),
    condition: "new",
    publisher: "Rocco",
    year: 2020
  },
  {
    title: "Photocard Jihyo - Twice",
    description: "Card raro da era Feel Special.",
    price: 120.00,
    category: "card",
    images: ["/card2.jpg"],
    stock: 1,
    createdAt: Timestamp.now(),
    isOfficial: true,
    group: "Twice",
    availableOptions: {
      sleeve: true,
      toploader: true
    }
  }
];

export const seedDatabase = async () => {
  try {
    const productsRef = collection(db, "products");
    
    // Check if empty first to avoid duplicates (optional, but good practice)
    const snapshot = await getDocs(productsRef);
    if (!snapshot.empty) {
      console.log("Database already has data. Skipping seed.");
      return { success: true, message: "Database already populated" };
    }

    const batch = writeBatch(db);
    
    sampleProducts.forEach((product) => {
      const docRef = doc(productsRef);
      batch.set(docRef, product);
    });

    await batch.commit();
    console.log("Database seeded successfully!");
    return { success: true, message: `Added ${sampleProducts.length} products` };
  } catch (error) {
    console.error("Error seeding database:", error);
    return { success: false, message: error instanceof Error ? error.message : "Unknown error" };
  }
};
