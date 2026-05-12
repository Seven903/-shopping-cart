import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { useAuth } from '../hooks/useAuth'
import { Camera, LogOut, Upload, Check } from 'lucide-react'

/**
 * Página de perfil do usuário autenticado.
 * Exibe avatar, nome, email e papel (role), além de opção para
 * alterar a foto de perfil com validação de tipo e tamanho.
 */
export function Profile() {
  const { user, logout, uploadAvatar } = useAuth()
  const fileInputRef = useRef(null)
  const [uploading, setUploading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  /**
   * Manipula a seleção de um arquivo para upload do avatar.
   * Valida tipo (JPG/PNG/WebP) e tamanho (máximo 2MB).
   */
  async function handleFileChange(e) {
    const file = e.target.files?.[0]
    if (!file) return

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Apenas JPG, PNG ou WebP são permitidos.')
      return
    }
    if (file.size > 2 * 1024 * 1024) {
      setError('O arquivo deve ter no máximo 2MB.')
      return
    }

    setError('')
    setUploading(true)
    try {
      await uploadAvatar(file)
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    } catch (err) {
      setError(err.response?.data?.message || 'Erro ao enviar foto')
    } finally {
      setUploading(false)
    }
  }

  if (!user) return null

  const avatarUrl = user.avatar?.startsWith('/uploads')
    ? `${import.meta.env.VITE_API_URL || 'http://localhost:3000'}${user.avatar}`
    : user.avatar

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="max-w-2xl mx-auto py-12 px-4"
    >
      <div className="bg-white/70 backdrop-blur-xl border border-white/30 rounded-3xl shadow-lg overflow-hidden">
        <div className="bg-gradient-to-r from-emerald-500 to-teal-600 h-32 relative">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', damping: 15, delay: 0.2 }}
            className="absolute -bottom-12 left-8 p-1 bg-white rounded-full shadow-lg"
          >
            <div className="relative group">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={user.name}
                  className="w-24 h-24 rounded-full object-cover border-4 border-white"
                />
              ) : (
                <div className="w-24 h-24 rounded-full border-4 border-white bg-gray-200 flex items-center justify-center text-gray-400 text-3xl font-bold">
                  {user.name?.charAt(0).toUpperCase()}
                </div>
              )}
              <motion.button
                whileHover={{ opacity: 1 }}
                onClick={() => fileInputRef.current?.click()}
                className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Camera size={24} />
              </motion.button>
            </div>
          </motion.div>
        </div>

        <div className="pt-16 pb-8 px-8">
          <div className="flex items-start justify-between">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              <h1 className="text-2xl font-bold text-gray-800">{user.name}</h1>
              <p className="text-gray-500">{user.email}</p>
              <p className="text-xs text-gray-400 mt-1 capitalize">{user.role?.toLowerCase()}</p>
            </motion.div>
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={logout}
              className="flex items-center gap-2 text-red-500 hover:text-red-600 font-medium transition-colors"
            >
              <LogOut size={20} />
              Sair
            </motion.button>
          </div>

          <div className="mt-12 space-y-6">
            <h2 className="text-lg font-semibold text-gray-800 border-b border-white/20 pb-2">
              Configurações de Perfil
            </h2>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg p-3">
                {error}
              </div>
            )}

            <div className="flex items-center justify-between bg-white/40 backdrop-blur-sm rounded-xl p-4 border border-white/20">
              <div>
                <p className="font-medium text-gray-700">Foto de Perfil</p>
                <p className="text-sm text-gray-500">JPG, PNG ou WebP, máximo de 2MB.</p>
              </div>

              <input
                type="file"
                className="hidden"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/jpeg,image/png,image/webp"
              />

              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                  success
                    ? 'bg-green-100 text-green-700'
                    : 'bg-gray-100/50 text-gray-700 hover:bg-gray-200/50'
                }`}
              >
                {uploading ? (
                  <Upload className="animate-bounce" size={18} />
                ) : success ? (
                  <Check size={18} />
                ) : (
                  <Upload size={18} />
                )}
                {uploading ? 'Enviando...' : success ? 'Sucesso!' : 'Alterar Foto'}
              </motion.button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
