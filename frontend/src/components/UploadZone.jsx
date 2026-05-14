import { useCallback, useState, useRef } from 'react'
import { useDropzone } from 'react-dropzone'
import { motion, AnimatePresence } from 'framer-motion'

export default function UploadZone({ onFileSelect, disabled }) {
  const [preview, setPreview] = useState(null)
  const [fileName, setFileName] = useState('')
  const prevUrlRef = useRef(null)

  const onDrop = useCallback(
    (acceptedFiles) => {
      if (acceptedFiles.length === 0) return
      const file = acceptedFiles[0]

      // Revoke previous object URL to prevent memory leak
      if (prevUrlRef.current) {
        URL.revokeObjectURL(prevUrlRef.current)
      }

      const newUrl = URL.createObjectURL(file)
      prevUrlRef.current = newUrl
      setPreview(newUrl)
      setFileName(file.name)
      onFileSelect(file)
    },
    [onFileSelect]
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png'],
      'image/webp': ['.webp'],
    },
    maxFiles: 1,
    disabled,
  })

  return (
    <div
      {...getRootProps()}
      id="upload-zone"
      className={`dropzone relative flex flex-col items-center justify-center min-h-[220px] p-6 ${
        isDragActive ? 'active' : ''
      } ${disabled ? 'disabled-zone' : ''}`}
      style={{ background: 'var(--mahogany-light)' }}
    >
      <input {...getInputProps()} id="file-input" />

      <AnimatePresence mode="wait">
        {preview ? (
          <motion.div
            key="preview"
            className="w-full flex flex-col items-center"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
          >
            <img
              src={preview}
              alt="Uploaded stela preview"
              className="max-h-[180px] rounded-lg object-contain border border-gold/20"
              style={{ boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)' }}
            />
            <p className="text-xs mt-3 font-mono truncate max-w-full" style={{ color: 'var(--gold)' }}>
              {fileName}
            </p>
            <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
              Click or drag to replace
            </p>
          </motion.div>
        ) : (
          <motion.div
            key="placeholder"
            className="flex flex-col items-center gap-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {/* Eye of Horus icon */}
            <motion.span
              className="text-5xl select-none"
              style={{ color: 'var(--gold-dim)', filter: 'drop-shadow(0 2px 8px rgba(201, 168, 76, 0.2))' }}
              animate={{ scale: isDragActive ? 1.15 : 1 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            >
              𓂀
            </motion.span>
            <p className="text-sm font-medium" style={{ color: 'var(--text-light)' }}>
              {isDragActive ? 'Drop your stela image here' : 'Drag & drop a stela image'}
            </p>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              JPG, PNG, or WebP · Max one image
            </p>
            {disabled && (
              <p className="text-xs mt-1 px-3 py-1 rounded-badge" style={{
                color: 'var(--gold-dim)',
                background: 'rgba(201, 168, 76, 0.06)',
                border: '1px solid rgba(201, 168, 76, 0.1)'
              }}>
                Connect to backend first
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
