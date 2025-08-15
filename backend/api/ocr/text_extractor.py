import pytesseract
import cv2
import numpy as np

class TextExtractor:
    def extract_text(self, image_file):
        try:
            if hasattr(image_file, 'read'):
                file_bytes = image_file.read()
                image = cv2.imdecode(np.frombuffer(file_bytes, np.uint8), cv2.IMREAD_COLOR)
            else:
                image = cv2.imread(image_file)

            gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)

            _, thresh = cv2.threshold(gray, 150, 255, cv2.THRESH_BINARY)

            text = pytesseract.image_to_string(thresh, config="--psm 6")

            return text

        except Exception as e:
            return f"Error: {str(e)}"
