import multer from 'multer'

const storage = multer.memoryStorage()

const upload = multer({storage})

export const uploadProduct = multer({storage, limits: {fieldSize: 50 * 1024 * 1024}})

export default upload
