from flask import Flask, request, jsonify
import os
import pandas as pd
import time

# Selenium imports
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC

app = Flask(__name__)

UPLOAD_FOLDER = "../uploads"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)


@app.route("/send", methods=["POST"])
def send_messages():
    try:
        excel_file = request.files.get("excel")
        pdf_file = request.files.get("pdf")
        message = request.form.get("message")

        if not excel_file or not pdf_file or not message:
            return jsonify({
                "status": "error",
                "message": "Missing Excel, PDF, or Message"
            })

        # Save Excel
        excel_path = os.path.join(
            UPLOAD_FOLDER,
            excel_file.filename
        )

        excel_file.save(excel_path)

        # Save PDF
        pdf_path = os.path.join(
            UPLOAD_FOLDER,
            pdf_file.filename
        )

        pdf_file.save(pdf_path)

        print("\n📂 Files Saved Successfully")

        # Read Excel
        df = pd.read_excel(excel_path)

        print("\n📊 Excel Columns Found:")
        print(df.columns.tolist())

        if "mobile_no" not in df.columns:
            return jsonify({
                "status": "error",
                "message": "Column 'mobile_no' not found"
            })

        # Prepare numbers
        numbers = []

        for num in df["mobile_no"].dropna():

            num = str(num).strip()
            num = num.replace(" ", "")

            if num.startswith("+"):
                num = num[1:]

            if len(num) == 10:
                num = "91" + num

            numbers.append(num)

        print("\n📞 Numbers Prepared:")

        for n in numbers:
            print(n)

        print(f"\nTotal Numbers: {len(numbers)}")

        # Open WhatsApp
        print("\n🌐 Opening WhatsApp Web...")

        driver = webdriver.Chrome()

        driver.get("https://web.whatsapp.com")

        print("\n📱 Scan QR Code in WhatsApp Web")

        time.sleep(25)

        wait = WebDriverWait(driver, 40)

        for number in numbers:

            try:

                # Open chat with message
                url = f"https://web.whatsapp.com/send?phone={number}&text={message}"

                driver.get(url)

                # Send message
                send_button = wait.until(
                    EC.element_to_be_clickable(
                        (By.XPATH, '//button[@aria-label="Send"]')
                    )
                )

                send_button.click()

                print(f"✅ Message Sent to {number}")

                time.sleep(3)

                # Click attachment button
                attach_button = wait.until(
                    EC.element_to_be_clickable(
                        (By.XPATH, '//div[@title="Attach"]')
                    )
                )

                attach_button.click()

                time.sleep(2)

                # Upload PDF (Document)
                file_input = wait.until(
                    EC.presence_of_element_located(
                        (By.XPATH, '//input[@type="file"]')
                    )
                )

                file_input.send_keys(
                    os.path.abspath(pdf_path)
                )

                print("📂 Uploading PDF...")

                time.sleep(5)

                # Send PDF
                send_pdf = wait.until(
                    EC.element_to_be_clickable(
                        (By.XPATH, '//span[@data-icon="send"]')
                    )
                )

                send_pdf.click()

                print(f"📎 PDF Sent to {number}")

                time.sleep(6)

            except Exception as e:

                print(f"❌ Failed: {number}")
                print(e)

        driver.quit()

        return jsonify({
            "status": "success",
            "message": f"Messages + PDF attempted to {len(numbers)} numbers"
        })

    except Exception as e:
        return jsonify({
            "status": "error",
            "message": str(e)
        })


if __name__ == "__main__":
    app.run(debug=True)