import React from "react";

const DatePicker = ({ selected, onChange, ...props }) => {
  // Generamos un input normal tipo date para los tests
  return (
    <input
      type="date"
      value={selected ? selected.toISOString().substring(0, 10) : ""}
      onChange={(e) => onChange(new Date(e.target.value))}
      aria-label="Selecciona una fecha" // Esto permite usar getByLabelText
      {...props}
    />
  );
};

export default DatePicker;








