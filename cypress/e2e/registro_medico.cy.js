describe("Reporte Médico desde Perfil de Usuario", () => {
  before(() => {
    // 1️⃣ Iniciar sesión
    cy.visit("http://localhost:3001/login")

    cy.get("input[name=email]").type("rayomaccuin@gmail.com")
    cy.get("input[name=password]").type("Password123!")
    cy.get("button[type=submit]").click()

    // 2️⃣ Esperar a que redirija al home
    cy.url({ timeout: 10000 }).should("eq", "http://localhost:3001/")

    // 3️⃣ Navegar directamente al perfil del usuario
    cy.visit("http://localhost:3001/perfil")
    cy.url().should("include", "/perfil")
  })

  it("Genera un reporte médico completo", () => {
    // 4️⃣ Ir a la sección de reportes
    cy.contains("Reportes").click()
    cy.url().should("include", "/perfil")
    cy.wait(3000)
    // 5️⃣ Abrir el formulario de nuevo reporte
    cy.get("button").contains("Generar Reporte").click()

    // 6️⃣ Esperar que el formulario esté visible
    cy.get(".reporte-modal").should("be.visible")

    // 7️⃣ Llenar información del paciente
    cy.get("input[name=pacienteNombre]").type("Juan Pérez")
    cy.get("input[name=pacienteEmail]").type("juan.perez@test.com")
    cy.get("input[name=pacienteTelefono]").type("3001234567")
    cy.get("input[name=pacienteEdad]").type("35")

    // 8️⃣ Información de la cita
    cy.get("input[name=fechaCita]").clear().type("2025-10-10")
    cy.get("input[name=horaCita]").clear().type("10:30")
    cy.get("select[name=tipoConsulta]").select("Examen Visual")
    cy.get("select[name=doctorNombre]").select("Dr. Mario Sosa")
    cy.get("textarea[name=motivoConsulta]").type("Revisión anual de la vista")

    // 9️⃣ Examen médico
    cy.get("input[name=agudezaVisualOD]").type("20/20")
    cy.get("input[name=agudezaVisualOI]").type("20/25")
    cy.get("input[name=presionIntraocular]").type("15 mmHg")
    cy.get("textarea[name=examenFondoOjo]").type("Sin anomalías")
    cy.get("textarea[name=otrosExamenes]").type("Ninguno")

    // 🔟 Diagnóstico y tratamiento
    cy.get("textarea[name=diagnosticoPrincipal]").type("Vista sana")
    cy.get("textarea[name=diagnosticoSecundario]").type("Ninguno")
    cy.get("textarea[name=tratamientoPrescrito]").type("No requiere tratamiento")
    cy.get("textarea[name=medicamentos]").type("Ninguno")
    cy.get("textarea[name=recomendaciones]").type("Mantener hábitos saludables")

    // 1️⃣1️⃣ Seguimiento
    cy.get("input[name=proximaCita]").clear().type("2026-10-10")
    cy.get("textarea[name=observacionesGenerales]").type("Paciente estable")

    // 1️⃣2️⃣ Hacer click en Generar Reporte
    cy.get("button.btn-primary").contains("Generar Reporte").click()

    // 1️⃣4️⃣ Verificar resumen del reporte generado
    cy.get(".reporte-summary").should("contain.text", "Juan Pérez")
    cy.get(".reporte-summary").should("contain.text", "2025-10-10")
    cy.get(".reporte-summary").should("contain.text", "Vista sana")
    cy.get(".reporte-summary").should("contain.text", "Dr. Mario Sosa")
  })
})
