Product Requirements Document (PRD): Technical Service Invoicing Web App
1. Project Overview
A web-based platform for technical service providers to manage the lifecycle of project quotations and invoices. The app must produce professional, multi-page PDFs that mirror high-end technical quotes (Reference: Jelogi Invoice style).
2. User Roles
Admin/Technician: Can create, save drafts, edit, and finalize invoices.
Client: Receives and views the final PDF document.
3. Functional Requirements
3.1 Invoice & Draft Management
Draft Mode: Users can save an invoice-in-progress to return to it later. Data must persist across sessions.
Status Workflow: Transitions from Draft → Finalized/Issued. Once finalized, the invoice receives a permanent ID (e.g., BSE/25N/000589).
Unique ID Generation: Automatic sequential ID generation with customizable prefixes.
3.2 Intelligent Line-Item Grid
Dynamic Rows: Add/remove rows for hardware and services.
Fields: Item #, Description, Quantity, Unit Price, and Line Total.
Auto-Calculations: * Line Total = Quantity × Unit Price.
Grand Total = Sum of all Line Totals.
Reference Context: A "Purpose" field to define the project (e.g., "10KW Ongrid Solar System Installation").
3.3 Multi-Page PDF Engine
Automatic Overflow: If items exceed one page, the table must continue onto a second page without breaking text in the middle of a row.
Persistent Headers: Company logo and Invoice metadata must appear on every page.
End-of-Document Logic: The Grand Total, Payment Terms, Banking Details, and Support Footer must always appear at the end of the final page.
Download Feature: A "Download PDF" button that generates the file with a specific naming convention: [InvoiceID]_[ClientName].pdf.
4. Design & Typography (Visual Identity)
4.1 Fonts (Non-Logo)
To match the clean, technical aesthetic of the reference:
Primary Family: Inter (Preferred) or Roboto.
Weights: * Regular (400): For item descriptions and addresses.
Bold (700): For headers ("Invoice", "Item #") and the Grand Total figure.
Embedding: Fonts must be embedded in the PDF generator to ensure the document looks identical on all devices.
4.2 Layout
Clean Grid: Borderless or light-grey bordered tables for a minimalist look.
Brand Placement: High-resolution logo placement in the top-left/center as per reference.
5. Technical Stack (Recommended for Anti Gravite)
Frontend: React.js or Next.js (for high-speed data entry and real-time total calculation).
Backend: Node.js or Python (FastAPI/Django).
Database: PostgreSQL (to store clients, inventory items, and invoice history).
PDF Library: Puppeteer or React-PDF (Crucial for handling the multi-page logic and font embedding).
6. Data Schema (Essential Fields)
Entity
Fields
Invoice
ID, Issue Date, Validity (e.g., 30 days), Purpose, Grand Total, Status (Draft/Final)
Client
Name, City/Address, Phone Number
Line Item
Description (Text), Quantity (Number), Unit Price (Decimal), Total (Decimal)
Bank Info
Bank Name, Branch, Account Name, Account Number


