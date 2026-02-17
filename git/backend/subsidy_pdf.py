from fpdf import FPDF
from datetime import datetime

def generate_subsidy_pdf_report(calculation_data: dict, user_info: dict = None):
    """Generate a PDF report for subsidy savings calculation with improved formatting"""
    pdf = FPDF()
    pdf.add_page()
    pdf.set_auto_page_break(auto=True, margin=15)

    # Title
    pdf.set_font("Arial", "B", 16)
    pdf.cell(0, 10, "Solar Subsidy Savings Report", 0, 1, "C")
    pdf.ln(5)

    # Report generation date
    pdf.set_font("Arial", "", 10)
    pdf.cell(0, 8, f"Generated on: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}", 0, 1)

    # User details section
    if user_info:
        pdf.set_font("Arial", "B", 12)
        pdf.cell(0, 8, "User Details:", 0, 1)
        pdf.set_font("Arial", "", 11)
        user_fields = ["name", "email", "phone", "address"]
        for field in user_fields:
            value = user_info.get(field, "N/A")
            pdf.cell(0, 7, f"{field.capitalize()}: {value}", 0, 1)
        pdf.ln(5)

    # System Information
    pdf.set_font("Arial", "B", 14)
    pdf.cell(0, 10, "System Information", 0, 1)
    pdf.set_font("Arial", "", 12)
    pdf.cell(0, 8, f"System Size: {calculation_data.get('systemSize', 0)} kWp", 0, 1)
    pdf.cell(0, 8, f"Total Installation Cost: INR {calculation_data.get('totalCost', 0):,.0f}", 0, 1)
    pdf.cell(0, 8, f"State: {calculation_data.get('state', 'N/A')}", 0, 1)
    pdf.ln(5)

    # Selected Subsidies Table
    pdf.set_font("Arial", "B", 14)
    pdf.cell(0, 10, "Selected Subsidies", 0, 1)
    pdf.set_font("Arial", "B", 12)
    col_widths = [100, 40]
    pdf.cell(col_widths[0], 8, "Subsidy Name", 1, 0, "C")
    pdf.cell(col_widths[1], 8, "Amount", 1, 1, "C")
    pdf.set_font("Arial", "", 11)
    subsidies = calculation_data.get('subsidies', [])
    if subsidies:
        for subsidy in subsidies:
            name = subsidy.get('name', 'Unknown')
            amount = subsidy.get('amount', 'N/A')
            pdf.cell(col_widths[0], 8, name, 1)
            pdf.cell(col_widths[1], 8, str(amount), 1, 1, "R")
    else:
        pdf.cell(sum(col_widths), 8, "No subsidies selected", 1, 1, "C")
    pdf.ln(5)

    # Savings Breakdown Table
    pdf.set_font("Arial", "B", 14)
    pdf.cell(0, 10, "Savings Breakdown", 0, 1)
    pdf.set_font("Arial", "B", 12)
    col_widths = [80, 50, 30]
    pdf.cell(col_widths[0], 8, "Name", 1, 0, "C")
    pdf.cell(col_widths[1], 8, "Amount (INR)", 1, 0, "C")
    pdf.cell(col_widths[2], 8, "Percentage", 1, 1, "C")
    pdf.set_font("Arial", "", 11)
    breakdown = calculation_data.get('breakdown', [])
    if breakdown:
        for item in breakdown:
            name = item.get('name', 'Unknown')
            amount = f"{item.get('amount', 0):,.0f}"
            pct = f"{item.get('pct', 0)}%"
            pdf.cell(col_widths[0], 8, name, 1)
            pdf.cell(col_widths[1], 8, amount, 1, 0, "R")
            pdf.cell(col_widths[2], 8, pct, 1, 1, "R")
    else:
        pdf.cell(sum(col_widths), 8, "No breakdown available", 1, 1, "C")
    pdf.ln(5)

    # Summary Section
    pdf.set_font("Arial", "B", 14)
    pdf.cell(0, 10, "Summary", 0, 1)
    pdf.set_font("Arial", "", 12)
    total_savings = calculation_data.get('totalSavings', 0)
    final_cost = calculation_data.get('finalCost', 0)
    pdf.cell(0, 8, f"Total Savings: INR {total_savings:,.0f}", 0, 1)
    pdf.cell(0, 8, f"Final Cost After Subsidies: INR {final_cost:,.0f}", 0, 1)
    pdf.ln(5)

    # Warnings if any
    warnings = calculation_data.get('warnings', [])
    if warnings:
        pdf.set_font("Arial", "I", 10)
        for warning in warnings:
            pdf.cell(0, 8, f"Note: {warning}", 0, 1)
        pdf.ln(5)

    # Footer with disclaimer
    pdf.set_font("Arial", "I", 8)
    pdf.cell(0, 5, "This report is for informational purposes only. Actual subsidy amounts may vary based on eligibility and government policies.", 0, 1)
    pdf.cell(0, 5, "Please consult with relevant authorities for the most current subsidy information.", 0, 1)

    # Generate PDF in memory
    pdf_bytes = pdf.output(dest='S').encode('latin1')
    return pdf_bytes

# Test the function
if __name__ == "__main__":
    test_data = {
        "systemSize": 321,
        "totalCost": 64200000,
        "state": "Maharashtra",
        "subsidies": [
            {"name": "Maharashtra State Solar Incentive", "amount": "15%"},
            {"name": "Commercial Solar Subsidy", "amount": "22%"}
        ],
        "breakdown": [
            {"name": "Maharashtra State Solar Incentive", "amount": 4815000, "pct": 15},
            {"name": "Commercial Solar Subsidy", "amount": 7062000, "pct": 22}
        ],
        "totalSavings": 11877000,
        "finalCost": 52323000,
        "warnings": []
    }
    test_user = {
        "name": "John Doe",
        "email": "john.doe@example.com",
        "phone": "+91 9876543210",
        "address": "123 Solar St, Amravati, Maharashtra"
    }
    pdf_bytes = generate_subsidy_pdf_report(test_data, test_user)
    with open("test_subsidy_report_improved.pdf", "wb") as f:
        f.write(pdf_bytes)
    print("Improved Subsidy PDF generated successfully!")
