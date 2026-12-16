import jwt from 'jsonwebtoken'
import Users from '../models/userModel'

const auth = async (req, res) => {
    try {
        const token = req.headers.authorization;
        if(!token) {
            res.status(401).json({err: 'Invalid Authentication.'})
            return null;
        }

        const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET)
        if(!decoded) {
            res.status(401).json({err: 'Invalid Authentication.'})
            return null;
        }

        const user = await Users.findOne({_id: decoded.id}).select('-password')
        if(!user) {
            res.status(401).json({err: 'User does not exist.'})
            return null;
        }

        return { id: user._id, role: user.role, root: user.root, name: user.name, email: user.email };
    } catch (err) {
        res.status(401).json({err: 'Invalid or expired authentication token.'})
        return null;
    }
}

export default auth
