const Card = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="w-full h-fit p-3 sm:p-4 md:p-5 rounded-md border border-theme-border bg-theme-surface text-theme-text shadow-sm transition-colors duration-300">
      {children}
    </div>
  )
}

export default Card
