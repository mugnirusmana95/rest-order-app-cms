import { useNavigate } from 'react-router'
import { CiLock } from 'react-icons/ci'
import { IoArrowBackOutline, IoHomeOutline } from 'react-icons/io5'

const ForbiddenPage = () => {
  const navigate = useNavigate()

  return (
    <div className="w-full min-h-[calc(100dvh-10rem)] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-theme-surface border border-theme-border rounded-xl p-6 md:p-8 shadow-sm text-center flex flex-col items-center gap-5 transition-colors duration-300">
        <div className="w-16 h-16 rounded-full bg-theme-accent-soft border border-theme-border flex items-center justify-center text-theme-accent">
          <CiLock size={34} />
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-xs font-bold tracking-widest uppercase text-theme-accent">
            Error 403
          </span>

          <h1 className="text-xl md:text-2xl font-bold text-theme-text">
            Akses Ditolak
          </h1>

          <p className="text-sm text-theme-text-secondary leading-relaxed">
            Anda tidak memiliki izin untuk membuka halaman ini. Jika merasa ini
            adalah kesalahan, silakan hubungi administrator untuk meminta akses.
          </p>
        </div>

        <div className="w-full flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-2">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border border-theme-border text-theme-text-secondary hover:bg-theme-hover hover:text-theme-text transition-colors duration-200 cursor-pointer"
          >
            <IoArrowBackOutline size={16} />
            Kembali
          </button>

          <button
            type="button"
            onClick={() => navigate('/dashboard', { replace: true })}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-theme-accent text-theme-on-accent hover:opacity-90 transition-opacity duration-200 cursor-pointer"
          >
            <IoHomeOutline size={16} />
            Ke Dashboard
          </button>
        </div>
      </div>
    </div>
  )
}

export default ForbiddenPage