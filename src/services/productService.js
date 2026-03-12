import apiClient from './apiClient'

const PRODUCTS_STORAGE_KEY = 'visiontech_products';
const INITIAL_PRODUCTS = [
  {
    id: 1,
    name: 'Lentes Ópticos Premium',
    description: 'Lentes ópticos de alta calidad con protección UV',
    category: 'lentes',
    category_name: 'Lentes Graduados',
    brand: 'VisionTech',
    price: 150.00,
    stock: 20,
    ratings: 4.5,
    createdAt: new Date().toISOString()
  },
  {
    id: 2,
    name: 'Gafas de Sol Deportivas',
    description: 'Gafas de sol polarizadas para actividades deportivas',
    category: 'gafas-sol',
    category_name: 'Gafas de Sol',
    brand: 'VisionTech',
    price: 120.00,
    stock: 15,
    ratings: 4.8,
    createdAt: new Date().toISOString()
  }
];

// Limpiar imágenes Base64 de datos viejas en localStorage (una sola vez)
let cleanupDone = false;
const cleanupLargeImages = () => {
  if (cleanupDone) return;
  cleanupDone = true;
  
  try {
    const stored = localStorage.getItem(PRODUCTS_STORAGE_KEY);
    if (stored && stored.length > 100000) { // Solo si es muy grande (>100KB)
      try {
        const products = JSON.parse(stored);
        const cleaned = products.map(p => ({
          ...p,
          image: '', // Remover imágenes Base64
          images: ''
        }));
        localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(cleaned));
      } catch {
        // Si falla parse, simplemente eliminar
        localStorage.removeItem(PRODUCTS_STORAGE_KEY);
      }
    }
  } catch (e) {
    // Silenciosamente ignorar errores de localStorage
  }
};

// Inicializar productos en localStorage
const initializeProducts = () => {
  try {
    const existingProducts = localStorage.getItem(PRODUCTS_STORAGE_KEY);
    if (!existingProducts) {
      localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(INITIAL_PRODUCTS));
      return INITIAL_PRODUCTS;
    }
    return JSON.parse(existingProducts);
  } catch {
    // Si localStorage falla, simplemente retornar datos iniciales sin guardar
    return INITIAL_PRODUCTS;
  }
};

