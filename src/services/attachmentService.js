import { ref, uploadBytesResumable, getDownloadURL, deleteObject } from 'firebase/storage'
import { doc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore'
import { storage, db } from '../firebase'

const MAX_FILES  = 5
const MAX_IMAGE  = 10 * 1024 * 1024   // 10 MB
const MAX_VIDEO  = 50 * 1024 * 1024   // 50 MB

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
  const storageRef = ref(storage, `order-attachments/${orderId}/${Date.now()}_${file.name}`)
  return new Promise((resolve, reject) => {
    const task = uploadBytesResumable(storageRef, file)
    task.on(
      'state_changed',
      snap => onProgress && onProgress(Math.round((snap.bytesTransferred / snap.totalBytes) * 100)),
      reject,
      async () => {
        const url = await getDownloadURL(task.snapshot.ref)
        const attachment = { name: file.name, url, type: file.type, storagePath: storageRef.fullPath }
        resolve(attachment)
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
