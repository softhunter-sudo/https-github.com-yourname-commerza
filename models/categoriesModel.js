import mongoose from 'mongoose'

const CategoriesSchema = new mongoose.Schema({
    storeId: {
        type: mongoose.Types.ObjectId,
        ref: 'store',
        index: true
    },
    name: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        default: ''
    },
    image: {
        type: String,
        default: ''
    }
}, {
    timestamps: true
})

let Dataset = mongoose.models.categories || mongoose.model('categories', CategoriesSchema)
export default Dataset