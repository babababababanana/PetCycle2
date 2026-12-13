import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import BannerStrip from '../../../src/components/BannerStrip'
import DepositSimulatorModal from '../../../src/components/DepositSimulatorModal'
import FeaturesAndWorkflow from '../../../src/components/FeaturesAndWorkflow'
import MissionVision from '../../../src/components/MissionVision'
import WhyChoose from '../../../src/components/WhyChoose'
import PetCycleFooter from '../components/PetCycleFooter'
import PetCycleHeader from '../components/PetCycleHeader'
import PetCycleHero from '../components/PetCycleHero'

export const Route = createFileRoute('/')({ component: PetCycleHome })

function PetCycleHome() {
  const [isSimulatorOpen, setIsSimulatorOpen] = useState(false)

  return (
    <div className="min-h-screen bg-white text-slate-800">
      <PetCycleHeader onOpenDemo={() => setIsSimulatorOpen(true)} />
      <main>
        <PetCycleHero onOpenDemo={() => setIsSimulatorOpen(true)} />
        <FeaturesAndWorkflow />
        <BannerStrip />
        <MissionVision />
        <WhyChoose />
      </main>
      <PetCycleFooter />
      <DepositSimulatorModal
        isOpen={isSimulatorOpen}
        onClose={() => setIsSimulatorOpen(false)}
      />
    </div>
  )
}
