import React from "react";
import { render, screen } from "@testing-library/react";
import { PreviewTable } from "@/components/PreviewTable";
import { PreviewData } from "@/types";

const mockData: PreviewData = {
  total: 2,
  headers: ["name", "email", "phone"],
  records: [
    { name: "John Doe", email: "john@example.com", phone: "9876543210" },
    { name: "Jane Smith", email: "jane@example.com", phone: "8765432109" },
  ],
};

describe("PreviewTable", () => {
  it("renders all headers", () => {
    render(<PreviewTable data={mockData} />);
    expect(screen.getByText("name")).toBeInTheDocument();
    expect(screen.getByText("email")).toBeInTheDocument();
    expect(screen.getByText("phone")).toBeInTheDocument();
  });

  it("renders all rows", () => {
    render(<PreviewTable data={mockData} />);
    expect(screen.getByText("John Doe")).toBeInTheDocument();
    expect(screen.getByText("jane@example.com")).toBeInTheDocument();
  });

  it("shows total and column count", () => {
    render(<PreviewTable data={mockData} />);
    expect(screen.getByText(/Showing 2 of 2 rows/i)).toBeInTheDocument();
    expect(screen.getByText(/3 columns/i)).toBeInTheDocument();
  });
});
