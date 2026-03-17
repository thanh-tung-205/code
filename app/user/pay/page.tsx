'use client'

import { Suspense } from 'react'
import CheckoutPageContent from './CheckoutPageContent'

export default function CheckoutPage() {
  return (

    <Suspense fallback={<div>Đang tải trang thanh toán...</div>}>
      <CheckoutPageContent />
    </Suspense>
  )
}
