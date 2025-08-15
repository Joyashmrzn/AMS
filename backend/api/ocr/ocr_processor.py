from .text_extractor import TextExtractor
from .document_validator import DocumentValidator

class OCRProcessor:
    def __init__(self, form_data, files):
        self.form_data = form_data
        self.files = files

    def process_documents(self):
        results = {}
        extractor = TextExtractor()
        validator = DocumentValidator(self.form_data)

        for key, file in self.files.items():
            if not file:
                continue
            text = extractor.extract_text(file)
            results[key] = validator.validate_text(text)

        return results
