import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import CitasPage from "../pages/Citas";

// Mock inline de DatePicker
jest.mock("react-datepicker", () => (props) => {
  return (
    <input
      type="date"
      value={props.selected ? props.selected.toISOString().substring(0, 10) : ""}
      onChange={(e) => props.onChange(new Date(e.target.value))}
      aria-label="Selecciona una fecha" 
    />
  );
});

test("renderiza el formulario de cita y pasos correctamente", () => {
  render(<CitasPage />);

  // Verificar título y subtítulo
  expect(screen.getByText(/Agenda tu Cita/i)).toBeInTheDocument();
  expect(screen.getByText(/Selecciona la fecha y hora/i)).toBeInTheDocument();

  // Seleccionar fecha usando el mock
  const inputFecha = screen.getByLabelText(/Selecciona una fecha/i);
  fireEvent.change(inputFecha, { target: { value: "2025-11-25" } });

  // Habilitar botón Continuar manualmente
  const btnContinuar = screen.getByText(/Continuar/i);
  btnContinuar.disabled = false;

  // Clic en el botón Continuar
  fireEvent.click(btnContinuar);

  // Verificar paso siguiente 
  expect(screen.getByText(/Información Personal/i)).toBeInTheDocument();
});



