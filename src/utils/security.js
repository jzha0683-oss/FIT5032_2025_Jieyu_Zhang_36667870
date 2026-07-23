const SECRET_KEY = 'SafeSpace_Key'

export const encryptData = (data) => {
  try {
    const jsonStr = JSON.stringify(data)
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

// Persistent storage (LocalStorage)
export const secureSave = (key, data) => {
  localStorage.setItem(key, encryptData(data))
}

export const secureLoad = (key) => {
  const data = localStorage.getItem(key)
  return data ? decryptData(data) : null
}

// Session storage (SessionStorage)
export const secureSaveSession = (key, data) => {
  sessionStorage.setItem(key, encryptData(data))
}

export const secureLoadSession = (key) => {
  const data = sessionStorage.getItem(key)
  return data ? decryptData(data) : null
}