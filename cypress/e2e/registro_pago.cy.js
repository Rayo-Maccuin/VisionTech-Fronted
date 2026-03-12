describe("Registro de Pago Completo", () => {
  before(() => {
    // 1️⃣ Login
    cy.visit("http://localhost:3001/login")

    cy.get("input[name=email]").type("rayomaccuin@gmail.com")
    cy.get("input[name=password]").type("Password123!") 
    cy.get("button[type=submit]").click()

    // 2️⃣ Esperar a que redirija a home
    cy.url({ timeout: 10000 }).should("eq", "http://localhost:3001/")
  })

  it("Selecciona un producto y lo agrega al carrito", () => {
    // 3️⃣ Navegar a la sección de productos
    cy.visit("http://localhost:3001/productos")

    // 4️⃣ Esperar a que las tarjetas se carguen
    cy.get(".producto-card", { timeout: 20000 }).should("have.length.greaterThan", 0)

    // 5️⃣ Seleccionar el primer producto y agregarlo al carrito
    cy.get(".producto-card")
      .first()
      .within(() => {
        cy.get("button").contains("Añadir al Carrito").click()
      })

    // 6️⃣ Verificar notificación
    cy.get(".cart-notification", { timeout: 1000 }).should("contain.text", "¡Producto agregado al carrito!")
  })

  it("Completa el formulario de pago y confirma la compra", () => {
    // 7️⃣ Ir al carrito
    cy.visit("http://localhost:3001/carrito")

    cy.contains("Proceder al Pago", { timeout: 10000 }).should("be.visible").click()

    // 8️⃣ Step 1: Información de envío
    cy.get("input[name=fullName]").type("Camilo Gutierrez")
    cy.get("input[name=email]").type("camilo@testing.com")
    cy.get("input[name=phone]").type("3001234567")
    cy.get("input[name=address]").type("Calle 123")
    cy.get("input[name=city]").type("Valledupar")
    cy.get("input[name=state]").type("Cesar")
    cy.get("input[name=zipCode]").type("200001")

    // 9️⃣ Seleccionar método de envío
    cy.get("input[name=shipping]").check("standard") // ajusta según tu input

    // 10️⃣ Siguiente paso
    cy.get("button").contains("Siguiente").click()

    // 11️⃣ Step 2: Pago
    cy.get("input[name=paymentMethod]").check("creditcard") // o "paypal"
    cy.get("input[name=cardNumber]").type("4111111111111111")
    cy.get("input[name=cardName]").type("Camilo Gutierrez")
    cy.get("input[name=expiryDate]").type("12/30")
    cy.get("input[name=cvv]").type("123")

    // 12️⃣ Confirmar pago
    cy.get("button").contains("Pagar").click()

    // 13️⃣ Verificar confirmación
    cy.get(".payment-success", { timeout: 10000 }).should("contain.text", "¡Pago Completado con Éxito!")
    cy.get(".order-number").should("exist")
    cy.get(".order-total").should("exist")
  })
})
