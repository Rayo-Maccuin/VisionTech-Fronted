import { useState, useEffect, useRef } from 'react';
import { Trash2, Edit, Plus, Search } from 'lucide-react';
import productService from '../services/productService';
import authService from '../services/authService';
import { ROLES } from '../services/roleService';
import './AdminProductos.css';

export default function AdminProductos() {
  const fileInputRef = useRef(null);
  const [productos, setProductos] = useState([]);
  const [filteredProductos, setFilteredProductos] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: 'lentes',
    stock: '',
    image: '',                // preview/base64 for display
    images: [],               // array of previews
    imageFile: null,          // File object for upload
    // Colores dinámicos (array de objetos con {name, value})
    colors: [],               // [{name: 'Negro', value: '#000000'}, ...]
    colorInputName: '',       // temp input para nombre del color
    colorInputValue: '#000000', // temp input para valor hex
    // Especificaciones estructuradas
    material: '',
    dimensions: '',
    weight: '',
    warranty: '',
    features: ''              // características generales
  });

  useEffect(() => {
    const currentUser = authService.getCurrentUser();

    // Verificar permisos
    if (currentUser?.role !== ROLES.ADMIN && currentUser?.role !== ROLES.RECEPCIONISTA) {
      window.location.href = '/';
    }

    loadProductos();
    setLoading(false);
  }, []);

  useEffect(() => {
    // Filtrar productos según búsqueda
    const filtered = productos.filter(p =>
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.description.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredProductos(filtered);
  }, [searchTerm, productos]);

  const loadProductos = async () => {
    const result = await productService.getProducts();
    if (result.success) {
      setProductos(result.products || []);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFormData(prev => ({ ...prev, imageFile: file }));

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      setFormData(prev => ({ ...prev, image: result, images: [result] }));
    };
    reader.readAsDataURL(file);
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };



  const handleSubmit = async (e) => {
    e.preventDefault();

    const resetForm = () => {
      setFormData({
        name: '',
        description: '',
        price: '',
        category: 'lentes',
        stock: '',
        image: '',
        images: [],
        imageFile: null,
        colorNegro: false,
        colorDorado: false,
        colorPlateado: false,
        material: '',
        dimensions: '',
        weight: '',
        warranty: '',
        features: ''
      });
      if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const buildPayload = () => {
      // NO incluir imágenes Base64 en el payload para evitar que localStorage se llene
      return {
        name: formData.name,
        description: formData.description,
        price: parseFloat(formData.price) || 0,
        category: formData.category,
        stock: parseInt(formData.stock, 10) || 0,
        colors: formData.colors && formData.colors.length > 0 ? JSON.stringify(formData.colors) : '',
        features: formData.features,
        specifications: JSON.stringify({
          material: formData.material,
          dimensions: formData.dimensions,
          weight: formData.weight,
          warranty: formData.warranty
        })
        // NO incluir image/images para ahorrar espacio en localStorage
      };
    };

    if (editingId) {
      const payload = buildPayload();
      console.log('🔁 Enviando actualización de producto:', payload)
      const result = await productService.updateProduct(editingId, payload);
      if (result.success) {
        alert('Producto actualizado correctamente');
        setEditingId(null);
        resetForm();
        setShowForm(false);
        loadProductos();
        window.dispatchEvent(new CustomEvent('productChanged'));
      } else {
        alert('Error al actualizar: ' + (result.message || 'desconocido'));
      }
    } else {
      const payload = buildPayload();
      console.log('➕ Enviando nuevo producto:', payload)
      const result = await productService.createProduct(payload);
      if (result.success) {
        alert('Producto creado correctamente');
        resetForm();
        setShowForm(false);
        loadProductos();
        window.dispatchEvent(new CustomEvent('productChanged'));
      } else {
        alert('Error al crear producto: ' + (result.message || 'desconocido'));
      }
    }
  };

  const handleEdit = (producto) => {
    // Parse stored product into form representation
    let parsedSpecs = { material: '', dimensions: '', weight: '', warranty: '' };
    if (producto.specifications) {
      try {
        if (typeof producto.specifications === 'string') {
          parsedSpecs = JSON.parse(producto.specifications);
        } else if (typeof producto.specifications === 'object') {
          parsedSpecs = producto.specifications;
        }
      } catch {}
    }

    let parsedColors = [];
    if (producto.colors) {
      try {
        if (typeof producto.colors === 'string') {
          const parsed = JSON.parse(producto.colors);
          // Handle both array of strings and array of objects
          parsedColors = Array.isArray(parsed) 
            ? parsed.map(c => typeof c === 'string' ? { name: c, value: '#000000' } : c)
            : [];
        } else if (Array.isArray(producto.colors)) {
          parsedColors = producto.colors.map(c => typeof c === 'string' ? { name: c, value: '#000000' } : c);
        }
      } catch { }
    }

    const converted = {
      name: producto.name || '',
      description: producto.description || '',
      price: producto.price || '',
      category: producto.category || 'lentes',
      stock: producto.stock || '',
      image: producto.image || '',
      images: [],
      imageFile: null,
      colors: parsedColors,
      colorInputName: '',
      colorInputValue: '#000000',
      material: parsedSpecs.material || '',
      dimensions: parsedSpecs.dimensions || '',
      weight: parsedSpecs.weight || '',
      warranty: parsedSpecs.warranty || '',
      features: producto.features || ''
    };

    // Try to populate preview images if available
    if (producto.images) {
      try {
        const imgs = Array.isArray(producto.images)
          ? producto.images
          : JSON.parse(producto.images);
        converted.images = imgs;
        converted.image = imgs[0] || producto.image || '';
      } catch {}
    } else if (producto.image) {
      converted.image = producto.image;
      converted.images = [producto.image];
    }
    
    setFormData(converted);
    setEditingId(producto.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Estás seguro de que deseas eliminar este producto?')) {
      const result = await productService.deleteProduct(id);
      if (result.success) {
        alert('Producto eliminado correctamente');
        loadProductos();
      }
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData({
      name: '',
      description: '',
      price: '',
      category: 'lentes',
      stock: '',
      image: '',
      images: [],
      imageFile: null,
      colors: [],
      colorInputName: '',
      colorInputValue: '#000000',
      material: '',
      dimensions: '',
      weight: '',
      warranty: '',
      features: ''
    });
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleAddColor = () => {
    if (formData.colorInputName.trim() === '') {
      alert('Por favor escribe un nombre para el color');
      return;
    }
    
    // Verificar que el color no esté duplicado
    if (formData.colors.some(c => c.name.toLowerCase() === formData.colorInputName.toLowerCase())) {
      alert('Este color ya existe');
      return;
    }

    const newColor = {
      name: formData.colorInputName.trim(),
      value: formData.colorInputValue
    };

    setFormData(prev => ({
      ...prev,
      colors: [...prev.colors, newColor],
      colorInputName: '',
      colorInputValue: '#000000'
    }));
  };

  const handleRemoveColor = (index) => {
    setFormData(prev => ({
      ...prev,
      colors: prev.colors.filter((_, i) => i !== index)
    }));
  };

  if (loading) {
    return <div className="loading">Cargando...</div>;
  }

  return (
    <div className="admin-productos">
      <div className="admin-header">
        <h1>Gestión de Productos</h1>
        <button 
          className="btn-primary btn-add"
          onClick={() => setShowForm(!showForm)}
        >
          <Plus size={20} />
          {showForm ? 'Cancelar' : 'Agregar Producto'}
        </button>
      </div>

      {showForm && (
        <div className="form-container">
          <form onSubmit={handleSubmit} className="product-form">
            <h2>{editingId ? 'Editar Producto' : 'Crear Nuevo Producto'}</h2>
            <p className="form-note">Los campos marcados con * son obligatorios</p>
            
            <div className="form-group">
              <label>Nombre *</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Descripción *</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                required
                rows="3"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Precio *</label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleInputChange}
                  step="0.01"
                  required
                />
              </div>

              <div className="form-group">
                <label>Categoría *</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  required
                >
                  <option value="lentes">Lentes</option>
                  <option value="gafas-sol">Gafas de Sol</option>
                  <option value="accesorios">Accesorios</option>
                  <option value="servicios">Servicios</option>
                </select>
              </div>

              <div className="form-group">
                <label>Stock *</label>
                <input
                  type="number"
                  name="stock"
                  value={formData.stock}
                  onChange={handleInputChange}
                  required
                />
              </div>
            </div>

            <div className="additional-section">
              <h3>Imagen del Producto *</h3>
              <div className="form-group">
                <label>Cargar Imagen</label>
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/*"
                  onChange={handleFileChange}
                />
                {formData.image && (
                  <div className="image-preview">
                    <img src={formData.image} alt="Preview" />
                  </div>
                )}
              </div>
            </div>

            <div className="additional-section">
              <h3>Especificaciones del Producto</h3>
              
              <div className="form-group">
                <label>Material</label>
                <input
                  type="text"
                  name="material"
                  value={formData.material}
                  onChange={handleInputChange}
                  placeholder="Ej: Acetato, Metal, Plástico"
                />
              </div>

              <div className="form-group">
                <label>Dimensiones</label>
                <input
                  type="text"
                  name="dimensions"
                  value={formData.dimensions}
                  onChange={handleInputChange}
                  placeholder="Ej: 140mm x 50mm x 140mm"
                />
              </div>

              <div className="form-group">
                <label>Peso</label>
                <input
                  type="text"
                  name="weight"
                  value={formData.weight}
                  onChange={handleInputChange}
                  placeholder="Ej: 25g"
                />
              </div>

              <div className="form-group">
                <label>Garantía</label>
                <input
                  type="text"
                  name="warranty"
                  value={formData.warranty}
                  onChange={handleInputChange}
                  placeholder="Ej: 2 años"
                />
              </div>

              <div className="form-group">
                <label>Colores Disponibles</label>
                <div className="color-input-group">
                  <input
                    type="text"
                    placeholder="Nombre del color (ej: Negro, Azul oscuro)"
                    value={formData.colorInputName}
                    onChange={(e) => setFormData(prev => ({ ...prev, colorInputName: e.target.value }))}
                  />
                  <input
                    type="color"
                    value={formData.colorInputValue}
                    onChange={(e) => setFormData(prev => ({ ...prev, colorInputValue: e.target.value }))}
                    title="Selecciona el color"
                  />
                  <button
                    type="button"
                    className="btn-add-color"
                    onClick={handleAddColor}
                  >
                    Agregar Color
                  </button>
                </div>

                {formData.colors.length > 0 && (
                  <div className="colors-list">
                    {formData.colors.map((color, index) => (
                      <div key={index} className="color-item">
                        <span 
                          className="color-circle" 
                          style={{ backgroundColor: color.value }}
                          title={color.value}
                        ></span>
                        <span className="color-name">{color.name}</span>
                        <button
                          type="button"
                          className="btn-remove-color"
                          onClick={() => handleRemoveColor(index)}
                          title="Eliminar color"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="form-group">
                <label>Características</label>
                <textarea
                  name="features"
                  value={formData.features}
                  onChange={handleInputChange}
                  rows="3"
                  placeholder="Ej: Polarizado&#10;Marco ligero&#10;Lentes resistentes"
                />
              </div>
            </div>

            {/* imágenes no necesarias en administración; se omite carga/visualización */}

            <div className="form-actions">
              <button type="submit" className="btn-success">
                {editingId ? 'Actualizar' : 'Crear'}
              </button>
              <button type="button" className="btn-secondary" onClick={handleCancel}>
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="search-container">
        <Search size={20} />
        <input
          type="text"
          placeholder="Buscar productos..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="productos-table">
        {filteredProductos.length === 0 ? (
          <div className="no-data">
            <p>No hay productos para mostrar</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Nombre</th>
                <th>Descripción</th>
                <th>Precio</th>
                <th>Categoría</th>
                <th>Stock</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredProductos.map(producto => (
                <tr key={producto.id}>
                  <td>{producto.id}</td>
                  <td><strong>{producto.name}</strong></td>
                  <td>{producto.description.substring(0, 30)}...</td>
                  <td>${Number(producto.price || 0).toFixed(2)}</td>
                  <td>{producto.category}</td>
                  <td>
                    <span className={`stock-badge ${producto.stock > 5 ? 'high' : 'low'}`}>
                      {producto.stock}
                    </span>
                  </td>
                  <td className="actions">
                    <button
                      className="btn-edit"
                      onClick={() => handleEdit(producto)}
                      title="Editar"
                    >
                      <Edit size={18} />
                    </button>
                    <button
                      className="btn-delete"
                      onClick={() => handleDelete(producto.id)}
                      title="Eliminar"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="stats">
        <div className="stat-item">
          <span className="stat-label">Total Productos:</span>
          <span className="stat-value">{productos.length}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Stock Total:</span>
          <span className="stat-value">{productos.reduce((acc, p) => acc + (Number(p.stock) || 0), 0)}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Valor Total:</span>
          <span className="stat-value">
            ${(productos.reduce((acc, p) => acc + (Number(p.price || 0) * (Number(p.stock) || 0)), 0)).toFixed(2)}
          </span>
        </div>
      </div>
    </div>
  );
}
