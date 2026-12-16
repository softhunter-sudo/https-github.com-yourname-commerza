import auth from './auth'
import Stores from '../models/storeModel'

export const verifyStoreOwner = async (req, res, storeId) => {
    const user = await auth(req, res)
    if (!user) return null

    if (!storeId) {
        res.status(400).json({ err: 'Store ID is required.' })
        return null
    }

    const store = await Stores.findById(storeId)
    if (!store) {
        res.status(404).json({ err: 'Store not found.' })
        return null
    }

    const isOwner = store.ownerId.toString() === user.id.toString()
    const isAdmin = user.role === 'admin' || user.root === true

    if (!isOwner && !isAdmin) {
        res.status(403).json({ err: 'Access denied. You do not own this store.' })
        return null
    }

    return { user, store }
}

export const verifyAdmin = async (req, res) => {
    const user = await auth(req, res)
    if (!user) return null

    if (user.role !== 'admin' && user.root !== true) {
        res.status(403).json({ err: 'Admin access required.' })
        return null
    }

    return user
}
