import connectDB from '../../../utils/connectDB'
import Stores from '../../../models/storeModel'
import Users from '../../../models/userModel'
import auth from '../../../middleware/auth'

connectDB()

export default async function handler(req, res) {
    switch (req.method) {
        case 'GET':
            return getStores(req, res)
        case 'POST':
            return createStore(req, res)
        default:
            return res.status(405).json({ err: 'Method not allowed' })
    }
}

const getStores = async (req, res) => {
    try {
        const user = await auth(req, res)
        if (!user) return

        const stores = await Stores.find({ ownerId: user.id }).sort({ createdAt: -1 })
        return res.json({ stores })
    } catch (err) {
        return res.status(500).json({ err: err.message })
    }
}

const createStore = async (req, res) => {
    try {
        const user = await auth(req, res)
        if (!user) return

        const { name, slug, description, logo, category, contact } = req.body

        if (!name || !name.trim()) {
            return res.status(400).json({ err: 'Store name is required.' })
        }

        const cleanSlug = (slug || name)
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '')

        if (!cleanSlug) {
            return res.status(400).json({ err: 'A valid store URL slug is required.' })
        }

        const existing = await Stores.findOne({ slug: cleanSlug })
        if (existing) {
            return res.status(400).json({ err: 'This store URL slug is already taken. Please choose another.' })
        }

        const newStore = new Stores({
            ownerId: user.id,
            name: name.trim(),
            slug: cleanSlug,
            description: description || '',
            logo: logo || '',
            category: category || 'General',
            contact: {
                email: contact?.email || user.email || '',
                phone: contact?.phone || '',
                address: contact?.address || ''
            },
            branding: {
                primaryColor: '#4f46e5',
                secondaryColor: '#0f172a',
                heroHeading: `Welcome to ${name.trim()}`,
                heroDescription: description || 'Discover our curated collection of quality products.',
                footerText: `© ${new Date().getFullYear()} ${name.trim()}. Powered by Commerza.`
            }
        })

        await newStore.save()

        if (user.role === 'user') {
            await Users.findByIdAndUpdate(user.id, { role: 'store_owner' })
        }

        return res.status(201).json({
            msg: 'Store created successfully!',
            store: newStore
        })
    } catch (err) {
        return res.status(500).json({ err: err.message })
    }
}
