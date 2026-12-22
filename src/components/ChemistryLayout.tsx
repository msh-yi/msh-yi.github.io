// src/components/ChemistryLayout.tsx
// Shared page shell for the chemistry, about and CV routes.
import { ReactNode } from 'react'
import ChemistryHeader from '@/components/ChemistryHeader'
import ChemistryFooter from '@/components/ChemistryFooter'

export default function ChemistryLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#FEFCF3]">
      <ChemistryHeader />
      <main className="flex-1 w-full">
        {children}
      </main>
      <ChemistryFooter />
    </div>
  )
}
