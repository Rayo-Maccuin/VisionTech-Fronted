describe("Agendar Cita", () => {
  it("Debería agendar una cita correctamente", () => {
    // 1️⃣ Visitar la página de citas
    cy.visit("http://localhost:3001/citas")

    // 2️⃣ Step 1: Seleccionar fecha y hora
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)

    const day = String(tomorrow.getDate()).padStart(2, "0")
    const month = String(tomorrow.getMonth() + 1).padStart(2, "0")
    const year = tomorrow.getFullYear()
    const formattedDate = `${day}/${month}/${year}`

    cy.get('.react-datepicker__input-container input').type(formattedDate)

    cy.get('.time-slots button').first().click()
    cy.get('.btn-primary').contains('Continuar').click() // Step 2

    // 3️⃣ Step 2: Llenar información personal
    cy.get('input[name="name"]').clear().type("Camilo Gutierrez")
    cy.get('input[name="email"]').clear().type("camilo@testing.com")
    cy.get('input[name="phone"]').clear().type("3001234567")
    cy.get('select[name="reason"]').select("examen-visual")

    cy.get('.btn-primary').contains('Continuar').click() // Step 3

    // 4️⃣ Step 3: Confirmación y submit
    cy.get('.btn-primary').contains('Confirmar Cita').click()
  })
})
