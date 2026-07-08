import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { DropZone } from "@/components/DropZone";

// Mock lucide-react icons
jest.mock("lucide-react", () => ({
  Upload: () => <svg data-testid="upload-icon" />,
  FileText: () => <svg data-testid="file-icon" />,
  X: () => <svg data-testid="x-icon" />,
}));

describe("DropZone", () => {
  it("renders the drop zone with upload prompt", () => {
    const onFileSelect = jest.fn();
    render(<DropZone onFileSelect={onFileSelect} />);
    expect(screen.getByText(/Drag & drop your CSV here/i)).toBeInTheDocument();
    expect(screen.getByText(/browse files/i)).toBeInTheDocument();
  });

  it("shows error for non-CSV files", () => {
    const onFileSelect = jest.fn();
    render(<DropZone onFileSelect={onFileSelect} />);

    const input = screen.getByLabelText(/CSV file input/i);
    const txtFile = new File(["content"], "test.txt", { type: "text/plain" });
    fireEvent.change(input, { target: { files: [txtFile] } });

    expect(screen.getByRole("alert")).toHaveTextContent(/Only CSV files/i);
    expect(onFileSelect).not.toHaveBeenCalled();
  });

  it("calls onFileSelect with a valid CSV file", () => {
    const onFileSelect = jest.fn();
    render(<DropZone onFileSelect={onFileSelect} />);

    const input = screen.getByLabelText(/CSV file input/i);
    const csvFile = new File(["name,email\nJohn,john@test.com"], "data.csv", {
      type: "text/csv",
    });
    fireEvent.change(input, { target: { files: [csvFile] } });

    expect(onFileSelect).toHaveBeenCalledWith(csvFile);
    expect(screen.getByText("data.csv")).toBeInTheDocument();
  });

  it("clears file when X is clicked", () => {
    const onFileSelect = jest.fn();
    render(<DropZone onFileSelect={onFileSelect} />);

    const input = screen.getByLabelText(/CSV file input/i);
    const csvFile = new File(["name,email\nJohn,john@test.com"], "data.csv", {
      type: "text/csv",
    });
    fireEvent.change(input, { target: { files: [csvFile] } });

    const clearBtn = screen.getByLabelText(/Remove selected file/i);
    fireEvent.click(clearBtn);

    expect(screen.getByText(/Drag & drop/i)).toBeInTheDocument();
  });
});
