// src/utils/security.js

// Mock encryption key for demonstration
const SECRET_KEY = 'SafeSpace_Key'

export const encryptData = (data) => {
  try {
    const jsonStr = JSON.stringify(data)
    // Basic frontend encryption (Base64 + URI encoding) to obfuscate data at rest
    return btoa(encodeURIComponent(jsonStr))
  } catch (e) {
    console.error('Encryption failed', e)
    return null
  }
}

export const decryptData = (encryptedStr) => {
  try {
    if (!encryptedStr) return null
    const jsonStr = decodeURIComponent(atob(encryptedStr))
    return JSON.parse(jsonStr)
  } catch (e) {
    console.error('Decryption failed', e)
    return null
  }
}

// Unified Data Manager
export const secureSave = (key, data) => {
  localStorage.setItem(key, encryptData(data))
}

export const secureLoad = (key) => {
  const data = localStorage.getItem(key)
  return data ? decryptData(data) : null
}