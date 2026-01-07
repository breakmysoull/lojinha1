
export interface GoogleBookData {
  title: string;
  authors: string;
  publisher: string;
  publishedYear: string;
  isbn: string;
  description: string;
  cover: string;
}

export const fetchBookByISBN = async (isbn: string): Promise<GoogleBookData | null> => {
  try {
    const apiKey = import.meta.env.NEXT_PUBLIC_GOOGLE_BOOKS_API_KEY;
    
    if (!apiKey) {
      console.error("Google Books API Key not configured.");
      return null;
    }

    // Remove non-numeric characters from ISBN just in case
    const cleanIsbn = isbn.replace(/\D/g, "");
    
    if (!cleanIsbn) {
      return null;
    }

    const response = await fetch(
      `https://www.googleapis.com/books/v1/volumes?q=isbn:${cleanIsbn}&key=${apiKey}`
    );

    if (!response.ok) {
      if (response.status === 429) {
        throw new Error("Limite de requisições excedido. Tente novamente mais tarde.");
      }
      throw new Error(`Erro na API Google Books: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();

    if (data.totalItems > 0 && data.items && data.items.length > 0) {
      const volumeInfo = data.items[0].volumeInfo;
      
      // Normalize authors to string
      const authors = Array.isArray(volumeInfo.authors) 
        ? volumeInfo.authors.join(", ") 
        : (volumeInfo.authors || "");

      // Extract year from publishedDate (YYYY-MM-DD or YYYY)
      const publishedDate = volumeInfo.publishedDate || "";
      const publishedYear = publishedDate.substring(0, 4);

      // Get best available image
      const cover = volumeInfo.imageLinks?.thumbnail || 
                   volumeInfo.imageLinks?.smallThumbnail || 
                   "";

      return {
        title: volumeInfo.title || "",
        authors: authors,
        publisher: volumeInfo.publisher || "",
        publishedYear: publishedYear,
        isbn: cleanIsbn,
        description: volumeInfo.description || "",
        cover: cover,
      };
    }

    return null; // Not found
  } catch (error) {
    console.error("Error fetching book from Google Books:", error);
    throw error; // Propagate error to caller
  }
};
