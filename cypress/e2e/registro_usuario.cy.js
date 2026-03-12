describe("Registro de Usuario", () => {
  it("Debería registrar un nuevo usuario correctamente", () => {
    // 1️⃣ Visitar la URL del login/registro
    cy.visit("http://localhost:3001/login") // Cambia según tu ruta

    // 2️⃣ Hacer click en "Regístrate aquí" para mostrar el formulario de registro
    cy.get('[data-cy=toggle-form]').click()

    // 3️⃣ Generar un email único para evitar duplicados
    const email = `camilo${Date.now()}@testing.com`

    // 4️⃣ Llenar el formulario de registro
    cy.get('[data-cy=registro-name]').type("Camilo Gutierrez")
    cy.get('[data-cy=registro-email]').type("rayomaccuin@gmail.com")
    cy.get('[data-cy=registro-password]').type("Password123!")
    cy.get('[data-cy=registro-confirmPassword]').type("Password123!")

    // 5️⃣ Enviar el formulario
    cy.get('[data-cy=form-submit]').click()

    // 6️⃣ Validar que se haya redirigido al inicio (login automático)
    cy.url().should("eq", "http://localhost:3001/")
  })
})
