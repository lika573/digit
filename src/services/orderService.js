import {
  collection, query, where, orderBy, onSnapshot,
  doc, setDoc, updateDoc, serverTimestamp, getDocs,
} from 'firebase/firestore'
import { db } from '../firebase'
import { ORDER_STATUS } from '../data/services'

export function subscribeToCustomerOrders(customerId, callback) {
  const q = query(
    collection(db, 'orders'),
    where('customerId', '==', customerId),
    orderBy('createdAt', 'desc'),
  )
  return onSnapshot(q, snap => callback(snap.docs.map(d => ({ id: d.id, ...d.data() }))))
}

export function subscribeToAllOrders(callback) {
  const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'))
  return onSnapshot(q, snap => callback(snap.docs.map(d => ({ id: d.id, ...d.data() }))))
}

export function subscribeToDeveloperOrders(developerId, callback) {
  const q = query(
    collection(db, 'orders'),
    where('assignedDeveloperId', '==', developerId),
    orderBy('createdAt', 'desc'),
  )
  return onSnapshot(q, snap => callback(snap.docs.map(d => ({ id: d.id, ...d.data() }))))
}

export async function createOrder({ orderId, customerId, customerName, title, category, priority, description, attachments = [] }) {
  const orderRef = orderId ? doc(db, 'orders', orderId) : doc(collection(db, 'orders'))
  await setDoc(orderRef, {
    customerId,
    customerName,
    title,
    category,
    priority,
    description,
    status: ORDER_STATUS.NEW,
    paymentStatus: 'unpaid',
    payoutStatus: 'pending',
    attachments,
    offeredPrice: null,
    assignedDeveloperId: null,
    assignedDeveloperName: null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
  return orderRef.id
}

export async function offerPrice(orderId, price) {
  await updateDoc(doc(db, 'orders', orderId), {
    offeredPrice: Number(price),
    status: ORDER_STATUS.QUOTE_OFFERED,
    updatedAt: serverTimestamp(),
  })
}

export async function acceptQuote(orderId) {
  await updateDoc(doc(db, 'orders', orderId), {
    status: ORDER_STATUS.QUOTE_CONFIRMED,
    quoteAccepted: true,
    updatedAt: serverTimestamp(),
  })
}

export async function rejectQuote(orderId) {
  await updateDoc(doc(db, 'orders', orderId), {
    status: ORDER_STATUS.CANCELLED,
    quoteAccepted: false,
    updatedAt: serverTimestamp(),
  })
}

export async function assignDeveloper(orderId, developerId, developerName) {
  await updateDoc(doc(db, 'orders', orderId), {
    assignedDeveloperId: developerId,
    assignedDeveloperName: developerName,
    status: ORDER_STATUS.ASSIGNED,
    updatedAt: serverTimestamp(),
  })
}

export async function startWork(orderId) {
  await updateDoc(doc(db, 'orders', orderId), {
    status: ORDER_STATUS.IN_PROGRESS,
    startedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
}

export async function completeWork(orderId) {
  await updateDoc(doc(db, 'orders', orderId), {
    status: ORDER_STATUS.COMPLETED,
    completedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
}

export async function updatePaymentStatus(orderId, paymentStatus) {
  await updateDoc(doc(db, 'orders', orderId), { paymentStatus, updatedAt: serverTimestamp() })
}

export async function updatePayoutStatus(orderId, payoutStatus) {
  await updateDoc(doc(db, 'orders', orderId), { payoutStatus, updatedAt: serverTimestamp() })
}
