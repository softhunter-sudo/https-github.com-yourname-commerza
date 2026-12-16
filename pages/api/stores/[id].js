import connectDB from '../../../utils/connectDB'
import Stores from '../../../models/storeModel'
import { verifyStoreOwner } from '../../../middleware/storeAuth'

connectDB()

export default async function handler(req, res) {
    const { id } = req.query
    switch (req.method) {
        case 'GET':
            return getStore(req, res, id)
        case 'PATCH':
        case 'PUT':
            return updateStore(req, res, id)
        case 'DELETE':
            return deleteStore(req, res, id)
        default:
            return res.status(405).json({ err: 'Method not allowed' })
    }
}

const getStore = async (req, res, id) => {
    try {
        const verified = await verifyStoreOwner(req, res, id)
        if (!verified) return
        return res.json({ store: verified.store })
    } catch (err) {
        return res.status(500).json({ err: err.message })
    }
}

const updateStore = async (req, res, id) => {
    try {
        const verified = await verifyStoreOwner(req, res, id)
        if (!verified) return

        const {
            name,
            description,
            logo,
            category,
            templateSlug,
            branding,
            contact,
            paymentSettings,
            status
        } = req.body

        const updateData = {}
        if (name !== undefined) updateData.name = name.trim()
        if (description !== undefined) updateData.description = description
        if (logo !== undefined) updateData.logo = logo
        if (category !== undefined) updateData.category = category
        if (templateSlug !== undefined) updateData.templateSlug = templateSlug
        if (branding !== undefined) updateData.branding = { ...verified.store.branding.toObject?.() || verified.store.branding, ...branding }
        if (contact !== undefined) updateData.contact = { ...verified.store.contact.toObject?.() || verified.store.contact, ...contact }
        if (paymentSettings !== undefined) {
            updateData.paymentSettings = {
                ...verified.store.paymentSettings.toObject?.() || verified.store.paymentSettings,
                ...paymentSettings
            }
        }
        if (status !== undefined && (verified.user.role === 'admin' || verified.user.root)) {
            updateData.status = status
        }

        const updated = await Stores.findByIdAndUpdate(id, updateData, { new: true })
        return res.json({ msg: 'Store updated successfully!', store: updated })
    } catch (err) {
        return res.status(500).json({ err: err.message })
    }
}

const deleteStore = async (req, res, id) => {
    try {
        const verified = await verifyStoreOwner(req, res, id)
        if (!verified) return

        await Stores.findByIdAndDelete(id)
        return res.json({ msg: 'Store deleted successfully.' })
    } catch (err) {
        return res.status(500).json({ err: err.message })
    }
}
