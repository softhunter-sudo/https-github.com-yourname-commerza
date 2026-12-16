import mongoose from 'mongoose'

const templateSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    slug: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    description: {
        type: String,
        default: ''
    },
    category: {
        type: String,
        default: 'General'
    },
    previewImage: {
        type: String,
        default: ''
    },
    configuration: {
        type: Object,
        default: {}
    },
    status: {
        type: String,
        enum: ['active', 'inactive'],
        default: 'active'
    }
}, {
    timestamps: true
})

let Dataset = mongoose.models.template || mongoose.model('template', templateSchema)
export default Dataset
