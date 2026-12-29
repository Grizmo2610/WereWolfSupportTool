import cardBack from '../../assets/card-back.svg?no-inline'

export function CardBack() {
  return (
    <div className="aspect-[2/3] w-full rounded-2xl bg-card p-[3%]">
      <div className="grid h-full place-items-center rounded-xl border-2 border-card-line">
        <img src={cardBack} alt="" width={400} height={600} draggable={false} className="h-full w-full object-contain" />
      </div>
    </div>
  )
}
