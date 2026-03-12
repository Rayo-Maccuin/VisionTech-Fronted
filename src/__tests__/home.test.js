import React from "react";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Home from "../pages/Home";

beforeAll(() => {
  jest.spyOn(console, "warn").mockImplementation((msg) => {
    if (!msg.includes("React Router Future Flag")) {
      console.warn(msg);
    }
  });
});

describe("Home Page", () => {
  beforeEach(() => {
    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>
    );
  });

  test("debe mostrar los botones de navegación correctos", () => {
    const productosBtn = screen.getByRole("link", { name: /ver productos/i });
    expect(productosBtn).toBeInTheDocument();


    const citasBtns = screen.getAllByRole("link", { name: /agendar cita/i });
    expect(citasBtns.length).toBeGreaterThan(0); // al menos 1 existe

    const agendarCitaBtn = screen.getByRole("link", { name: "Agendar Cita" });
    expect(agendarCitaBtn).toBeInTheDocument();
  });

  test("debe mostrar el título principal y descripción", () => {
    const title = screen.getByText(/tu visión, nuestra pasión/i);
    const description = screen.getByText(
      /más de 15 años cuidando tu salud visual/i
    );

    expect(title).toBeInTheDocument();
    expect(description).toBeInTheDocument();
  });

  test("debe mostrar estadísticas de la hero section", () => {
    expect(screen.getByText(/15,000\+/i)).toBeInTheDocument();
    expect(screen.getByText(/98%/i)).toBeInTheDocument();
    expect(screen.getByText(/15\+/i)).toBeInTheDocument();
  });

  test("debe mostrar imagen principal con alt correcto", () => {
    const heroImage = screen.getByAltText(/gafas de calidad/i);
    expect(heroImage).toBeInTheDocument();
  });
});

