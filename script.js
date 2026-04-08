// ============================
// STATE VARIABLES
// ============================

let excelFile = null;
let pdfFile = null;
let isSending = false;


// ============================
// DOM ELEMENTS
// ============================

const excelInput = document.getElementById('excel-input');
const pdfInput = document.getElementById('pdf-input');

const excelUploadCard = document.getElementById('excel-upload');
const pdfUploadCard = document.getElementById('pdf-upload');

const excelFileName = document.getElementById('excel-file-name');
const pdfFileName = document.getElementById('pdf-file-name');

const messageInput = document.getElementById('message-input');
const charCount = document.getElementById('char-count');

const sendBtn = document.getElementById('send-btn');


// ============================
// FILE TYPE VALIDATION
// ============================

function validateExcel(file) {

  if (
    !file.name.endsWith(".xlsx") &&
    !file.name.endsWith(".xls")
  ) {

    alert("Please upload Excel file (.xlsx or .xls)");
    return false;

  }

  return true;

}

function validatePdf(file) {

  if (!file.name.endsWith(".pdf")) {

    alert("Please upload PDF file only");
    return false;

  }

  return true;

}


// ============================
// FILE UPLOAD HANDLERS
// ============================

excelInput.addEventListener('change', (e) => {

  const file = e.target.files[0];

  if (!file) return;

  if (!validateExcel(file)) return;

  excelFile = file;

  excelFileName.textContent = file.name;

  excelUploadCard.classList.add('has-file');

  updateSendButton();

});


pdfInput.addEventListener('change', (e) => {

  const file = e.target.files[0];

  if (!file) return;

  if (!validatePdf(file)) return;

  pdfFile = file;

  pdfFileName.textContent = file.name;

  pdfUploadCard.classList.add('has-file');

  updateSendButton();

});


// ============================
// DRAG & DROP SUPPORT
// ============================

function setupDragDrop(card, input) {

  card.addEventListener('dragover', (e) => {

    e.preventDefault();

    card.classList.add('dragover');

  });

  card.addEventListener('dragleave', () => {

    card.classList.remove('dragover');

  });

  card.addEventListener('drop', (e) => {

    e.preventDefault();

    card.classList.remove('dragover');

    const file = e.dataTransfer.files[0];

    if (file) {

      const dataTransfer = new DataTransfer();

      dataTransfer.items.add(file);

      input.files = dataTransfer.files;

      input.dispatchEvent(new Event('change'));

    }

  });

  // Click anywhere on card

  card.addEventListener('click', () => {

    input.click();

  });

}


// Activate drag-drop

setupDragDrop(excelUploadCard, excelInput);
setupDragDrop(pdfUploadCard, pdfInput);


// ============================
// BUTTON CLICK SUPPORT
// ============================

document.querySelectorAll('.upload-btn')
.forEach((btn, index) => {

  btn.addEventListener('click', (e) => {

    e.stopPropagation();

    if (index === 0)
      excelInput.click();

    if (index === 1)
      pdfInput.click();

  });

});


// ============================
// CHARACTER COUNTER
// ============================

messageInput.addEventListener('input', () => {

  charCount.textContent =
    messageInput.value.length;

  updateSendButton();

});


// ============================
// ENABLE / DISABLE SEND BUTTON
// ============================

function updateSendButton() {

  const hasExcel =
    excelFile !== null;

  const hasPdf =
    pdfFile !== null;

  const hasMessage =
    messageInput.value.trim().length > 0;

  sendBtn.disabled =
    !(hasExcel && hasPdf && hasMessage)
    || isSending;

}


// ============================
// SEND MESSAGE TO BACKEND
// ============================

sendBtn.addEventListener("click", async () => {

  if (isSending) return;

  if (!excelFile || !pdfFile || !messageInput.value) {

    alert("Upload Excel, PDF and enter message");

    return;

  }

  isSending = true;

  sendBtn.disabled = true;

  sendBtn.textContent = "Sending...";


  const formData = new FormData();

  formData.append("excel", excelFile);
  formData.append("pdf", pdfFile);
  formData.append("message", messageInput.value);


  try {

    const response =
      await fetch(
        "http://127.0.0.1:5000/send",
        {
          method: "POST",
          body: formData
        }
      );

    const result =
      await response.json();


    // Show result inside UI

    document
      .getElementById("status-message")
      .textContent =
      result.message;

  }

  catch (error) {

    alert("Server connection failed");

  }

  finally {

    isSending = false;

    sendBtn.disabled = false;

    sendBtn.textContent = "Send Messages";

  }

});


// ============================
// LOADING SPINNER STYLE
// ============================

const style =
  document.createElement('style');

style.textContent = `

@keyframes spin {

  from {
    transform: rotate(0deg);
  }

  to {
    transform: rotate(360deg);
  }

}

.spin {

  animation:
    spin 1s linear infinite;

}

`;

document.head.appendChild(style);