
import connectDB from '../../../utils/connectDB';
import Products from '../../../models/productModel';
import auth from '../../../middleware/auth';

export default async (req, res) => {
    try {
        // Connect to MongoDB before executing API operations
        await connectDB();

        switch (req.method) {
            case 'GET':
                return await getProducts(req, res);

            case 'POST':
                return await createProduct(req, res);

            default:
                res.setHeader('Allow', ['GET', 'POST']);
                return res.status(405).json({
                    err: `Method ${req.method} not allowed`
                });
        }
    } catch (err) {
        console.error('Product API Error:', err.message);
        return res.status(500).json({
            err: err.message
        });
    }
};


// Product filtering, sorting and pagination
class APIfeatures {
    constructor(query, queryString) {
        this.query = query;
        this.queryString = queryString;
    }

    filtering() {
        const { category, title } = this.queryString;

        if (category && category !== 'all') {
            this.query = this.query.find({
                category: category
            });
        }

        if (title && title !== 'all') {
            this.query = this.query.find({
                title: { $regex: title, $options: 'i' }
            });
        }

        return this;
    }

    sorting() {
        if (this.queryString.sort) {
            const sortBy = this.queryString.sort.split(',').join(' ');
            this.query = this.query.sort(sortBy);
        } else {
            this.query = this.query.sort('-createdAt');
        }

        return this;
    }

    paginating() {
        const page = Number(this.queryString.page) || 1;
        const limit = Number(this.queryString.limit) || 6;

        const skip = (page - 1) * limit;

        this.query = this.query.skip(skip).limit(limit);

        return this;
    }
}


// GET: Fetch products
const getProducts = async (req, res) => {
    try {
        const features = new APIfeatures(
            Products.find(),
            req.query
        )
        .filtering()
        .sorting()
        .paginating();

        const products = await features.query;

        return res.json({
            status: 'success',
            result: products.length,
            products
        });

    } catch (err) {
        return res.status(500).json({
            err: err.message
        });
    }
};


// POST: Create a product
const createProduct = async (req, res) => {
    try {
        const result = await auth(req, res);

        if (!result || result.role !== 'admin') {
            return res.status(403).json({
                err: 'Authentication is not valid.'
            });
        }

        const {
            title,
            price,
            inStock,
            description,
            content,
            category,
            images
        } = req.body;

        if (
            !title ||
            price === undefined ||
            price === null ||
            inStock === undefined ||
            !description ||
            !content ||
            !category ||
            category === 'all' ||
            !Array.isArray(images) ||
            images.length === 0
        ) {
            return res.status(400).json({
                err: 'Please add all the fields.'
            });
        }

        const newProduct = new Products({
            title: title.toLowerCase(),
            price,
            inStock,
            description,
            content,
            category,
            images
        });

        await newProduct.save();

        return res.status(201).json({
            msg: 'Success! Created a new product',
            product: newProduct
        });

    } catch (err) {
        return res.status(500).json({
            err: err.message
        });
    }
};
