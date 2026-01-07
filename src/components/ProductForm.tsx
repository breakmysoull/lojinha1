import { useState, useEffect } from "react";
import { Product, BookProduct, CardProduct, ProductCategory } from "@/types/firestore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { storage } from "@/lib/firebase";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { Loader2, Upload, X, Search, ScanLine } from "lucide-react";
import { fetchBookByISBN } from "@/services/googleBooks";
import { getProductByISBN, updateProduct } from "@/services/productService";
import { useToast } from "@/hooks/use-toast";
import QrCodeScanner from "./QrCodeScanner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface ProductFormProps {
  initialData?: Product | null;
  onSave: (product: Omit<Product, "id" | "createdAt" | "updatedAt">) => Promise<void>;
  onCancel: () => void;
}

const ProductForm = ({ initialData, onSave, onCancel }: ProductFormProps) => {
  const [loading, setLoading] = useState(false);
  const [category, setCategory] = useState<ProductCategory>(initialData?.category || "book");
  const { toast } = useToast();
  
  // Common fields
  const [title, setTitle] = useState(initialData?.title || "");
  const [description, setDescription] = useState(initialData?.description || "");
  const [price, setPrice] = useState(initialData?.price?.toString() || "");
  const [stock, setStock] = useState(initialData?.stock?.toString() || "");
  const [images, setImages] = useState(initialData?.images?.join("\n") || "");
  
  // Image upload state
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  // Book fields
  const [condition, setCondition] = useState((initialData as BookProduct)?.condition || "New");
  const [publisher, setPublisher] = useState((initialData as BookProduct)?.publisher || "");
  const [year, setYear] = useState((initialData as BookProduct)?.year?.toString() || new Date().getFullYear().toString());
  const [isbn, setIsbn] = useState((initialData as BookProduct)?.isbn || "");
  const [isSearchingIsbn, setIsSearchingIsbn] = useState(false);
  
  // Duplicate ISBN handling
  const [duplicateProduct, setDuplicateProduct] = useState<Product | null>(null);
  const [showDuplicateDialog, setShowDuplicateDialog] = useState(false);

  // Card fields
  const [group, setGroup] = useState((initialData as CardProduct)?.group || "");
  const [isOfficial, setIsOfficial] = useState((initialData as CardProduct)?.isOfficial ?? true);
  const [sleeve, setSleeve] = useState((initialData as CardProduct)?.availableOptions?.sleeve ?? false);
  const [toploader, setToploader] = useState((initialData as CardProduct)?.availableOptions?.toploader ?? false);

  useEffect(() => {
    if (initialData) {
      setCategory(initialData.category);
      setTitle(initialData.title);
      setDescription(initialData.description);
      setPrice(initialData.price.toString());
      setStock(initialData.stock.toString());
      setImages(initialData.images.join("\n"));
      
      if (initialData.category === "book") {
        const book = initialData as BookProduct;
        setCondition(book.condition);
        setAuthor(book.author);
        setPublisher(book.publisher);
        setYear(book.year.toString());
        setIsbn(book.isbn || "");
      } else {
        const card = initialData as CardProduct;
        setGroup(card.group);
        setIsOfficial(card.isOfficial);
        setSleeve(card.availableOptions?.sleeve || false);
        setToploader(card.availableOptions?.toploader || false);
      }
    }
  }, [initialData]);

  const handleSearchISBN = async (searchIsbn?: string) => {
    const isbnToSearch = searchIsbn || isbn;
    if (!isbnToSearch) return;

    // Validate ISBN length (10 or 13 digits)
    const cleanIsbn = isbnToSearch.replace(/\D/g, "");
    if (cleanIsbn.length !== 10 && cleanIsbn.length !== 13) {
      toast({
        title: "ISBN Inválido",
        description: "O ISBN deve ter 10 ou 13 dígitos numéricos.",
        variant: "destructive",
      });
      return;
    }
    
    setIsSearchingIsbn(true);
    // If it was passed directly (from scanner), update state
    if (searchIsbn) setIsbn(searchIsbn);

    try {
      const bookData = await fetchBookByISBN(cleanIsbn);
      
      if (bookData) {
        setTitle(bookData.title);
        setAuthor(bookData.authors);
        if (bookData.description) setDescription(bookData.description);
        if (bookData.publisher) setPublisher(bookData.publisher);
        if (bookData.publishedYear) setYear(bookData.publishedYear);
        
        if (bookData.cover) {
           const newImage = bookData.cover;
           const currentImages = images ? images.split("\n") : [];
           if (!currentImages.includes(newImage)) {
             setImages([newImage, ...currentImages].join("\n"));
           }
        }

        toast({
          title: "Livro encontrado!",
          description: "Os dados foram preenchidos automaticamente.",
        });
      } else {
        toast({
          title: "Livro não encontrado",
          description: "Verifique o ISBN e tente novamente.",
          variant: "destructive",
        });
      }
    } catch (error: any) {
      const errorMessage = error.message || "Ocorreu um erro ao buscar o livro.";
      toast({
        title: "Erro na busca",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsSearchingIsbn(false);
    }
  };

  const handleScanSuccess = (decodedText: string) => {
    // Basic validation to check if it looks like an ISBN/EAN (numbers only)
    const cleanCode = decodedText.replace(/\D/g, "");
    if (cleanCode.length >= 10) {
      handleSearchISBN(cleanCode);
      toast({
        title: "Código lido com sucesso!",
        description: `ISBN: ${cleanCode}`,
      });
    } else {
      toast({
        title: "Código inválido",
        description: "O código lido não parece ser um ISBN válido.",
        variant: "destructive",
      });
    }
  };


  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  const removeImage = () => {
    setImageFile(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Check for duplicate ISBN if it's a new book
      if (category === "book" && isbn && !initialData) {
        const existingProduct = await getProductByISBN(isbn);
        if (existingProduct) {
          setDuplicateProduct(existingProduct);
          setShowDuplicateDialog(true);
          setLoading(false);
          return;
        }
      }

      await saveProduct();
    } catch (error) {
      console.error(error);
      setLoading(false);
    }
  };

  const saveProduct = async (updateStockOnly: boolean = false) => {
    try {
      if (updateStockOnly && duplicateProduct) {
        const newStock = duplicateProduct.stock + Number(stock);
        await updateProduct(duplicateProduct.id, { stock: newStock });
        toast({
          title: "Estoque atualizado",
          description: `O estoque do livro "${duplicateProduct.title}" foi atualizado para ${newStock}.`,
        });
        onCancel(); // Close form
        return;
      }

      let uploadedImageUrl = "";

      if (imageFile) {
        setIsUploading(true);
        const storageRef = ref(storage, `products/${Date.now()}_${imageFile.name}`);
        await uploadBytes(storageRef, imageFile);
        uploadedImageUrl = await getDownloadURL(storageRef);
        setIsUploading(false);
      }

      // Combine existing images (from textarea) with the new uploaded image
      const existingImages = images.split("\n").filter(url => url.trim() !== "");
      const finalImages = uploadedImageUrl ? [uploadedImageUrl, ...existingImages] : existingImages;

      const commonData = {
        title,
        description,
        price: Number(price),
        stock: Number(stock),
        images: finalImages,
        category,
      };

      let productData: any;

      if (category === "book") {
        productData = {
          ...commonData,
          condition,
          author,
          publisher,
          year: Number(year),
          isbn,
        };
      } else {
        productData = {
          ...commonData,
          group,
          isOfficial,
          availableOptions: {
            sleeve,
            toploader
          }
        };
      }

      await onSave(productData);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
      setIsUploading(false);
    }
  };

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="title">Título</Label>
          <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="category">Categoria</Label>
          <Select value={category} onValueChange={(v) => setCategory(v as ProductCategory)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="book">Livro</SelectItem>
              <SelectItem value="card">Card</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Descrição</Label>
        <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} required />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="price">Preço (R$)</Label>
          <Input id="price" type="number" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="stock">Estoque</Label>
          <Input id="stock" type="number" value={stock} onChange={(e) => setStock(e.target.value)} required />
        </div>
      </div>

      <div className="space-y-2">
        <Label>Imagens do Produto</Label>
        
        {/* Image Upload Area */}
        <div className="border-2 border-dashed rounded-lg p-6 flex flex-col items-center justify-center space-y-2 bg-muted/50 hover:bg-muted/80 transition-colors">
          {previewUrl ? (
            <div className="relative w-full max-w-[200px] aspect-square">
              <img src={previewUrl} alt="Preview" className="w-full h-full object-cover rounded-md" />
              <Button
                type="button"
                variant="destructive"
                size="icon"
                className="absolute -top-2 -right-2 h-6 w-6 rounded-full"
                onClick={removeImage}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <div className="text-center">
              <Upload className="mx-auto h-8 w-8 text-muted-foreground mb-2" />
              <Label htmlFor="image-upload" className="cursor-pointer text-primary hover:underline">
                Clique para fazer upload
              </Label>
              <Input
                id="image-upload"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageChange}
              />
              <p className="text-xs text-muted-foreground mt-1">PNG, JPG, GIF até 5MB</p>
            </div>
          )}
        </div>

        <Label htmlFor="images" className="text-xs text-muted-foreground mt-2 block">Ou adicione URLs manualmente (uma por linha)</Label>
        <Textarea 
          id="images" 
          value={images} 
          onChange={(e) => setImages(e.target.value)} 
          placeholder="https://..." 
          className="h-20 text-xs"
        />
      </div>

      {category === "book" && (
        <div className="border p-4 rounded-md space-y-4">
          <h3 className="font-medium">Detalhes do Livro</h3>
          
          {/* ISBN Search */}
          <div className="flex gap-2 items-end">
            <div className="space-y-2 flex-1">
              <Label htmlFor="isbn">ISBN (Busca Automática)</Label>
              <Input 
                id="isbn" 
                value={isbn} 
                onChange={(e) => setIsbn(e.target.value)} 
                placeholder="Ex: 9788535914849" 
              />
            </div>
            <Button 
              type="button" 
              onClick={handleSearchISBN} 
              disabled={isSearchingIsbn || !isbn}
              variant="secondary"
              className="mb-[2px]"
            >
              {isSearchingIsbn ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Search className="h-4 w-4 mr-2" />
              )}
              Buscar
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="author">Autor</Label>
              <Input id="author" value={author} onChange={(e) => setAuthor(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="publisher">Editora</Label>
              <Input id="publisher" value={publisher} onChange={(e) => setPublisher(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="year">Ano</Label>
              <Input id="year" type="number" value={year} onChange={(e) => setYear(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="condition">Condição</Label>
              <Select value={condition} onValueChange={setCondition}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="New">Novo</SelectItem>
                  <SelectItem value="Used - Good">Usado - Bom</SelectItem>
                  <SelectItem value="Used - Fair">Usado - Razoável</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      )}

      {category === "card" && (
        <div className="border p-4 rounded-md space-y-4">
          <h3 className="font-medium">Detalhes do Card</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="group">Grupo</Label>
              <Input id="group" value={group} onChange={(e) => setGroup(e.target.value)} required />
            </div>
            <div className="flex items-center space-x-2 pt-8">
              <Switch id="isOfficial" checked={isOfficial} onCheckedChange={setIsOfficial} />
              <Label htmlFor="isOfficial">Oficial</Label>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Opções Disponíveis</Label>
            <div className="flex gap-4">
              <div className="flex items-center space-x-2">
                <Checkbox id="sleeve" checked={sleeve} onCheckedChange={(c) => setSleeve(!!c)} />
                <Label htmlFor="sleeve">Sleeve</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox id="toploader" checked={toploader} onCheckedChange={(c) => setToploader(!!c)} />
                <Label htmlFor="toploader">Toploader</Label>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>Cancelar</Button>
        <Button type="submit" disabled={loading}>{loading ? "Salvando..." : "Salvar Produto"}</Button>
      </div>
    </form>
  );
};

export default ProductForm;
