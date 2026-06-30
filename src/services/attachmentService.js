import { ref, uploadBytesResumable, getDownloadURL, deleteObject } from 'firebase/storage'
import { doc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore'
import { storage, db } from '../firebase'

const MAX_FILES  = 5
const MAX_IMAGE  = 10 * 1024 * 1024   // 10 MB
const MAX_VIDEO  = 50 * 1024 * 1024   // 50 MB
const UPLOAD_TIMEOUT_MS = 60_000

const EXT_CONTENT_TYPES = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
  webp: 'image/webp',
  mp4: 'video/mp4',
  mov: 'video/quicktime',
  pdf: 'application/pdf',
}

function inferContentType(file) {
  if (file.type) return file.type
  const ext = file.name.split('.').pop()?.toLowerCase()
  return EXT_CONTENT_TYPES[ext] || 'application/octet-stream'
}

export function validateFile(file) {
  if (file.type.startsWith('image/') && file.size > MAX_IMAGE) {
    return `სურათი (${file.name}) 10 MB-ზე მეტია.`
  }
  if (file.type.startsWith('video/') && file.size > MAX_VIDEO) {
    return `ვიდეო (${file.name}) 50 MB-ზე მეტია.`
  }
  return null
}

export async function uploadAttachment(orderId, file, onProgress) {
  const contentType = inferContentType(file)
  const storageRef = ref(storage, `order-attachments/${orderId}/${Date.now()}_${file.name}`)

  return new Promise((resolve, reject) => {
    const task = uploadBytesResumable(storageRef, file, { contentType })
    let settled = false

    const timeout = setTimeout(() => {
      if (settled) return
      settled = true
      task.cancel()
      reject(new Error('upload-timeout'))
    }, UPLOAD_TIMEOUT_MS)

    const fail = err => {
      if (settled) return
      settled = true
      clearTimeout(timeout)
      reject(err)
    }

    task.on(
      'state_changed',
      snap => onProgress && onProgress(Math.round((snap.bytesTransferred / snap.totalBytes) * 100)),
      fail,
      async () => {
        try {
          const url = await getDownloadURL(task.snapshot.ref)
          if (settled) return
          settled = true
          clearTimeout(timeout)
          resolve({ name: file.name, url, type: contentType, storagePath: storageRef.fullPath })
        } catch (err) {
          fail(err)
        }
      },
    )
  })
}

export async function addAttachmentToOrder(orderId, attachment) {
  await updateDoc(doc(db, 'orders', orderId), { attachments: arrayUnion(attachment) })
}

export async function removeAttachmentFromOrder(orderId, attachment) {
  try { await deleteObject(ref(storage, attachment.storagePath)) } catch {}
  await updateDoc(doc(db, 'orders', orderId), { attachments: arrayRemove(attachment) })
}

export { MAX_FILES }
