import { render, screen, fireEvent, waitFor } from "@testing-library/react"
import { MemoryRouter } from "react-router-dom"
import Pago from "../pages/Pago"

// ✅ MOCK DEL CARRITO (simula que ya hay datos)
jest.mock("../services/carritoService", () => ({
  getCarrito: jest.fn(() =>
    Promise.resolve({
      items: [
        { id: 1, nombre: "Producto Test", precio: 50000, cantidad: 1 }
      ]
    })
  )
}))

describe("Pago Component", () => {
  test("procesa el pago y muestra éxito", async () => {
    render(
      <MemoryRouter>
        <Pago />
      </MemoryRouter>
    )

    // Esperar a que cuadro de loading desaparezca
    await waitFor(() => {
      expect(screen.queryByText(/Cargando tu carrito/i)).not.toBeInTheDocument()
    })

    //  Ahora ya debería existir el botón
    const boton = await screen.findByText(/Continuar al Pago/i)
    fireEvent.click(boton)

    //  Simular formulario de pago
    fireEvent.change(screen.getByLabelText(/Número de Tarjeta/i), {
      target: { value: "4111111111111111" }
    })

    fireEvent.change(screen.getByLabelText(/Fecha de Vencimiento/i), {
      target: { value: "12/26" }
    })

    fireEvent.change(screen.getByLabelText(/CVV/i), {
      target: { value: "123" }
    })

    // Confirmar pago
    fireEvent.click(screen.getByText(/Confirmar Pago/i))

    // Validar éxito
    await waitFor(() => {
      expect(screen.getByText(/Pago realizado con éxito/i)).toBeInTheDocument()
    })
  })
})

