from flask import Flask, send_file
from backend.pdf_fix import generate_pdf_report_fixed
import io

app = Flask(__name__)

@app.route('/test_download_report')
def test_download_report():
    pdf_bytes = generate_pdf_report_fixed({}, "Test Location", 85.5, "Very Good")
    return send_file(
        io.BytesIO(pdf_bytes),
        attachment_filename='report.pdf',
        as_attachment=False,
        mimetype='application/pdf'
    )

if __name__ == "__main__":
    app.run(debug=True)
