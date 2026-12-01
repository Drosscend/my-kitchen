export function InventoryScreens() {
  return (
    <div className="relative pb-10">
      <img
        src="/landing/inventory-desktop.webp"
        width={2560}
        height={1640}
        loading="lazy"
        alt="Inventaire avec la rangée « À consommer vite » : fraises, courgettes et mozzarella périmées, champignons de Paris à manger aujourd'hui."
        className="w-full rounded-xl paper-stack"
      />
      <img
        src="/landing/inventory-mobile.webp"
        width={780}
        height={1688}
        loading="lazy"
        alt="Le même inventaire sur téléphone, avec la barre d'onglets en bas."
        className="absolute right-[-0.5rem] bottom-0 w-[32%] max-w-52 rounded-[1.75rem] border-[6px] border-[#2b2520] shadow-[0_30px_50px_-24px_rgb(41_35_30/0.55)]"
      />
    </div>
  )
}
