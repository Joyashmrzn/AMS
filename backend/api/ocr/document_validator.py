class DocumentValidator:
    def __init__(self, form_data):
        self.form_data = form_data

    def validate_text(self, ocr_text):
        name_ok = self.form_data["name"].lower() in ocr_text.lower()
        symbol_ok = self.form_data["symbol_no"] in ocr_text
        father_ok = self.form_data["father_name"].lower() in ocr_text.lower()
        gpa_ok = str(self.form_data["gpa"]) in ocr_text

        return {
            "name": name_ok,
            "symbol_no": symbol_ok,
            "father_name": father_ok,
            "gpa": gpa_ok,
            "status": all([name_ok, symbol_ok, father_ok, gpa_ok])
        }
