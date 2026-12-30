import villageLandscape from '../../assets/backgrounds/mountain-village.svg'
import villagePortrait from '../../assets/backgrounds/mountain-village-portrait.svg'
import './VillageScene.css'

interface VillageSceneProps {
  tone?: 'home' | 'quiet' | 'phase'
}

export function VillageScene({ tone = 'quiet' }: VillageSceneProps) {
  return (
    <picture className="village-scene" data-tone={tone} aria-hidden="true">
      <source media="(orientation: portrait)" srcSet={villagePortrait} width={590} height={1280} />
      <img src={villageLandscape} alt="" width={1152} height={768} fetchPriority="high" />
    </picture>
  )
}
