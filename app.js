// --- Utility: convert string to char codes ---
function stringToCharCodes(str) {
  const codes = [];
  for (let i = 0; i < str.length; i++) {
    codes.push(str.charCodeAt(i));
  }
  return codes;
}

// --- Core cipher: encrypt/decrypt with key ---
function cipher(text, key) {
  if (!key || key.length === 0) return "";

  const keyCodes = stringToCharCodes(key);
  const textCodes = stringToCharCodes(text);
  const resultCodes = [];

  for (let i = 0; i < textCodes.length; i++) {
    // XOR with repeating key
    const encryptedCode = textCodes[i] ^ keyCodes[i % keyCodes.length];
    resultCodes.push(encryptedCode);
  }

  // Convert to a safe string (base64 on bytes)
  const byteArray = new Uint8Array(resultCodes);
  let binary = "";
  for (let i = 0; i < byteArray.length; i++) {
    binary += String.fromCharCode(byteArray[i]);
  }
  return btoa(binary);
}

// --- Reverse cipher for decrypt ---
function decipher(encodedText, key) {
  if (!key || key.length === 0) return "";
  if (!encodedText) return "";

  const keyCodes = stringToCharCodes(key);

  // decode base64 -> bytes
  let binary = "";
  try {
    binary = atob(encodedText);
  } catch (e) {
    throw new Error("Invalid encrypted text.");
  }

  const byteArray = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    byteArray[i] = binary.charCodeAt(i);
  }

  const resultChars = [];
  for (let i = 0; i < byteArray.length; i++) {
    const decryptedCode = byteArray[i] ^ keyCodes[i % keyCodes.length];
    resultChars.push(String.fromCharCode(decryptedCode));
  }

  return resultChars.join("");
}

// --- DOM wiring ---
const inputText = document.getElementById("inputText");
const outputText = document.getElementById("outputText");
const secretKey = document.getElementById("secretKey");

const encryptBtn = document.getElementById("encryptBtn");
const decryptBtn = document.getElementById("decryptBtn");
const clearBtn = document.getElementById("clearBtn");
const copyBtn = document.getElementById("copyBtn");
const statusMsg = document.getElementById("statusMsg");

function setStatus(message, type = "") {
  statusMsg.textContent = message;
  statusMsg.className = "status";
  if (type) {
    statusMsg.classList.add(type);
  }
}

encryptBtn.addEventListener("click", () => {
  const text = inputText.value.trim();
  const key = secretKey.value.trim();

  if (!text) {
    setStatus("Enter some text to encrypt.", "error");
    return;
  }
  if (!key) {
    setStatus("Enter a secret key.", "error");
    return;
  }

  const encrypted = cipher(text, key);
  outputText.value = encrypted;
  setStatus("Text encrypted successfully.", "success");
});

decryptBtn.addEventListener("click", () => {
  const encryptedText = outputText.value.trim() || inputText.value.trim();
  const key = secretKey.value.trim();

  if (!encryptedText) {
    setStatus("Provide encrypted text to decrypt.", "error");
    return;
  }
  if (!key) {
    setStatus("Enter the same secret key used for encryption.", "error");
    return;
  }

  try {
    const decrypted = decipher(encryptedText, key);
    outputText.value = decrypted;
    setStatus("Text decrypted successfully.", "success");
  } catch (e) {
    setStatus("Failed to decrypt: " + e.message, "error");
  }
});

clearBtn.addEventListener("click", () => {
  inputText.value = "";
  outputText.value = "";
  setStatus("");
});

copyBtn.addEventListener("click", async () => {
  const text = outputText.value.trim();
  if (!text) {
    setStatus("Nothing to copy.", "error");
    return;
  }

  try {
    await navigator.clipboard.writeText(text);
    setStatus("Result copied to clipboard.", "success");
  } catch (e) {
    setStatus("Clipboard not available in this browser.", "error");
  }
});
