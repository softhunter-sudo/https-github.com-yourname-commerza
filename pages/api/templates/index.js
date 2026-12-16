import connectDB from '../../../utils/connectDB'
import Templates from '../../../models/templateModel'
import { TEMPLATES } from '../../../utils/templatesData'
import { verifyAdmin } from '../../../middleware/storeAuth'

connectDB()

export default async function handler(req, res) {
    if (req.method === 'GET') {
        try {
            let templates = await Templates.find({ status: 'active' }).sort({ createdAt: 1 })
            if (templates.length === 0) {
                await Templates.insertMany(
                    TEMPLATES.map(t => ({
                        name: t.name,
                        slug: t.slug,
                        description: t.description,
                        category: t.category,
                        configuration: {
                            defaultPrimary: t.defaultPrimary,
                            defaultSecondary: t.defaultSecondary,
                            fontFamily: t.fontFamily,
                            heroLayout: t.heroLayout,
                            navStyle: t.navStyle,
                            cardStyle: t.cardStyle
                        },
                        status: 'active'
                    }))
                )
                templates = await Templates.find({ status: 'active' }).sort({ createdAt: 1 })
            }
            return res.json({ templates })
        } catch (err) {
            return res.status(500).json({ err: err.message })
        }
    }

    if (req.method === 'POST') {
        const admin = await verifyAdmin(req, res)
        if (!admin) return
        try {
            const { name, slug, description, category, configuration } = req.body
            const created = await Templates.create({ name, slug, description, category, configuration })
            return res.status(201).json({ msg: 'Template created', template: created })
        } catch (err) {
            return res.status(500).json({ err: err.message })
        }
    }

    return res.status(405).json({ err: 'Method not allowed' })
}
