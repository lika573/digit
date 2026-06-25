export const SERVICE_CATEGORIES = [
  { id: 'computer-repair',     label: 'კომპიუტერის შეკეთება',   icon: 'Monitor' },
  { id: 'website',             label: 'ვებ-საიტის შექმნა',       icon: 'Globe' },
  { id: 'mobile-app',         label: 'მობილური აპლიკაცია',      icon: 'Smartphone' },
  { id: 'network-setup',      label: 'ქსელის გამართვა',          icon: 'Wifi' },
  { id: 'data-recovery',      label: 'მონაცემების აღდგენა',      icon: 'HardDrive' },
  { id: 'cybersecurity',      label: 'კიბერუსაფრთხოება',         icon: 'Shield' },
]

export const PRIORITY_OPTIONS = [
  { id: 'urgent',    label: 'გადაუდებელი',  description: 'საჭიროა დღეს' },
  { id: 'tomorrow',  label: 'ხვალამდე',     description: 'ხვალ გამთენიისამდე' },
  { id: 'flexible',  label: 'მოქნილი',      description: 'ვადა მოლაპარაკების საგანია' },
]

export const ORDER_STATUS = {
  NEW:            'new',
  QUOTE_OFFERED:  'quote_offered',
  QUOTE_CONFIRMED:'quote_confirmed',
  ASSIGNED:       'assigned',
  IN_PROGRESS:    'in_progress',
  COMPLETED:      'completed',
  CANCELLED:      'cancelled',
}

export const ORDER_STATUS_LABELS = {
  new:             'ახალი',
  quote_offered:   'ფასი შეთავაზებული',
  quote_confirmed: 'ფასი დადასტურებული',
  assigned:        'შემსრულებელი დანიშნული',
  in_progress:     'მიმდინარეობს',
  completed:       'დასრულებული',
  cancelled:       'გაუქმებული',
}

export const PAYMENT_STATUS = { UNPAID: 'unpaid', PAID: 'paid' }
export const PAYOUT_STATUS  = { PENDING: 'pending', PAID: 'paid' }
