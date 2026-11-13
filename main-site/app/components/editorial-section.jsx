'use client'

import { motion } from 'framer-motion'
import { MOTION_DURATION, MOTION_EASE } from '@/lib/motion'

export default function EditorialSection({
  children,
  className = '',
  delay = 0,
  ...props
}) {
  return (
    <motion.section
      className={className}
      initial={{ opacity: 0, transform: 'translateY(14px)' }}
      whileInView={{ opacity: 1, transform: 'translateY(0px)' }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: MOTION_DURATION.reveal,
        delay,
        ease: MOTION_EASE,
      }}
      {...props}
    >
      {children}
    </motion.section>
  )
}
