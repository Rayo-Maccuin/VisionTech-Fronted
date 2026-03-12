import { useState, useEffect } from "react"

export default function ProductForm({ onSubmit, initialData }) {
  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    category_id: "",
    brand: "",
    image: ""
  })
  const [imagePreview, setImagePreview] = useState(null)

  useEffect(() => {
    if (initialData) {
      setForm({
        name: initialData.name,
        description: initialData.description,
        price: initialData.price,
        category_id: initialData.category_id || "",
        brand: initialData.brand,
        image: ""
      })
    }
  }, [initialData])

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleFileChange = (e) => {
    const file = e.target.files && e.target.files[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = () => {
      const result = reader.result
      setForm(prev => ({ ...prev, image: result }))
      setImagePreview(result)
    }
    reader.readAsDataURL(file)
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    const dataToSend = {
      name: form.name,
      description: form.description,
      price: form.price,
      category_id: form.category_id,
      brand: form.brand,
      images: form.image ? [form.image] : []
    }

    onSubmit(dataToSend)
  }

  return (
    <form onSubmit={handleSubmit}>
      <input name="name" placeholder="Nombre" value={form.name} onChange={handleChange} required />
      <input name="brand" placeholder="Marca" value={form.brand} onChange={handleChange} />
      <input name="category_id" placeholder="ID Categoría" value={form.category_id} onChange={handleChange} />
      <input name="price" type="number" placeholder="Precio" value={form.price} onChange={handleChange} required />

      <label>Imagen del producto (desde dispositivo)</label>
      <input name="imageFile" type="file" accept="image/*" onChange={handleFileChange} />
      {imagePreview && (
        <div style={{ marginTop: 8 }}>
          <img src={imagePreview} alt="preview" style={{ maxWidth: 200, maxHeight: 200, objectFit: 'contain' }} />
        </div>
      )}

      <textarea name="description" placeholder="Descripción" value={form.description} onChange={handleChange}></textarea>
      <button type="submit">Guardar</button>
    </form>
  )
}
