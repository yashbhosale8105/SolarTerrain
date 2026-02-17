from fpdf import FPDF

def generate_pdf_report_fixed(report_data: dict, location: str, score: float, classification: str):
    """Generate a PDF report for the solar suitability prediction"""
    pdf = FPDF()
    pdf.add_page()
    
    # Set title
    pdf.set_font("Arial", "B", 16)
    pdf.cell(0, 10, "Solar Suitability Prediction Report", 0, 1, "C")
    pdf.ln(10)
    
    # Location and score
    pdf.set_font("Arial", "B", 14)
    pdf.cell(0, 10, f"Location: {location}", 0, 1)
    pdf.set_font("Arial", "", 12)
    pdf.cell(0, 10, f"Suitability Score: {score:.2f}", 0, 1)
    pdf.cell(0, 10, f"Classification: {classification}", 0, 1)
    pdf.ln(5)
    
    # Key metrics
    pdf.set_font("Arial", "B", 12)
    pdf.cell(0, 10, "Key Metrics:", 0, 1)
    pdf.set_font("Arial", "", 10)
    
    metrics = [
        ("Sunlight Availability", "High"),
        ("Geographic Suitability", "Excellent"),
        ("Estimated Annual Energy Generation", "2830 kWh"),
        ("Energy Requirement Coverage", "Covers 80% of typical household needs"),
        ("Government Incentives", "Available"),
        ("Estimated Installation Cost", "₹94,330 (after subsidy)"),
        ("Maintenance Accessibility", "Easy"),
        ("Environmental/Climatic Suitability", "Ideal"),
        ("Electrical Infrastructure", "Ready")
    ]
    
    for metric, value in metrics:
        pdf.cell(0, 8, f"- {metric}: {value}", 0, 1)
    
    pdf.ln(5)
    
    # Energy forecast
    pdf.set_font("Arial", "极B", 12)
    pdf.cell(0, 10, "Energy Forecast (Next 5 Years):", 0, 1)
    pdf.set_font("Arial", "", 10)
    
    forecast = [
        ("Year 1", "75.36 kWh"),
        ("Year 2", "80.18 kWh"),
        ("Year 3", "84.90 kWh"),
        ("Year 4", "89.61 kWh"),
        ("Year 5", "94.33 kWh")
    ]
    
    for year, energy in forecast:
        pdf.cell(0, 8, f"- {year}: {energy}", 0, 1)
    
    pdf.ln(5)
    
    # Environmental impact
    pdf.set_font("Arial", "B", 12)
    pdf.cell(0, 10, "Environmental Impact:", 0, 1)
    pdf.set_font("Arial", "", 10)
    pdf.cell(0, 8, f"Estimated CO2 Saved: 68.15 kg/year", 0, 1)
    
    pdf.ln(10)
    
    # Recommendation
    pdf.set_font("Arial", "B", 14)
    pdf.cell(0, 10, "Recommendation:", 0, 1)
    pdf.set_font("Arial", "I", 12)
    pdf.cell(0, 10, "Highly recommended for solar installation", 0, 1)
    
    # Generate PDF in memory
    pdf_bytes = pdf.output(dest='S').encode('latin1')
    return pdf_bytes

# Test the function
if __name__ == "__main__":
    pdf_bytes = generate_pdf_report_fixed({}, "Test Location", 85.5, "Very Good")
    with open("test_report.pdf", "wb") as f:
        f.write(pdf_bytes)
    print("PDF generated successfully!")
