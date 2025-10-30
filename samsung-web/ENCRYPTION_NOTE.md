# Encryption Configuration

## ⚠️ Important: Encryption Key

The OTP APIs require AES encryption of the phone number. 

### Current Status:

**File:** `src/utils/encryption.ts`

```typescript
const ENCRYPTION_KEY = 'lionsgate-play-lg-tv-2024';
```

This is a **placeholder key**. The actual encryption key must match what your backend expects.

---

## 🔧 To Get the Correct Key:

1. **Ask your backend team** for the AES encryption key used for phone numbers
2. **Or** check your existing web app's JavaScript code
3. **Or** reverse engineer from the encrypted username

### Example from your curl:
```
Phone: 918770367406
Encrypted: U2FsdGVkX19dtSoPmScjuamyAFQ8pc7toGLlQ//yqns=
```

If you have the correct key, the encryption will match exactly.

---

## 🧪 Testing:

### With Placeholder Key (Current):
- ✅ UI works perfectly
- ✅ Encryption format is correct
- ❌ API might reject (wrong key)

### With Correct Key:
- ✅ Everything works
- ✅ Real OTP sent
- ✅ Login successful

---

## 🔑 How to Update:

**Edit:** `src/utils/encryption.ts` line 6

```typescript
const ENCRYPTION_KEY = 'YOUR_ACTUAL_KEY_HERE';
```

---

## 🎯 Alternative: No Encryption

If the backend can accept plain phone numbers, update `authService.ts`:

```typescript
// Instead of:
const encryptedPhone = encryptPhone(phone);

// Use:
const encryptedPhone = phone; // or btoa(phone) for base64
```

---

## 📝 Current Implementation:

✅ CryptoJS installed  
✅ AES encryption implemented  
✅ Proper format (Salted__ prefix)  
⚠️ Key needs verification  

---

**Check with your backend team for the actual encryption key!**