const productService = {
  // OBTENER TODOS
  
  getProducts: async (filters = {}) => {
    try {
      // Hacer limpieza de imágenes grandes si es necesario (una sola vez)
      cleanupLargeImages();
      
      // Intentar desde API primero
      let products = [];
      let isFromAPI = false;
      
      try {
        const response = await apiClient.get('/products', { params: filters })
        const data = response && response.data ? response.data : response
        products = data.products || [];
        isFromAPI = true;
      } catch (apiError) {
        console.log("⚠️ API no disponible, usando localStorage");
        isFromAPI = false;
      }
      
      // Si API retornó productos, hacer merge con localStorage
      if (isFromAPI && products && products.length > 0) {
        try {
          const localItems = localStorage.getItem(PRODUCTS_STORAGE_KEY);
          if (localItems) {
            const localProducts = JSON.parse(localItems);
            if (Array.isArray(localProducts)) {
              localProducts.forEach(lp => {
                if (lp && lp.id && !products.find(p => p.id === lp.id)) {
                  products.push(lp);
                }
              });
            }
          }
        } catch {
          // Ignorar errores de merge
        }
        
        return {
          success: true,
          products: Array.isArray(products) ? products : [],
          pagination: {}
        }
      }
      
      // Si API no devolvió productos o falló, usar localStorage
      try {
        const stored = localStorage.getItem(PRODUCTS_STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return { success: true, products: parsed, pagination: {} };
          }
        }
      } catch {
        // Error parseando localStorage
      }
      
      // Si todo falla, retornar datos iniciales
      initializeProducts();
      return { success: true, products: INITIAL_PRODUCTS, pagination: {} };
      
    } catch (error) {
      return { success: false, message: error.message }
    }
  },

  // OBTENER UNO

  getProductById: async (id) => {
    try {
      try {
        const response = await apiClient.get(`/products/${id}`)
        const data = response && response.data ? response.data : response
        return { success: true, product: data.product }
      } catch (apiError) {
        const products = localStorage.getItem(PRODUCTS_STORAGE_KEY);
        const productsArray = products ? JSON.parse(products) : INITIAL_PRODUCTS;
        const product = productsArray.find(p => p.id === parseInt(id));
        if (!product) {
          return { success: false, message: 'Producto no encontrado' };
        }
        return { success: true, product };
      }
    } catch (error) {
      return { success: false, message: error.message }
    }
  },

  // CREAR
  createProduct: async (data) => {
    try {
      try {
        const response = await apiClient.post('/products', data)
        const resData = response && response.data ? response.data : response
        return { success: true, message: resData.message || 'Producto creado', id: resData.id }
      } catch (apiError) {
        // Crear en localStorage (SIN imágenes Base64 para ahorrar espacio)
        const products = localStorage.getItem(PRODUCTS_STORAGE_KEY);
        const productsArray = products ? JSON.parse(products) : [];
        
        // Copiar solo datos esenciales, sin images/imageFile
        const dataToStore = {
          ...data,
          images: '', // no guardar array de imágenes
          image: ''   // no guardar imagen Base64
        };
        
        const newProduct = {
          id: Math.max(...productsArray.map(p => p.id || 0), 0) + 1,
          ...dataToStore,
          stock: data.stock || 0,
          createdAt: new Date().toISOString()
        };
        
        productsArray.push(newProduct);
        localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(productsArray));
        return { success: true, message: 'Producto creado', id: newProduct.id }
      }
    } catch (error) {
      return { success: false, message: error.message }
    }
  },

  // ACTUALIZAR
  
  updateProduct: async (id, data) => {
    try {
      try {
        const response = await apiClient.put(`/products/${id}`, data)
        const resData = response && response.data ? response.data : response
        return { success: true, message: resData.message || 'Producto actualizado' }
      } catch (apiError) {
        // Actualizar en localStorage (SIN imágenes Base64)
        const products = localStorage.getItem(PRODUCTS_STORAGE_KEY);
        const productsArray = products ? JSON.parse(products) : [];
        const index = productsArray.findIndex(p => p.id === parseInt(id));
        if (index === -1) {
          return { success: false, message: 'Producto no encontrado' };
        }
        
        // Copiar solo datos esenciales, sin images/imageFile
        const dataToStore = {
          ...data,
          images: '', // no guardar array de imágenes
          image: ''   // no guardar imagen Base64
        };
        
        productsArray[index] = { ...productsArray[index], ...dataToStore };
        localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(productsArray));
        return { success: true, message: 'Producto actualizado' }
      }
    } catch (error) {
      return { success: false, message: error.message }
    }
  },


  // ELIMINAR

  deleteProduct: async (id) => {
    try {
      try {
        const response = await apiClient.delete(`/products/${id}`)
        const resData = response && response.data ? response.data : response
        return { success: true, message: resData.message || 'Producto eliminado' }
      } catch (apiError) {
        // Eliminar de localStorage
        const products = localStorage.getItem(PRODUCTS_STORAGE_KEY);
        const productsArray = products ? JSON.parse(products) : INITIAL_PRODUCTS;
        const filteredProducts = productsArray.filter(p => p.id !== parseInt(id));
        if (filteredProducts.length === productsArray.length) {
          return { success: false, message: 'Producto no encontrado' };
        }
        localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(filteredProducts));
        return { success: true, message: 'Producto eliminado' }
      }
    } catch (error) {
      return { success: false, message: error.message }
    }
  },

  // OBTENER CATEGORÍAS

  getCategories: async () => {
    try {
      try {
        const response = await apiClient.get('/products/categories/all')
        const data = response && response.data ? response.data : response
        return { success: true, categories: data.categories || [] }
      } catch (apiError) {
        const products = localStorage.getItem(PRODUCTS_STORAGE_KEY);
        const productsArray = products ? JSON.parse(products) : INITIAL_PRODUCTS;
        const categories = [...new Set(productsArray.map(p => p.category))];
        return { success: true, categories }
      }
    } catch (error) {
      return { success: false, message: error.message }
    }
  },

  // INICIALIZAR PRODUCTOS
  initializeProducts: initializeProducts,

  // BUSCAR PRODUCTOS
  searchProducts: async (query) => {
    try {
      const products = localStorage.getItem(PRODUCTS_STORAGE_KEY);
      const productsArray = products ? JSON.parse(products) : INITIAL_PRODUCTS;
      const lowerQuery = query.toLowerCase();
      const filtered = productsArray.filter(p =>
        p.name.toLowerCase().includes(lowerQuery) ||
        p.description.toLowerCase().includes(lowerQuery)
      );
      return { success: true, products: filtered }
    } catch (error) {
      return { success: false, message: error.message }
    }
  }
}

export default productService
